/*
 * SMEAG website chatbot widget with "Hope" voice guidance (ElevenLabs).
 * - Quick questions (Korean / English): answer text + pre-recorded Hope mp3 (/static/voice/<id>-<lang>.mp3).
 * - Any other question: POST /chat/ask -> Claude answers from the chatbot guideline; read aloud by Hope when the
 *   server has an ElevenLabs key (POST /chat/tts).
 * CSP: no inline styles or scripts; DOM built with createElement / textContent only.
 */
(() => {
  'use strict';

  const T = {
    ko: {
      open: 'SMEAG 상담', title: 'SMEAG 도우미 Hope', hello: '안녕하세요! SMEAG 도우미 Hope입니다. 아래 질문을 누르시거나 궁금한 점을 입력해 주세요. 답변을 음성으로 읽어 드려요.',
      placeholder: '질문을 입력하세요', send: '보내기', voiceOn: '음성 켜짐', voiceOff: '음성 꺼짐', play: '듣기', stop: '정지',
      quick: '자주 묻는 질문', error: '연결에 문제가 있어요. 잠시 후 다시 시도해 주세요.', close: '닫기', inquire: 'INQUIRE NOW',
    },
    en: {
      open: 'Ask SMEAG', title: 'SMEAG Assistant Hope', hello: "Hi! I'm Hope, the SMEAG assistant. Tap a question below or type your own. I'll read the answers aloud.",
      placeholder: 'Type your question', send: 'Send', voiceOn: 'Voice on', voiceOff: 'Voice off', play: 'Play', stop: 'Stop',
      quick: 'Frequently asked', error: 'Connection problem. Please try again shortly.', close: 'Close', inquire: 'INQUIRE NOW',
    },
  };
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* ignore */ } },
  };

  let lang = store.get('smeagChatLang') || ((navigator.language || '').toLowerCase().startsWith('ko') ? 'ko' : 'en');
  let voice = store.get('smeagChatVoice') !== 'off';
  let items = [];
  let cats = [];        // [{ id, ko, en }] tabs over the quick questions
  let cat = store.get('smeagChatCat') || '';
  let ttsAvailable = false;
  const history = [];   // [{ role, text }]
  const audio = new Audio();
  let playingBtn = null;
  let blobUrl = null;

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  /* ---------- audio ---------- */
  function stopAudio() {
    audio.pause();
    if (playingBtn) { playingBtn.textContent = `▶ ${T[lang].play}`; playingBtn.classList.remove('on'); }
    playingBtn = null;
  }
  audio.addEventListener('ended', stopAudio);
  function playSrc(src, btn) {
    stopAudio();
    audio.src = src;
    playingBtn = btn || null;
    if (btn) { btn.textContent = `■ ${T[lang].stop}`; btn.classList.add('on'); }
    audio.play().catch(stopAudio);
  }
  // msg.audio = static mp3; msg.sig = AI answer the server can voice. Fetched once, kept as a blob URL.
  async function sourceFor(msg) {
    if (msg.audio) return msg.audio;
    if (msg.blob) return msg.blob;
    if (!msg.sig || !ttsAvailable) return null;
    const r = await fetch('/chat/tts', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text: msg.text, sig: msg.sig }),
    });
    if (!r.ok) return null;
    if (blobUrl) URL.revokeObjectURL(blobUrl);
    blobUrl = URL.createObjectURL(await r.blob());
    msg.blob = blobUrl;
    return blobUrl;
  }
  async function speak(msg, btn) {
    if (playingBtn && playingBtn === btn) { stopAudio(); return; }
    const src = await sourceFor(msg).catch(() => null);
    if (src) playSrc(src, btn);
  }

  /* ---------- UI ---------- */
  const root = el('div', 'smc');
  const fab = el('button', 'smc-fab');
  fab.type = 'button';
  const panel = el('section', 'smc-panel');
  panel.hidden = true;
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'SMEAG chatbot');

  const head = el('div', 'smc-head');
  const title = el('strong', 'smc-title');
  const langBtns = el('div', 'smc-langs');
  const btnKo = el('button', 'smc-lang', '한국어');
  const btnEn = el('button', 'smc-lang', 'EN');
  [btnKo, btnEn].forEach((b) => { b.type = 'button'; langBtns.appendChild(b); });
  const btnVoice = el('button', 'smc-voice');
  btnVoice.type = 'button';
  const btnClose = el('button', 'smc-close', '×');
  btnClose.type = 'button';
  head.append(title, langBtns, btnVoice, btnClose);

  const log = el('div', 'smc-log');
  log.setAttribute('aria-live', 'polite');
  const quickTitle = el('div', 'smc-qt');
  const tabs = el('div', 'smc-tabs');
  tabs.setAttribute('role', 'tablist');
  const chips = el('div', 'smc-chips');
  const form = el('form', 'smc-form');
  const input = el('input', 'smc-input');
  input.type = 'text';
  input.maxLength = 800;
  input.autocomplete = 'off';
  const send = el('button', 'smc-send');
  send.type = 'submit';
  form.append(input, send);
  const foot = el('a', 'smc-foot');
  foot.href = '/contact-us/contact';
  panel.append(head, log, quickTitle, tabs, chips, form, foot);
  root.append(panel, fab);

  function addMsg(role, text, msg) {
    const b = el('div', `smc-msg ${role}`);
    b.appendChild(el('div', 'smc-text', text));
    if (msg && (msg.audio || (msg.sig && ttsAvailable))) {
      const p = el('button', 'smc-play', `▶ ${T[lang].play}`);
      p.type = 'button';
      p.addEventListener('click', () => speak(msg, p));
      b.appendChild(p);
      msg.btn = p;
    }
    log.appendChild(b);
    log.scrollTop = log.scrollHeight;
    return b;
  }

  function renderTabs() {
    tabs.textContent = '';
    if (!cats.some((c) => c.id === cat)) cat = cats[0]?.id || '';
    for (const c of cats) {
      const b = el('button', 'smc-tab', c[lang]);
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', String(c.id === cat));
      b.addEventListener('click', () => { cat = c.id; store.set('smeagChatCat', cat); renderChips(); });
      tabs.appendChild(b);
    }
  }
  function renderChips() {
    renderTabs();
    chips.textContent = '';
    for (const it of items) {
      if (cat && it.cat && it.cat !== cat) continue;
      const c = el('button', 'smc-chip', it[lang].q);
      c.type = 'button';
      c.addEventListener('click', () => askQuick(it));
      chips.appendChild(c);
    }
  }
  function renderText() {
    const t = T[lang];
    fab.textContent = `💬 ${t.open}`;
    title.textContent = t.title;
    btnClose.setAttribute('aria-label', t.close);
    btnVoice.textContent = voice ? `🔊 ${t.voiceOn}` : `🔇 ${t.voiceOff}`;
    btnVoice.setAttribute('aria-pressed', String(voice));
    btnKo.setAttribute('aria-pressed', String(lang === 'ko'));
    btnEn.setAttribute('aria-pressed', String(lang === 'en'));
    quickTitle.textContent = t.quick;
    input.placeholder = t.placeholder;
    send.textContent = t.send;
    foot.textContent = `✉ ${t.inquire}`;
    renderChips();
  }
  function setLang(l) {
    lang = l;
    store.set('smeagChatLang', l);
    renderText();
  }

  function askQuick(it) {
    const qa = it[lang];
    history.push({ role: 'user', text: qa.q }, { role: 'assistant', text: qa.a });
    addMsg('user', qa.q);
    const msg = { text: qa.a, audio: qa.audio };
    addMsg('bot', qa.a, msg);
    if (voice) speak(msg, msg.btn);
  }

  async function ask(text) {
    addMsg('user', text);
    const wait = addMsg('bot wait', '…');
    send.disabled = true;
    try {
      const r = await fetch('/chat/ask', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ message: text, lang, history: history.slice(-10) }),
      });
      const d = await r.json();
      wait.remove();
      if (!r.ok || !d.answer) throw new Error('bad');
      history.push({ role: 'user', text }, { role: 'assistant', text: d.answer });
      const msg = { text: d.answer, audio: d.audio || null, sig: d.sig || null };
      addMsg('bot', d.answer, msg);
      if (voice && (msg.audio || msg.sig)) speak(msg, msg.btn);
    } catch {
      wait.remove();
      addMsg('bot', T[lang].error);
    } finally {
      send.disabled = false;
      input.focus();
    }
  }

  fab.addEventListener('click', () => {
    panel.hidden = !panel.hidden;
    fab.setAttribute('aria-expanded', String(!panel.hidden));
    if (!panel.hidden) {
      if (!log.childElementCount) addMsg('bot', T[lang].hello);
      input.focus();
    } else stopAudio();
  });
  btnClose.addEventListener('click', () => { panel.hidden = true; fab.setAttribute('aria-expanded', 'false'); stopAudio(); });
  btnKo.addEventListener('click', () => setLang('ko'));
  btnEn.addEventListener('click', () => setLang('en'));
  btnVoice.addEventListener('click', () => {
    voice = !voice;
    store.set('smeagChatVoice', voice ? 'on' : 'off');
    if (!voice) stopAudio();
    renderText();
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text || send.disabled) return;
    input.value = '';
    ask(text);
  });

  function start() {
    document.body.appendChild(root);
    renderText();
    fetch('/chat/qa').then((r) => r.json()).then((d) => {
      items = d.items || [];
      cats = d.cats || [];
      ttsAvailable = !!d.tts;
      renderChips();
    }).catch(() => { /* widget still works for typed questions */ });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
