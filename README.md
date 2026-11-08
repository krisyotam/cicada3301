# Cicada 3301 Archive

Everything I could find from Cicada 3301: the puzzle rounds of 2012, 2013 and 2014 (plus the disputed 2016 image), the Liber Primus, every PGP-signed message, the Cicada OS files, and the tools and notes the solving community built along the way.

The last authentic message was signed in April 2017. Most of the Liber Primus is still unsolved.

---

## Layout

```
cicada3301/
├── puzzles/                    One directory per round, with walkthroughs and original images
│   ├── 2012/                   4chan post to physical posters; Caesar and book ciphers
│   ├── 2013/                   Gematria Primus, Cicada OS, 761.mp3
│   ├── 2014/                   11 stages ending in the Liber Primus release
│   └── 2016/                   Disputed: one image (4gq25.jpg)
│
├── liber-primus/
│   ├── pages/                  75 page images
│   ├── enhanced/               High-contrast and sharpened versions
│   ├── original-onion7/        Raw files from the onion7 hidden service
│   ├── sacred-book-edition/    Community edition with English text
│   ├── decoded/                Solved pages as plaintext, with the cipher used for each
│   ├── gifs/                   Animated comparisons
│   └── analysis/               Notes, unused hints, map images
│
├── pgp/
│   ├── key/                    Cicada's public key (7A35090F)
│   └── messages/               21 signed messages, 2012 to 2017
│
├── tools/
│   ├── cryptanalysis/          Gematria Primus scripts (Python)
│   ├── solvers/                Community solver repos (iddqd, LiberPrayground, idkfa, etc.)
│   └── verification/           isitcicada, a signature checker
│
├── archives/
│   ├── cijhho/                 cijhho's year-by-year archive
│   ├── scream314/              scream314's archive
│   ├── wiki/                   Community wiki (129 files)
│   ├── irc-logs/               Logs from solving sessions
│   └── media-coverage/         Press, Reddit and forum archives
│
├── papers/                     133 PDFs: press, references, Wikipedia snapshots
├── media/                      Audio and video
├── philosophy/                 Blake, Gnosticism, Thelema, the onion image
├── community/                  Where people are still working on this
└── timeline/TIMELINE.md        Everything that happened, 2012 to 2023
```

---

## Puzzle rounds

**2012.** Started January 4 on 4chan's /b/. Solvers went through a Caesar cipher, a book code built on The Lady of Shalott, outguess steganography and a phone number, then out into the street: posters appeared in 14 cities, Warsaw, Paris, Seoul and Sydney among them. `puzzles/2012/images/` holds the original 4chan image and every intermediate image, each next to the text outguess pulled out of it. Start with `PUZZLE-2012.md`.

**2013.** Also started January 4 on 4chan. This round introduced Gematria Primus, the runic cipher the Liber Primus is written in. It also shipped Cicada OS, a bootable Linux image; its files are in `puzzles/2013/cicada-os/`, including `761.MP3` and the `DATA/560.*` files. Walkthrough: `PUZZLE-2013.md`.

**2014.** The longest round, at eleven stages. Each one has an assets directory with the images, outguess payloads and onion site snapshots. A few worth knowing about: stage 3 XORs three onions together, stage 7 pairs magic squares with an audio file, and stage 11 uses base 60. It ended in May 2014 with the release of the Liber Primus. Walkthrough: `PUZZLE-2014.md`.

**2016.** One image posted January 5. Nobody agrees on whether it's real. The outguess payload is in `puzzles/2016/assets/`.

## Liber Primus

75 pages of runes, released in two parts. Pages 00 to 16 (LP1) are solved. Pages 17 to 74 (LP2) are not, and the keys that opened LP1 don't work on them.

The solved pages use a mix of direct Gematria substitution, shifted and reversed alphabets, and Vigenère with keys like DIVINITY and FIRFUMFERENFE. `decoded/DECODED-PAGES.md` lists the method for each page.

Useful files:

- `GEMATRIA-PRIMUS.md`: the 29 runes, their values and their primes
- `runes-text.txt`: rune transcription of the whole book
- `analysis/HINTS-NEVER-USED.md`: loose ends nobody has explained, like the P.S. number in the 2012 end message and primes missing from the telnet output

## PGP

Cicada signed every real message with one key. Fingerprint `6D854CD7933322A601C3286D181F01E57A35090F`, file `pgp/key/cicada-3301-public-key.asc`.

| Year | Messages |
|------|----------|
| 2012 | key-announcement, key-in-front-of-you, book-code-poem, coordinates, second-chance, end-of-puzzle, final-message |
| 2013 | opening-book-code, rune-table-morse, telnet-hello, cicada-os-message (two versions) |
| 2014 | opening-book-code, onion-welcome, liber-primus-hash-block, onion5-liber-primus, final-message, liber-primus-release |
| 2015 | planned-parenthood-denial |
| 2017 | final-warning, final-message |

Fakes have circulated since 2012. If a message doesn't verify against this key, it isn't Cicada.

```bash
gpg --import pgp/key/cicada-3301-public-key.asc
gpg --verify pgp/messages/2017-04-final-message.asc
```

```
Key ID:      7A35090F
UID:         Cicada 3301 (845145127)
Algorithm:   RSA 4096
Created:     2012-01-05
```

## Tools and archives

The solver repos in `tools/solvers/` are cloned as-is. iddqd's is the biggest: full and unsolved page images, the master transcription, translations, keys and a runic font. LiberPrayground is a web environment for testing ideas against the pages. The others (jbo, idkfa, ibotpeaches, ralphatobe, aadishgoel) are smaller libraries and scripts.

`archives/` keeps other people's archives intact rather than merging them. cijhho's is the most complete raw collection, organized by year.

## Media

`media/audio/` has the stage audio (`index.mp3`, `c.mp3`) and two other recordings. `media/video/` has the recorded phone call, the Cicada OS boot, and nine clips from someone visiting the Seoul poster sites at Yongsan and Banghwa.

## Where things stand

Three rounds ran (2012, 2013 and 2014). Each had winners, and most of them have kept quiet about what came next. Marcus Wanner is the best-known exception.

Two messages appeared in April 2017: a warning about imposters and a closing statement. Nothing signed has appeared since.

People are still working on LP2 on the Uncovering Cicada wiki, on Discord, and in the GitHub repos copied here. See `community/LINKS.md`.

---

## Sources

The original material is Cicada's: puzzle posts, signed messages and the Liber Primus. The rest comes from cijhho, scream314, iddqd, ibotpeaches, LiberPrayground, jbo, idkfa, ralphatobe and aadishgoel, plus the wiki contributors and the press. Community tools and writeups belong to their authors, and I claim no copyright over third-party content. Everything is here for research.

## License

Copyright (C) 2026 Kris Yotam.

This repository is released as a unified work under the [GNU General Public License, version 3 or later](LICENSE). The license applies to the repository as a whole.
