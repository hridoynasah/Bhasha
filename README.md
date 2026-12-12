# Bhashapoth — ভাষাপথ

*Bhashapoth* (ভাষাপথ, “the path of language”) is a language-learning platform for English and Bangla speakers. The first course is **Japanese N5**, following the lesson order of *Minna no Nihongo I*; more languages are planned. Interface in English, বাংলা and 日本語.

This is an independent study companion. It is not affiliated with 3A Corporation; all lesson content (characters, sentences, dialogues, exercises) is original.

**Demo status:** Lesson 1 is complete; Lessons 2–25 show their grammar outline only.

## Run locally

```
cd web
npm install
npm run dev
```

## Deploy

Pushing to `main` builds the app and publishes it to GitHub Pages (see `.github/workflows/deploy.yml`). In the repository settings, set **Pages → Source** to **GitHub Actions**.

## Credits

- Stroke order data: [KanjiVG](https://kanjivg.tagaini.net/) by Ulrich Apel, CC BY-SA 3.0
- Fonts: Shippori Mincho, Zen Kaku Gothic New, Hind Siliguri, IBM Plex Sans, Newsreader (SIL Open Font License)

Progress is stored only in the browser (localStorage). Nothing is sent to a server.
