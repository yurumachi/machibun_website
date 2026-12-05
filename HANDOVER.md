# 引き継ぎ: 管理画面と公開サイトを分ける

EmDashは入力の場所（管理画面と編集用の鍵のフォーム）にだけ使い，公開サイトはビルドで作った静的なファイルで配る（ADR 0006）．済んだ作業の経緯はgitの履歴とPRにある．

## 決まったこと

- 年とURL: 年はURLのホスト名に入れる（いまはWorkerの名前`machibun2026`．独自ドメインにしたら`machibun2026.<ドメイン>`のようなサブドメイン）．次の年は，Workerの名前を変えるかDNSで名前を付けて分ける．パス（`/2026/…`）で年を切り替えることはしない．
- cron: 予約した公開は使わない．使うときは，`cms/wrangler.jsonc`の1時間ごとを15分ごとにする．
- 紹介文（`text`の項目）は，管理画面では「Enter markdown content...」と案内されるが，公開サイトではマークダウンとして描かず，改行だけ生かした文章で出す．マークダウンをHTMLにすると，出展者が書いた危ないHTMLを消す処理まで必要になるため．`**`などはそのまま出る．
- イラストの`<Image>`の`width`（`densities`）と，cheers・balloonsの`widths`・`sizes`は，CSSで出す幅に合わせてある（`web/src/pages/index.astro`）．CSSの幅を変えたら，こちらも変える．
- 開催日時は，`web/src/pages/index.astro`（チケットとアクセスの表）と`web/src/layouts/Base.astro`の`description`に書いている．変えるときは両方を変える．

## 残っている作業

- 関門2の人による試し（userと学生，手順は`docs/notes/emdash-gates.md`）．EmDashは使える前提で進める（2026-10-16，userが決めた）．試しのデータ（「関門2の試し」の出展者・お知らせ・出演者・出演時間）は，見本として残す．
- お知らせの本文の中の画像は，まだ描かない（出ない）．
- 本番に入れた後の確認のうち，SNSのカード（FacebookのSharing Debugger・LINE，userの操作が必要）と，PageSpeedのSEO・ベストプラクティスの点が残っている（`docs/notes/share-and-search.md`）．
- 公開サイトのPreviewにCloudflare Accessをかける作業（ADR 0007）は止めている（「決まっていないこと」）．

## いまの状態

- Workerは2つ．管理画面`machibun-cms`（id `b1c4e98112cc462e8d3a029fcb4e33c8`）と，公開サイト`machibun2026`（id `fe28605a553a4d6b99d5fa1276217d3d`）．
- 環境は手元・Preview・本番の3つで，データはつながない．
  - 管理用のPreview（固定）: https://preview-machibun-cms.yurumachi-yuruyuru.workers.dev/_emdash/admin ．管理者はuserが作った（2026-10-16，パスキー）．
  - 本番の管理画面: https://machibun-cms.yurumachi-yuruyuru.workers.dev/_emdash/admin （D1は2026-10-16に作り直し，userが管理者を作った）．
- デプロイはCloudflareのGit連携（Workers Builds）で行い，Cloudflareの側でwranglerが動く．ビルドの設定は1つのWorkerに2つまで．
  - 管理画面の本番用（`f5bb4f2d-8eca-4204-9909-92f321b036be`）: `npx wrangler deploy`．rootは`/cms`，`cms/*`が変わったときだけ．
  - 管理画面のPreview用（`965a5dd6-9080-4b71-b893-8838b7dbbf22`，2026-10-17に作り直した）: `main`以外をpushするとビルドが始まり，`preview`ブランチのときだけ`npx wrangler preview`．rootは`/cms`，`cms/*`が変わったときだけ．画面からは作れず，`cf builds triggers create --body`で作った．
  - 公開サイトの本番用（`1bcd7adb-cc10-44f3-85f8-f53f2a161bd2`）: `main`，rootは`/web`，`web/*`が変わったときだけ．変数`CMS_URL`（本番のCMS）と`CMS_TOKEN`（シークレット）．
  - 公開サイトのPreview用（`5be603bd-a529-4762-81fb-bef045ea9d84`，2026-10-17に作り直した）: `main`以外，`web/*`が変わったときだけで，`preview`ブランチのときだけ`npx wrangler preview`．変数はPreviewのCMSのもの．`cf builds triggers create`は`--path-excludes`を求めるので，`--body`で作った．
  - Preview用の設定のブランチの絞り込みは「`main`以外の全部」から変えられない（APIが`Invalid request body`を返す）．そこで，ビルドのコマンドを`[ "$WORKERS_CI_BRANCH" != preview ] || pnpm build`，デプロイのコマンドを`[ "$WORKERS_CI_BRANCH" != preview ] || npx wrangler preview`にしている．作業ブランチをpushすると，ビルドは始まるが，依存を入れたところで何もせずに終わる．
  - 公開サイトのDeploy Hookは2つ: `cms-production`（`main`）と`cms-preview`（`preview`）．URLは管理画面のWorkerのsecret `DEPLOY_HOOK_URL`に環境ごとに入れた．
  - `wrangler preview`は，`wrangler.jsonc`に`previews`の項目が無いと止まる．そのため`web/wrangler.jsonc`に空の`previews: {}`を置いている．
