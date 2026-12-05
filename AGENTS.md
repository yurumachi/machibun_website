# AI agent への指示

中身の設計は`docs/content-model.md`，言葉は`GLOSSARY.md`，決めた理由は`docs/adr/`，いまの作業の続きは`HANDOVER.md`にある．

## 始める前に

- `HANDOVER.md`を読み，続きから始める．用語は`GLOSSARY.md`の言い方にそろえる．
- ADRと食い違う変更が必要そうなら，手を動かす前にuserに相談する．
- `git config core.hooksPath`が`.githooks`でなければ，最初のcommitの前に`git config core.hooksPath .githooks`を打つ．commitメッセージとDeploy Hookのidを確かめるフックが有効になる．

## 環境

- コマンドはコンテナの中で動かす: `docker compose run --rm dev <コマンド>`（作業ディレクトリは`cms/`．公開サイトは`-w /work/web`，repo全体は`-w /work`を付ける）．ホストにNodeやnpmを入れない．Pythonもコンテナの中の`uv run`で動かす．
- `web/`のビルドと検査は手元のCMSを読むので，動いているdevコンテナの中で打つ（`docker compose exec -w /work/web dev pnpm build`）．手元の開発サーバーのホスト側のポートは`docker compose port dev 4321`で見る．
- 変えたら，動いているdevコンテナで`pnpm -C /work/web check`と`pnpm -C /work/cms typecheck`を流す．
- 作業を並べるときはworktreeを切ってよい．
  - gitignoreされた`cms/.env`と`web/.env`は，Orcaなら`.worktreeinclude`で写る．ほかの方法で切ったときは，元のcheckoutから手で写す．
  - 手元のCMSのDB（`cms/.wrangler/`）は写らないので，`web/.env`の`CMS_TOKEN`は新しいworktreeでは使えない．dev-bypassで入った後，その管理画面で読むだけのtokenを作り直して入れる（`HANDOVER.md`の「手元で動かす」）．
  - どのworktreeでも`docker compose down -v`を打たない（共有しているpnpmのstoreのvolumeまで消そうとする）．
  - `cf`のログインはworktreeごとに別なので，worktreeで`cf`を使うときはそこでログインする．
- Cloudflareの土台（D1・KV・Worker）は`cf`で扱い，wranglerを直接打たない．CMSの中身はMCPで扱う．Workerの設定は`wrangler.jsonc`に書く（ADR 0005）．
- 本番のD1・KVを直接書き換えない．試すのは手元かPreview（`preview`ブランチの確認用の環境）で行う．
- 秘密（tokenやDeploy HookのURL）は会話に書かず，userが端末で入れる．

## git

- `main`と`preview`は保護されている．`preview`から`feat/<内容>`のブランチを切り，PRで`preview`に取り込む．`preview`で確かめてから，`preview`をPRで`main`に取り込む（merge commitで．squashしない）．ADR 0007．mergeしたら，そのfeatブランチはGitHubと手元の両方から消す（CloudflareのそのブランチのPreviewも自動で消える）．
- `feat/<内容>`のブランチでのcommit・push・PRと，`preview`へのmerge（Previewへのデプロイ）は，聞かずに進める（2026-11-01にuserが決めた）．
- PRの本文に，モデル名・`Co-Authored-By`・sessionのURLを入れない（commitメッセージは`.githooks`が確かめる）．

## 書き方

- 文書・commit・コメントは日本語で書く．
- コードのコメントには，あえて採らなかった方法とその理由だけを書く．検査のスクリプト（`*.check.ts`）には何を確かめるかを書く．雛形から来たコメントは残す．
- 画面はWCAG 2.2のAAに適合させる．値は`DESIGN.md`（デジタル庁デザインシステム）に従い，AAより厳しいところはそちらを採る（押せる部分はAAの24pxではなく44px）．

## 止まって聞くとき

- `main`へのmerge（本番へのデプロイ），モックやプレビューの外部への公開，GitHubの設定の変更の前
- 本番のCMSの中身やスキーマを変える前．PreviewのCMSは，MCPで聞かずに変えてよい
- データやブランチを消す前（mergeしたfeatブランチは除く）
- 連絡先（個人情報）の置き場所や見せ方を変えるとき
