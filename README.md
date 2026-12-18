<div align="center">

<img src="assets/brand/logo.png" width="120" alt="Oculus app icon" />

# Oculus — Sheet Music Academy

**Learn to read music, from your first note to Mozart.**

A gamified, conservatory-style course in reading sheet music. It covers the staff and clefs, rhythm and metre, key signatures, intervals, chords, ear training, sight-reading of real repertoire, and writing your own melodies.

![Expo SDK 58](https://img.shields.io/badge/Expo_SDK-58-064E3B?logo=expo&logoColor=white)
![React Native 0.88](https://img.shields.io/badge/React_Native-0.88-064E3B?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-064E3B?logo=typescript&logoColor=white)
![Platforms](https://img.shields.io/badge/platforms-Android_·_iOS_·_Web-0E8A5C)
[![License: MIT](https://img.shields.io/badge/license-MIT-0E8A5C)](LICENSE)

[![Download for Android](https://img.shields.io/github/v/release/InFynnity8/oculus?label=Download%20APK&logo=android&logoColor=white&color=0E8A5C&style=for-the-badge)](https://github.com/InFynnity8/oculus/releases/latest)

</div>

---

## What it is

Oculus teaches music reading the way a good music school does: in a set order, one concept at a time, with lots of short and varied practice. Lessons take a few minutes. Every answer gets instant feedback with an explanation. Notes you miss come back at the end of the lesson, and XP, streaks, ranks and achievements keep you practising daily.

The order of topics follows graded music-school syllabi (ABRSM- and RCM-style). It uses proven reading methods: landmark notes, reading by interval, and a 30-second scan before you sight-read.

## Features

- **Structured course**: 12 units and 58 lessons, from the staff to advanced sight-reading. Lessons unlock in order, and a placement step lets experienced readers skip ahead.
- **Real engraving**: scores are drawn with the SMuFL **Bravura** music font. They have proper beams, ledger lines, key signatures, accidentals, ties, dynamics and grand staves.
- **Many exercise types**: name the note, find it on the keyboard, place it on the staff, tap rhythms, intervals, key signatures, chord quality and inversions, Roman numerals, cadences, ear training, and note-by-note sight-reading.
- **Practice trainers**: notes, rhythm, sight-reading, intervals, ear, key signatures, chords and symbols. Each has a 60-second sprint mode and a fixed-set mode with personal bests. The daily workout focuses on your weakest notes.
- **Repertoire**: play along with public-domain classics (Mozart, Beethoven, Haydn, Pachelbel, Bach and others), note by note.
- **Composer**: write your own melodies in any key and time signature, play them back and save them to a library.
- **Progress**: a weekly XP chart, a mastery map for each note, and accuracy and practice-time stats.
- **Built-in piano sound**: synthesized in the app, so it works offline with no sample downloads.
- **Daily reminders**: an optional practice notification at a time you choose. It mentions your streak and stays quiet once you've met the day's goal. It works offline, with no account needed.
- **Personalised**: light, dark or system theme; emerald, ocean, violet or rose accent; letter names or solfège; US or UK terms (quarter note or crotchet); a daily goal; sound and haptics on or off.

## Curriculum

| # | Unit | You learn to |
|---|------|--------------|
| 1 | The Staff & Treble Clef | read lines, spaces and landmark notes in the treble clef |
| 2 | Bass Clef & Grand Staff | read the bass clef and connect both hands around middle C |
| 3 | Rhythm Foundations | count note values, rests, dots and time signatures |
| 4 | Keyboard & Accidentals | read sharps, flats, naturals, half steps and enharmonics |
| 5 | First Sight-Reading | read by steps and skips and scan a piece before playing |
| 6 | Scales & Key Signatures | build major and minor scales, use the circle of fifths |
| 7 | Intervals | name intervals by number and quality, by eye and by ear |
| 8 | Chords & Harmony | read triads, inversions, Roman numerals and cadences |
| 9 | Expression & Navigation | read dynamics, articulation, repeats and road-map signs |
| 10 | Intermediate Sight-Reading | read in keys, compound time and longer phrases |
| 11 | Songwriting & Composition | shape melodies, set lyrics and write chord progressions |
| 12 | Advanced Reading | read syncopation, the alto clef and dense textures |

## Tech stack

- **Expo SDK 58** · React Native 0.88 · React 19 · TypeScript, with the React Compiler enabled
- **Expo Router** with native tabs
- **react-native-svg** for score engraving, with the Bravura font loaded through `expo-font`, alongside the Fraunces and Plus Jakarta Sans typefaces
- **expo-audio** with WAV files synthesized in the app; Web Audio on the web
- **expo-sqlite** key-value store for offline progress
- **expo-notifications** for local practice reminders
- **Reanimated**, **expo-haptics**, **expo-linear-gradient**, **expo-symbols**

## Download

Get the latest Android APK from the [Releases](https://github.com/InFynnity8/oculus/releases) page. Open it on your phone and allow installing from your browser or file manager if Android asks.

## Getting started

```bash
npm install
npx expo start          # then press a (Android), i (iOS) or w (web)
```

To build and install on a connected Android phone:

```bash
npx expo run:android --device
```

Cloud builds use EAS: `npx eas-cli@latest build`.

## Scripts

| Command | What it does |
|---------|--------------|
| `npm start` | start the dev server |
| `npm run lint` | run ESLint (`expo lint`) |
| `npm run typecheck` | run the TypeScript check (`tsc --noEmit`) |
| `npm test` | run unit and content tests (Jest) |
| `npm run test:e2e` | run end-to-end tests in a mobile-sized browser (Playwright) |

## Testing

- **Unit tests** cover the music-theory engine: pitch, intervals, scales, keys, chords, rhythm and the random generators.
- **Content tests** generate every exercise in every lesson and trainer, check that each one can be answered, check that every bar in the examples and repertoire adds up, and check the engraving.
- **End-to-end tests** drive the web build through onboarding, a full lesson, the trainers, repertoire, the composer and theme switching.

## Project layout

```
src/
  app/          screens (Expo Router)
  audio/        piano synthesis and playback
  components/   UI kit, piano keyboard, session chrome
  curriculum/   course, lessons, repertoire
  exercises/    exercise generators and the question player
  notation/     SMuFL glyphs, score layout and SVG renderer
  store/        progress, XP, streaks and settings
  theory/       pitch, harmony, rhythm and melody generation
  trainers/     practice trainers
```

## Credits

- Music font: [Bravura](https://github.com/steinbergmedia/bravura) by Steinberg Media Technologies, under the SIL Open Font License 1.1 (see `assets/fonts/Bravura-OFL.txt`).
- Typefaces: [Fraunces](https://fonts.google.com/specimen/Fraunces) (titles) and [Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans) (interface), both under the SIL Open Font License 1.1, bundled via `@expo-google-fonts`.
- All repertoire is in the public domain.

## License

Oculus is released under the [MIT License](LICENSE). The bundled fonts keep their own SIL Open Font License, as listed under Credits.
