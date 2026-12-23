// Re-record Hope voice files for Q&A answers: node tools/record-voice.mjs <id> [id...]  (needs ELEVENLABS_API_KEY)
// say() only changes how numbers are spoken (phone digits, Korean hours); the displayed text is unchanged.
const m = await import(new URL('../src/chatbot/knowledge.js', import.meta.url));
import { writeFile } from 'node:fs/promises';
const ids = process.argv.slice(2);
const ONES = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉'];
const NUM = Array.from({ length: 25 }, (_, n) => (n === 20 ? '스무' : (n >= 20 ? '스물' : n >= 10 ? '열' : '') + ONES[n % 10])); // 0-24 ("24시간" -> 스물네 시간)
const say = (t) => t
  .replace('070-8628-8677', '공칠공, 팔육이팔, 팔육칠칠')
  .replace('plus 82, 70, 8628, 8677', 'plus eight two, seven zero, eight six two eight, eight six seven seven')
  .replace(/(\d{1,2})시 (\d{1,2})분/g, (m, h, mi) => `${NUM[+h]} 시 ${mi}분`)
  .replace(/(\d{1,2})시/g, (m, h) => `${NUM[+h]} 시`);
for (const q of m.QA.filter((x) => ids.includes(x.id))) {
  for (const l of ['ko', 'en']) {
    const r = await fetch('https://api.elevenlabs.io/v1/text-to-speech/OYTbf65OHHFELVut7v2H?output_format=mp3_44100_128', {
      method: 'POST',
      headers: { 'xi-api-key': process.env.ELEVENLABS_API_KEY, 'content-type': 'application/json', accept: 'audio/mpeg' },
      body: JSON.stringify({ text: say(q[l].a), model_id: 'eleven_multilingual_v2' }),
    });
    if (!r.ok) { console.log('FAIL', q.id, l, r.status, (await r.text()).slice(0, 200)); continue; }
    const buf = Buffer.from(await r.arrayBuffer());
    await writeFile(`public/voice/${q.id}-${l}.mp3`, buf);
    console.log('ok', q.id, l, buf.length);
  }
}
