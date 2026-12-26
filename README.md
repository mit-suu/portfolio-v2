# Dorian Tran, portfolio

One static page served by Next.js.

- `public/index.html` is the page. Its scripts, styles and media are in `public/site`.
- `public/site/content.js` and `public/site/films.js` hold the words, the tools and the list of films. Text is `{ en, vi }`.
- `next.config.ts` serves the page at `/`. `app/` only holds the 404 page and the icon.
- The page opens in English. Vietnamese appears after the visitor presses VI, or with `?lang=vi`.

```bash
npm install
npm run dev     # http://localhost:3000
```

A push to `main` publishes the site through Vercel.
