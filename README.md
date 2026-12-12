# Bhasha — ভাষা

*Bhasha* (ভাষা, “language”) is a language-learning platform for English and Bangla speakers. The first course is **Japanese N5**, following the lesson order of *Minna no Nihongo I*; more languages are planned. Interface in English, বাংলা and 日本語.

This is an independent study companion. It is not affiliated with 3A Corporation; all lesson content (characters, sentences, dialogues, exercises) is original.

**Demo status:** Lessons 1–5 and the N5 kanji studio are complete; Lessons 6–25 show their grammar outline only.

## Adding a language

Each language is a *course pack* in `web/src/courses/` (see `types.ts` → `Course`). The Japanese pack is `courses/ja-n5/`: lessons, kana chart, kanji list and curriculum. To add, say, Korean, create `courses/ko-topik1/` with the same shape and register it in `courses/index.ts`; the shell, exercises, spaced repetition and dashboard are shared.

## Audio

Audio clips in `web/public/audio/` are pre-generated offline, so they play on every device:

1. Start the VOICEVOX engine on port 50021.
2. `cd web && npx rolldown scripts/collect-audio.ts --platform node --format esm -o scripts/.collect.mjs && node scripts/.collect.mjs > scripts/texts.json`
3. `python scripts/gen-audio.py 2` (speaker 2 = 四国めたん; English uses the Windows voice)

Texts without a clip fall back to the browser's own voice.

## Run locally

```
cd web
npm install
npm run dev
```

## Deploy

Pushing to `main` builds the app and publishes it to GitHub Pages (see `.github/workflows/deploy.yml`). In the repository settings, set **Pages → Source** to **GitHub Actions**.

## Credits

- Japanese voice: VOICEVOX:四国めたん (synthetic voice, https://voicevox.hiroshiba.jp/)

- Stroke order data: [KanjiVG](https://kanjivg.tagaini.net/) by Ulrich Apel, CC BY-SA 3.0
- Fonts: Shippori Mincho, Zen Kaku Gothic New, Hind Siliguri, IBM Plex Sans, Newsreader (SIL Open Font License)

Progress is stored only in the browser (localStorage). Nothing is sent to a server.
