# 共有と検索のための設計（favicon・OGP・sitemap）

2026-10-18 に決めたこと。作ったものは `web/src/layouts/Base.astro` と `web/src/pages/` の `favicon.svg.ts`・`apple-touch-icon.png.ts`・`og.png.ts` にある。

## 決めたこと（user）

| 問い | 答え |
|---|---|
| 本番の URL | `https://machibun2026.yurumachi-yuruyuru.workers.dev` のまま。独自ドメインにしたら、`web/astro.config.mjs` の `site`、`web/public/robots.txt` の `Sitemap:`、`cms/wrangler.jsonc` の `PUBLIC_SITE_URL` を変えて作り直す |
| イベントの構造化データ（`Event`） | 入れない。Google の検索結果にイベントとして出る表示は、日本と日本語に対応していない（https://developers.google.com/search/docs/appearance/structured-data/event 、2026-10-18 に確かめた）。対応したら、日付だけ（時間は未定のため）で足すことを考える |
| favicon | ロゴの「まち」「ぶん」を 2×2 に並べ、ブランドのグラデーションの上に本文の地の色（`#1a1b20`）で載せる（2026-11-01、6つの候補から選んだ）。白で載せる形は採らない。グラデーションの明るい水色（`#58e6ff`）の上の白は、コントラストが 1.5:1 ほど（地の色なら 11.6:1）で、16px では読めないため |

## 決めたこと（agent、前提として明記）

- `og:url`・sitemap の URL は、どのビルドでも本番の URL にする（`site` から作る）。canonical は `noindex` でないページにだけ書く。Preview には本番に無いページ（試しの出展者など）があり、本番の URL を指すと 404 になるため（Codex のレビュー）。
- `@astrojs/sitemap` を入れ、`astro.config.mjs` に `site` と integration を足す。ビルドしたページから `/sitemap-index.xml` を作る。404 は外す。
- `robots.txt` で `Disallow` はしない。Google が `noindex` を読めなくなるため。
- 共有の画像に文字（日付など）は入れない。ロゴは path だけで描かれているのでそのまま使えるが、日付を入れるには、ビルドの環境に日本語のフォントが要る。Workers Builds の環境にあるかは確かめていない。日付は `og:description` で伝える。

## 本番に入れた後に確かめること

- Facebook の Sharing Debugger と LINE で共有したとき、カードに画像が出ること
- PageSpeed の SEO とベストプラクティスが 100 のままであること

- canonical・sitemap・配信の URL で、末尾のスラッシュの有無がそろっていること。配信はスラッシュ付きの URL（`/exhibitors/<識別名>/`）で、付けない URL は 307 で転送される。トップページから詳細へのリンクもスラッシュ付きにそろえた。

`noindex` と内部リンク、favicon は、`web` の `pnpm check` が Preview と本番の形のビルドで確かめる。

## やらないこと

- `favicon.ico`。今のブラウザは `<link rel="icon">` の SVG を使う。
