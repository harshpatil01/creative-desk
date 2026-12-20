# Creative Desk

Look up a display ad specification, open the supporting handbook entry and check creative files before handoff.

**Personal learning prototype · AI-assisted development · Fictional publisher data**

A campaign coordinator may receive several banners with similar filenames. Creative Desk helps answer two questions before launch. What does the placement require? Which files need correcting?

[Open Creative Desk](https://harshpatil01.github.io/creative-desk/)

## Try the demo locally

From the repository root, run the following command with Python 3.

```sh
python3 -m http.server 4228 --bind 127.0.0.1 --directory docs
```

Open [the local demo](http://127.0.0.1:4228/).

1. Search for **300×250** to compare static and HTML5 limits. Follow the source link to read the rule.
2. Select a 300×250 PNG under 150 KB. Switch to **Half page** to see the same file flagged for its dimensions.
3. Search for **Go-live checklist** to review launch checks. Try **Invoice terms** to see how an unsupported query is handled.

## How it works

The fictional handbook covers five placements in two formats plus five operational procedures. All examples and limits are invented for this exercise. Confirm actual requirements with the publisher.

- `docs/specs.mjs` normalises queries, matches sizes and keywords, and supplies the same limits to the lookup and checker.
- `docs/app.mjs` links results to their sources and checks up to ten JPG or PNG files locally. The browser checks file headers, extensions, media types, byte counts and decoded dimensions. One KB means 1,000 bytes.
- `docs/index.html` and `docs/style.css` provide the interface. No build step, API key or file upload to a server is required.

## Verification and limits

Run the tests with Node.js 20 or newer.

```sh
node --test tests/*.mjs
```

The 33 tests cover handbook matches, unsupported queries, ambiguous formats and image rules. In Chrome, a 300×250 PNG passed the medium rectangle check and failed the half page check.

Keyword matching can miss unfamiliar wording or return a related entry that only answers part of a question. There is no generative AI. HTML5 packages are reference-only. Basic image checks cannot confirm tracking, content approval or publisher acceptance. Files over 10 MB are excluded from processing.

## What I learned

Keeping lookup and validation tied to the same rule makes discrepancies easier to spot. A useful next exercise is to add one fictional placement and test both formats at the exact byte limit and one byte above it for static images.

## Licence

[MIT](LICENSE)
