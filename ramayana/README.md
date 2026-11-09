# Vālmīki Rāmāyaṇa booklet

Open **[ramayana-booklet.html](ramayana-booklet.html)** directly in a browser.
`index.html` is an identical entry point. No server is required.

## English: complete offline reading

The primary text is **Bibek Debroy’s three-volume translation**, converted from the user’s purchased EPUB at `sources/the-valmiki-ramayana-3-volumes.epub`.

- All seven kāṇḍas and **606 sargas** of this Critical Edition are retained.
- Introductions, sarga overviews, front/back matter, copyright pages, cover images, and translator’s footnotes are retained in source reading order.
- Footnotes open within the relevant section; backlinks and cross-section links work.
- Search, contents, bookmarks, reading-position restoration, focus mode, text size, System/Light/Dark themes, and printing work offline.
- Fonts and their SIL Open Font Licences are embedded in the standalone HTML.

Griffith’s **abridged historical translation** remains in the edition selector: 493 cantos in Books I–VI and a prose synopsis of Uttara Kāṇḍa, with notes and supplementary material. It is not the default or an unabridged alternative.

## Hindi: online source pane

Choose **हिन्दी · Online** to read the Gita Press Hindi translation as hosted at [Ramayana.com](https://ramayana.com/hi/valmiki-ramayana). It opens beside the English text on desktop and as a full-screen pane on smaller screens. A direct source link is always available.

The pane has independent kāṇḍa/sarga selectors, next/previous controls, and remembered selections. It covers the site’s seven kāṇḍas and 648-sarga index. On opening, it selects the current English kāṇḍa where known, **but does not equate sarga numbers across editions**.

The Hindi website requires internet access. Its text is loaded directly from that website, not copied into the HTML or cached for offline use. The English EPUB’s contents are not uploaded to the Hindi website; the frame uses a no-referrer policy. Source availability and embedding policies can change; use the direct source link if embedding fails.

## Personal reading copy

The generated HTML contains the user’s purchased English text and is a **local personal reading copy**. Do not publish it. The EPUB and generated files are ignored by Git.

Additional UTF-8 `.txt` files can be imported locally in Hindi or English. Imports are split at paragraph boundaries into reading sections, not verified sargas. They persist in IndexedDB where browser storage permits. Browser behavior for local files varies; retain original files. Moving the HTML can change its storage scope.

## Rebuild and provenance

Requires Python 3 and `beautifulsoup4`:

```sh
python scripts/build.py
```

Source hashes and conversion checks are recorded in `sources/manifest.json`. The build checks:

- All **1,224 EPUB spine documents** are retained, with footnote documents attached to their parent sections.
- Every spine document’s text is identical after conversion, with whitespace normalized for comparison.
- All **6,313 internal links** resolve to retained sections and anchors.
- Per-kāṇḍa sarga counts match the EPUB: 76, 111, 71, 66, 66, 116, and 100.

The Debroy contents contain 654 reading sections, including front/back matter and kāṇḍa overviews. Footnotes are attached to their sections rather than listed separately.

Griffith’s retained source is [Project Gutenberg eBook 24869](https://www.gutenberg.org/ebooks/24869), stored at `sources/griffith.html`. Attribution and licence remain in the historical reader.

Brand references: `../../BRAND_UI_UX.md`, `../../BRAND_VOCABULARY.md`, and `../../brand-samples.html`. Accent: muted rust. Typography: Newsreader prose, Geist controls, and Noto Serif Devanagari. Themes: warm paper and charcoal.

## Browser validation

`scripts/check-reader.cjs` checks navigation, footnotes/backlinks, internal contents links, search, bookmarks, reload, safe Hindi text import, responsive layouts, Hindi controls, and printing. Set `PLAYWRIGHT_PATH` and `CHROMIUM_PATH` to installed locations before running with Node. The live Hindi embed was also checked against its actual source URL.