- Workers Buildsの「ブランチごとのPreview」（Worker Previewsの`previews_enabled`）は，2つのWorkerで止めている（2026-10-17）．
  - 設定は`cf builds workers get <Workerのid>`の`previews_enabled`と`previews_base_config`で読める．
  - **`previews_enabled`をオフにすると，本番用でないビルドの設定（`cf`で作ったPreview用のものも）が，変数ごと消える．** オンに戻しても作られない．シークレットは後から値を読めないので，消えると値は戻らない．
  - オンに戻さない．画面の「既存のプレビューに適用」も使わない．`previews_base_config`は，本番用でないビルドの設定がある間は変えられない．
  - 画面でビルドの設定を変える前に，`cf builds triggers list --external-script-id <Workerのid>`で，何が付いているかを見る．
- MCP: Claude Codeには，Previewの管理者のtoken（`claude-code-preview`）を`claude mcp add --scope local machibun-cms-preview`で，本番の管理者のtoken（`claude-code-prod`）を`machibun-cms-prod`で登録した（`~/.claude.json`，repoには入らない）．本番のtokenの権限は，コンテンツ・メディア・スキーマの読み書きと，プラグインツール（admin-guard）だけ．

## 手元で動かす

1. `docker compose up`で開く．ホスト側のポートは`docker compose port dev 4321`で見る（以下の`<port>`）．依存は起動のたびに入るが，`docker compose exec`はentrypointを通らないので入らない．
2. http://localhost:<port>/_emdash/api/setup/dev-bypass?redirect=/_emdash/admin を開くと，見本のデータが入り，開発用の管理者でログインできる．
3. `web/`のビルドには，`web/.env`に`CMS_URL=http://localhost:4321`と，手元の管理者で作った読むだけのtoken（`CMS_TOKEN`）を置く．tokenは`POST /_emdash/api/admin/api-tokens`（`{"name":"web-build-read","scopes":["content:read","media:read"]}`）で作る．
4. 手元の`cms/.env`の`DEPLOY_HOOK_URL`は`http://localhost:4599/hook`にする．Previewの目印を手元で試すときは，`cms/.env`に`PREVIEW=1`を足して開発サーバーを開き直す．
5. seedを変えたら，`cms/.wrangler/`を消して作り直す（seedは空のデータベースにしか入らない）．
6. `cms/`の`pnpm build`は，開発サーバーが動いている間に打たない．共有している`node_modules/.vite`が書き換わり，開発サーバーが500を返す（`docker compose restart dev`で直る）．試すときは，`/tmp`にコピーして`pnpm install --offline`してから打つ．
7. PreviewのCMSを読んで`web/`をビルドするときは，`CMS_URL`と`CMS_TOKEN`を`docker compose exec -e`で渡し，`pnpm astro build --outDir .tt-dist`のように`web/`の中に出す．`/tmp`に出すとEXDEV（別のデバイスへのrename）で止まる．出したものは確認の後に消す．

## 作業の手順

