// Website chatbot (widget: public/js/chatbot.js).
//   GET  /chat/qa    voiced Q&A list (Korean + English, ElevenLabs "Hope" mp3s in public/voice) + which features are on
//   POST /chat/ask   { message, history, lang } -> a Q&A answer (with its mp3) when the question matches one,
//                    otherwise Claude answers from the guideline (src/chatbot/knowledge.js) if ANTHROPIC_API_KEY is set.
//   POST /chat/tts   { text, sig } -> Hope reads an AI answer aloud (only if ELEVENLABS_API_KEY is set). `sig` is an
//                    HMAC the server put on its own answer, so the endpoint cannot be used to voice arbitrary text.
import { createHmac, timingSafeEqual } from 'node:crypto';
import Anthropic from '@anthropic-ai/sdk';
import express from 'express';
import rateLimit from 'express-rate-limit';
import { KNOWLEDGE, QA, QA_CATS, SYSTEM_PROMPT, matchQa } from '../chatbot/knowledge.js';
import { RED_DIARY } from '../chatbot/red-diary.js';
import { config, requestOrigin } from '../config.js';

const MODEL = process.env.CHATBOT_MODEL || 'claude-opus-5-5';
const HOPE_VOICE = process.env.ELEVENLABS_VOICE_ID || 'OYTbf65OHHFELVut7v2H'; // "Hope - Natural, Clear and Calm"
const TTS_MODEL = process.env.ELEVENLABS_TTS_MODEL || 'eleven_flash_v2_5';
const aiOn = () => Boolean(process.env.ANTHROPIC_API_KEY);
const ttsOn = () => Boolean(process.env.ELEVENLABS_API_KEY);

const FALLBACK = {
  ko: '그 질문은 제가 정확히 안내해 드리기 어려워요. INQUIRE NOW로 문의하시거나 가까운 SMEAG 공인 에이전시에 연락해 주세요.',
  en: "I'm not sure about that one. Please send us an inquiry with INQUIRE NOW, or contact your nearest SMEAG-approved agency.",
};
const BUSY = {
  ko: '지금은 답변이 지연되고 있어요. 잠시 후 다시 시도하시거나 INQUIRE NOW로 문의해 주세요.',
  en: 'Sorry, I cannot answer right now. Please try again shortly, or send us an inquiry with INQUIRE NOW.',
};

const audioUrl = (id, lang) => `/static/voice/${id}-${lang}.mp3`;
const pickLang = (lang, text) => (lang === 'ko' || /[가-힣]/.test(String(text || '')) ? 'ko' : 'en');
const sign = (text) => createHmac('sha256', config.cookieSecret).update(`tts:${text}`).digest('hex');

function sameOrigin(req, res, next) {
  const site = req.get('sec-fetch-site');
  const origin = req.get('origin');
  if ((site && site !== 'same-origin' && site !== 'none') || (origin && origin !== requestOrigin(req))) {
    return res.status(403).json({ error: 'forbidden' });
  }
  return next();
}

function cleanHistory(history) {
  if (!Array.isArray(history)) return [];
  const out = [];
  for (const m of history.slice(-10)) {
    if (!m || (m.role !== 'user' && m.role !== 'assistant') || typeof m.text !== 'string' || !m.text.trim()) continue;
    const turn = { role: m.role, content: m.text.trim().slice(0, 1500) };
    if (!out.length && turn.role !== 'user') continue;
    if (out.length && out[out.length - 1].role === turn.role) out[out.length - 1] = turn;
    else out.push(turn);
  }
  if (out.length && out[out.length - 1].role === 'user') out.pop();
  return out;
}

