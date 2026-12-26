# KurdKids | یاریگەی منداڵانی کورد

**یاری بکە: https://hezhaask.github.io/-kurd-kids/**

<div dir="rtl">

KurdKids پلاتفۆرمێکی یاری و فێربوونە بۆ منداڵانی خوار ١٢ ساڵ، بە کوردیی سۆرانی. ٤٧ یاریی تەواوی تێدایە: دامەی کوردەواری، گۆرەویبازی، پیت و وشەی کوردی، بیرکاری، زانیاری و هونەر. بێ ڕیکلام، بێ چات و بێ کۆکردنەوەی زانیاریی کەسی. دوای یەکەم کردنەوە بێ ئینتەرنێتیش کار دەکات.

</div>

KurdKids is a games and learning app for children under 12, in Kurdish Sorani with optional Arabic and English. It has 47 playable games, works offline after the first visit (only the Quran recitation needs internet), and keeps every child's data on their own device.

| Home | Kurdish games | Dama |
| --- | --- | --- |
| ![Home page with Qaspa the partridge](docs/home.jpg) | ![Kurdish games section](docs/kurdish.jpg) | ![Kurdish dama board](docs/dama.jpg) |
| **Sock game** | **Missing letter** | **Kilim maker** |
| ![Sock game with ten socks](docs/joraben.jpg) | ![Missing letter game](docs/missing.jpg) | ![Kilim maker](docs/kilim.jpg) |

![KurdKids on a computer](docs/desktop.jpg)

## Games

| Section | Games |
| --- | --- |
| یارییە کوردەوارییەکان Kurdish | Dama, sock game (Joraben), marbles, Kurdish memory, word guessing, partridge reflex game |
| ژیری Thinking | Pairs, find the difference, patterns, picture puzzle, shape shadows, number sequences, sudoku, odd one out |
| زمانی کوردی Language | Letters and tracing, letter and picture, missing letter, riddles, meanings, arrange the letters, picture words |
| بیرکاری Math | Addition, subtraction, multiplication, division, number bubbles, counting, one-minute race |
| زانیاری Knowledge | Animals, nature, geography of Kurdistan, science, colors and shapes, Islam and good manners |
| داهێنان Art | Coloring book, drawing, mirror pictures, kilim maker, character maker |

Every game adapts to three age groups: 3–5, 6–8 and 9–11.

## What is traditional and what is not

Each game in the Kurdish section says where it comes from before it starts.

- **Dama** is a real Kurdish teahouse game. It uses the rules of straight (Turkish) dama: 16 pieces a side, forward and sideways moves, compulsory capture of the largest number, flying kings, no 180° turn while capturing. One piece against one is a draw. Sources: [Kurdistan24](https://www.kurdistan24.net/en/story/877046/from-chaikhana-tables-to-timed-matches-kurdish-board-game-dama-tries-to-reinvent-itself), [Turkish draughts](https://en.wikipedia.org/wiki/Turkish_draughts), [Ludoteka](https://www.ludoteka.com/games/turkish-draughts/rules).
- **The sock game** (Joraben, گۆرەویبازی) is a real winter-night game with five pairs of socks and an oak gall. The scoring is simplified for children. Source: [Traditional Sports](https://www.traditionalsports.org/traditional-sports/asia/jorabin-iran-iraq-turkey-syria.html).
- **Marbles** is a digital version inspired by alley play, not a record of one set of local rules.
- **Penge** (یاریی پەنگە) is a new reflex game. No reliable source for older rules was found, so the app does not call it traditional.
- Memory cards and word guessing are international or modern games.
- The riddles were written for this app. They are not collected folk riddles.

## Privacy and safety

- No accounts, server, analytics, ads, chat, purchases or loot boxes.
- Children pick a nickname from a list. They never type a name.
- Progress is kept in the browser's local storage. Clearing browser data deletes it, and it does not move between devices.
- The leaderboard compares only the children who play on the same device.
- The parent PIN keeps young children out of the settings. It is not strong security.

## Run it on your computer

You need [Node.js](https://nodejs.org) 22 or newer.

```bash
git clone https://github.com/Hezhaask/-kurd-kids.git
cd ./-kurd-kids
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts a development server |
| `npm test` | Runs the unit tests: dama rules, sudoku, math, content |
| `npm run build` | Checks types and builds the site into `dist/` |
| `npm run preview` | Serves the built site at http://localhost:4173 |

Browser tests need Python and Playwright (`pip install playwright && playwright install chromium`):

- `tests/e2e/play.py` plays all 47 games to the result screen. Run it against `npm run dev`.
- `tests/e2e/app.py` checks rewards, the shop, the parent section, the time limit, five screen sizes and offline use. Run it against `npm run preview`.

## Deploy

Every push to `main` runs [the workflow](.github/workflows/deploy.yml), which tests, builds and publishes to GitHub Pages. In a fork, choose **Settings → Pages → Source: GitHub Actions** once.

The build uses relative paths, so `dist/` also works on any static host.

## How the code is organized

```
src/
  data/        games, words, riddles and questions
  engine/      dama, sudoku and math, with no interface code
  games/       one component per game, plus the shared quiz
  art/         pictures (img/) and the few drawings made in code
  pages/       home, play, prizes, progress, parents, about
  components/  navigation and shared interface parts
  lib/         storage, rewards, sound, languages, routing
tests/         unit tests and browser tests
scripts/       icon, sound and screenshot makers; village/ prepares the home page's village pictures
```

To add a game: add an entry in `src/data/games.ts`, a picture named `src/art/img/game-<id>.webp`, and a component in `src/games/registry.ts`. The tests fail if one of the three is missing.

Built with React, TypeScript, Tailwind CSS and Lucide. Fonts: Noto Kufi Arabic, Noto Sans Arabic and Amiri Quran (SIL Open Font License).

## Pictures

The village on the home page (`village-*` for each scene, `place-*`) is our own: painted with Google Gemini, with the dama table added by `scripts/village/board.py`. The other pictures in `src/art/img/` were made with Google Gemini for this app and prepared as WebP files. Boards, pieces, the sock game's socks, the coloring pages and a few objects are drawn in code.

## Islamic section

- **Quran text**, surahs 93 to 114: [QuranEnc](https://quranenc.com) through the `quran-json` package (CC BY 4.0), unchanged. It was compared with a second digital copy of the Uthmani (Hafs) text, and `tests/faith.test.ts` guards it with a checksum.
- **Recitation**: Mahmoud Khalil al-Husary, teaching style, streamed from [everyayah.com](https://everyayah.com). The files are not stored in this repository.
- **Wudu and prayer**: nine steps each. Words after wudu: Muslim 234. Words in prayer: Bukhari 789, Ibn Majah 888, 890 and 897.
- **Words of the prayer** (`src/data/texts.json`): cut by a script from the Quran text and from an Arabic hadith dataset ([hadith-api](https://github.com/fawazahmed0/hadith-api)). Tashahhud: Bukhari 831. Prayer upon the Prophet ﷺ: Bukhari 3370. After the prayer: Muslim 591 and 597, and al-Nasa'i in al-Kubra 9928 for Ayat al-Kursi. The meanings are short explanations written for children, not a translation of the Quran.
- **Text of the day**: 29 short ayahs and hadiths, each with its reference. Prayers can be ticked; ticks earn no coins.
- **Life of the Prophet ﷺ**: hadith numbers are on the cards. Pictures show places only, never him or his companions.

## License

[MIT](LICENSE)