- Deploy Hookの呼び出しが失敗しても，やり直さない（ログに残るだけ）．公開サイトが古いままなら，Workers Buildsの画面から公開サイトのビルドをやり直す．
- ビルドの変数のシークレットは，`cf builds triggers environment-variables upsert <設定のid> --body '{"CMS_TOKEN":{"value":"…","is_secret":true}}'`で入れる．コンテナには`curl`が無い．
- PageSpeedの点は画面（pagespeed.web.dev）で測る．API（`https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=<URL>&strategy=mobile`）は，keyが無いと共有の1日の上限に当たって断られた（2026-10-17）．本番とPreviewは中身が違うので，比べるときは同じ環境の前後で比べる．
- PageSpeedをagent-browserで回すときは，新しいタブ（`tab new`）で開く．裏のタブでは結果が描かれない．結果のJSONはページの`window.__LIGHTHOUSE_MOBILE_JSON__`で読める．
- 管理画面をブラウザで操作するときは，i2のChrome（`~/.local/share/chrome-profiles/iodine2net`，ポート9333）に`agent-browser --cdp 9333`でつなぐ．パスキーでのログインはuserが行う．本番とPreviewはホスト名が違うので，別々にログインが必要である．
- `preview`での確認: 実行委員のアカウントはPreviewに無いので，実行委員の操作は手元で確かめる（`docs/notes/admin-guard-checks.md`）．
- 見本のデータは，名前の先頭に「【サンプル】」を付ける（管理画面と公開サイトで本物と見分けるため）．seedは空のDBにしか入らないので，Previewに入れ直すときは，参照の無い項目をMCPの`content_create`で，参照のある項目（出展カテゴリ・出演者・ステージ）をRESTの`POST /_emdash/api/content/<コレクション>`の`references`で入れ，MCPの`content_publish`で公開する（MCPの`content_create`は参照を受け付けない）．
- PreviewのWorkerはPythonの既定のUser-AgentをCloudflareの1010で弾くので，スクリプトから呼ぶときはUser-Agentを付ける．

## 分かったこと

- EmDashのパスキーは，URLのホスト名に結び付く．Worker名・workers.devのサブドメイン・ドメインを変えると，作ったパスキーではログインできない．
- 空のデータベースで最初に管理画面を開いた人が，管理者を作れる．デプロイしたら，すぐに管理者を作る．
- Worker Previewsのsecretは，本番のsecretと別に持つ．画面の「設定」→ 変数とシークレットで，環境に「プレビュー」を選んで入れる（Previewのbase config）．base configは，これから作るPreviewにだけ付く．今あるPreviewに付けるには，`cf previews delete <名前> --worker machibun-cms --force`で消してビルドし直す（同じURL・同じD1で作り直されるので，パスキーと中身はそのまま）．`cf`にはPreviewのsecretを入れるコマンドが無く，wranglerは`cf`のログインを使えない．
- `cf`ではGitにつないだWorkerを新しく作れない．画面の「リポジトリをインポート」で作る．
- PreviewのURLは，Workerの「ドメイン」の画面で「プレビュー」を有効にしないと出ない．
- 作ったばかりのD1では，最初のアクセスで表を作る．その1回目は`SETUP_STATUS_ERROR`や`NOT_CONFIGURED`を返すが，2回目からは返らない．
- `cf d1 delete`は，対話できない端末では`--force`が必要である．agentが打つとClaude Codeの安全確認で止まるので，userが`!`で打つ．
- Previewではキャッシュが効かない．wranglerの不具合（cloudflare/workers-sdk#16218）．issueにコメントするかはuserが決める．
- cronは，予約した公開・掃除（1時間に1回）・プラグインの保存場所の索引作り（起動して最初の1回）を動かす．索引はcronでしか作られないので，編集用の鍵や連絡先のプラグインを作ったら，cronを止めない．
- `@astrojs/cloudflare`は，画像の変換に`IMAGES`，セッションにKVの`SESSION`を使う．

## 決まっていないこと

- 協賛のランク・見せ方・広告との分け方（`docs/content-model.md`）．
- Cloudflare Accessをかけること．公開サイトのPreviewにかけることはADR 0007で決めたが，AccessにはアカウントでZero Trustを始める必要があり（無料プラン，チーム名は`yurumachi`にするつもり），申し込みでクレジットカードの登録を求められる．登録してよいかをuserだけでは決められないので止めている（2026-10-17）．
  - 本番も`workers.dev`なので，PreviewのURLだけにかけられるかを先に確かめる．
  - 許す人は，メールアドレス2つ（userが決めた．公開のrepoなので，ここには書かない）と，GitHubのorg `yurumachi`のメンバーにするつもり．GitHubのorgには，AccessのログインのためのOAuth Appをuserが作った（Redirect URIは`https://yurumachi.cloudflareaccess.com/cdn-cgi/access/callback`）．Accessの画面は，Workerの設定の「Access」のタブから入る．
  - 管理画面の入口をAccessで絞るかも決まっていない．
- 次の年の公開サイトの作り方．userの案は，年ごとに公開サイトのWorker（`machibun2027`など）を作り，前の年のサイトは公開を止める．前の年のサイトを止めるか，残すか，次の年へ転送するかは決まっていない．