let client = null;
async function askClaude(question, history) {
  client ||= new Anthropic();
  const response = await client.beta.messages.create({
    model: MODEL,
    max_tokens: 4000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: { effort: 'low' },
    // Guideline + knowledge base never change between requests: cached prefix.
    system: [{ type: 'text', text: `${SYSTEM_PROMPT}\n\n<knowledge_base>\n${KNOWLEDGE}\n\n${RED_DIARY}\n</knowledge_base>`, cache_control: { type: 'ephemeral' } }],
    messages: [...history, { role: 'user', content: question }],
  });
  if (response.stop_reason === 'refusal') return null;
  return response.content.filter((b) => b.type === 'text').map((b) => b.text).join('').trim() || null;
}

export const chat = express.Router();
chat.use(rateLimit({ windowMs: 60 * 1000, limit: 20, standardHeaders: 'draft-7', legacyHeaders: false }));
chat.use(express.json({ limit: '16kb' }));

chat.get('/qa', (req, res) => {
  res.json({
    ai: aiOn(), tts: ttsOn(),
    cats: QA_CATS,
    items: QA.map((q) => ({
      id: q.id, cat: q.cat,
      ko: { ...q.ko, audio: audioUrl(q.id, 'ko') },
      en: { ...q.en, audio: audioUrl(q.id, 'en') },
    })),
  });
});

chat.post('/ask', sameOrigin, async (req, res) => {
  const question = String(req.body?.message ?? '').trim().slice(0, 800);
  const lang = pickLang(req.body?.lang, question);
  if (!question) return res.status(400).json({ error: 'empty' });

  const hit = matchQa(question);
  // Answer in the language the visitor typed in (Korean text -> Korean answer).
  const qaLang = /[가-힣]/.test(question) ? 'ko' : /[a-z]/i.test(question) ? 'en' : lang;
  const qaReply = () => res.json({ source: 'qa', id: hit.id, lang: qaLang, answer: hit[qaLang].a, audio: audioUrl(hit.id, qaLang) });
  // With AI on, only short questions use a recorded Q&A answer; longer or combined questions go to the AI.
  const shortQuestion = question.replace(/\s+/g, '').length <= 30;
  if (hit && (!aiOn() || shortQuestion)) return qaReply();
  if (!aiOn()) return res.json({ source: 'none', lang, answer: FALLBACK[lang] });

  try {
    const answer = await askClaude(question, cleanHistory(req.body?.history));
    if (!answer) return hit ? qaReply() : res.json({ source: 'none', lang, answer: FALLBACK[lang] });
    return res.json({ source: 'ai', lang, answer, ...(ttsOn() ? { sig: sign(answer) } : {}) });
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) console.error('[chat] Claude rate limited');
    else if (err instanceof Anthropic.APIError) console.error(`[chat] Claude API error ${err.status}: ${err.message}`);
    else console.error('[chat]', err);
    return hit ? qaReply() : res.json({ source: 'none', lang, answer: BUSY[lang] });
  }
});

chat.post('/tts', sameOrigin, async (req, res) => {
  if (!ttsOn()) return res.status(501).json({ error: 'tts off' });
  const text = String(req.body?.text ?? '');
  const sig = String(req.body?.sig ?? '');
  const good = sign(text);
  if (!text || text.length > 2000 || sig.length !== good.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(good))) {
    return res.status(403).json({ error: 'bad signature' });
  }
  try {
    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${HOPE_VOICE}?output_format=mp3_44100_128`, {
      method: 'POST',
      headers: { 'xi-api-key': process.env.ELEVENLABS_API_KEY, 'content-type': 'application/json', accept: 'audio/mpeg' },
      body: JSON.stringify({ text, model_id: TTS_MODEL }),
    });
    if (!r.ok) {
      console.error(`[chat] ElevenLabs TTS ${r.status}: ${(await r.text()).slice(0, 200)}`);
      return res.status(502).json({ error: 'tts failed' });
    }
    res.set('content-type', 'audio/mpeg').set('cache-control', 'no-store');
    return res.send(Buffer.from(await r.arrayBuffer()));
  } catch (err) {
    console.error('[chat] TTS', err);
    return res.status(502).json({ error: 'tts failed' });
  }
});
