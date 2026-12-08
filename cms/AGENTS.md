# cms（EmDashの管理画面）

作業の決まりはrepoの`AGENTS.md`，続きはrepoの`HANDOVER.md`にある．

- 公開ページは`web/`（静的なサイト）にあり，`cms/`には置かない（ADR 0006）．
- EmDashのAPI・フック・設定・項目の型を確かめるときは，記憶に頼らず，`.mcp.json`のEmDashの文書のMCPで`search_docs`を引く．
- `.agents/skills/`はEmDashの雛形が置いたskillで，このrepoと違う前提を含む（画像をR2に置く構成，ホストでの`pnpm dev`・`npx emdash`）．このrepoでは画像をKVに置き（ADR 0004），コマンドはコンテナの中で動かす．
