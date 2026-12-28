# micromacronutrilabs.com

`index.html` (English) and `<language>/index.html` are generated. Edit the files in `build/`, then:

1. `node build/import.mjs`: texts shared with the app and the store listings (needs `../micro_macro_tracker`)
2. `python build/images.py [de,fr]`: store screenshots as `img/shots/<language>/*.webp` (needs Pillow)
3. `node build/build.mjs`: pages, `site.css` and `sitemap.xml`
4. `npx wrangler deploy`

- `build/texts.txt`: 22 lines per language, in the order listed in `build.mjs`
- `build/legal.html`: privacy policy, terms and Impressum, in English on the main page only
- `build/site.css`: the styles; `site.js` in the root is not generated
