## 始める前に

- `git config core.hooksPath`が`.githooks`でなければ，最初のcommitの前に`git config core.hooksPath .githooks`を打つ．commitメッセージとDeploy Hookのidを確かめるフックが有効になる．

## 環境

- `web/`のビルドと検査は手元のCMSを読むので，動いているdevコンテナの中で打つ（`docker compose exec -w /work/web dev pnpm build`）．手元の開発サーバーのホスト側のポートは`docker compose port dev 4321`で見る．
- 変えたら，動いているdevコンテナで`pnpm -C /work/web check`と`pnpm -C /work/cms typecheck`を流す．
- どのworktreeでも`docker compose down -v`を打たない（共有しているpnpmのstoreのvolumeまで消そうとする）．
- 本番のD1・KVを直接書き換えない．試すのは手元かPreview（`preview`ブランチの確認用の環境）で行う．
- 秘密（tokenやDeploy HookのURL）は会話に書かず，userが端末で入れる．

## git

- `main`と`preview`は保護されている．`preview`から`feat/<内容>`のブランチを切り，PRで`preview`に取り込む．`preview`で確かめてから，`preview`をPRで`main`に取り込む（merge commitで．squashしない）．ADR 0007．

## 止まって聞くとき

- `main`へのmerge（本番へのデプロイ），モックやプレビューの外部への公開，GitHubの設定の変更の前
- 本番のCMSの中身やスキーマを変える前．
- データやブランチを消す前（mergeしたfeatブランチは除く）
- 連絡先（個人情報）の置き場所や見せ方を変えるとき
