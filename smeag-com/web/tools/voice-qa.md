# Chatbot voice (ElevenLabs "Hope")

Q&A text: `src/chatbot/knowledge.js` (QA). Audio: `public/voice/<id>-<ko|en>.mp3`.

- Voice: **Hope - Natural, Clear and Calm**, voice_id `OYTbf65OHHFELVut7v2H`, model `eleven_multilingual_v2`
  (generated 2026-12-05 with the ElevenLabs Creator plan; commercial use OK on paid plans).
- If you change an answer text, re-record that file with the same voice/model and the exact new text,
  or the voice will no longer match what is shown.
- AI answers (questions outside the Q&A) are read live by `/chat/tts` with the same voice
  (`eleven_flash_v2_5`, faster and cheaper) when `ELEVENLABS_API_KEY` is set on the server.

Server env:
- `ANTHROPIC_API_KEY` — enables AI answers from the guideline (model `claude-opus-5-5`, override with `CHATBOT_MODEL`).
- `ELEVENLABS_API_KEY` — enables Hope reading AI answers aloud. Optional: `ELEVENLABS_VOICE_ID`, `ELEVENLABS_TTS_MODEL`.
Without them the widget still works: Q&A answers + their recorded voice, and a polite "please use INQUIRE NOW" for other questions.

Re-recording: `node tools/record-voice.mjs <id> [id...]` (run in `web/`, needs `ELEVENLABS_API_KEY`). It writes
`public/voice/<id>-ko.mp3` and `-en.mp3`. Phone numbers and Korean clock times are rewritten to spoken form
only for the audio (e.g. `070-8628-8677` → 공칠공…, `7시` → 일곱 시), because Hope misread them as digits.
Q&A tabs: each QA item has a `cat` from `QA_CATS` (knowledge.js).
