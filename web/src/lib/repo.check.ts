import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";

const root = new URL("../../../", import.meta.url);
const read = (path: string) => readFileSync(new URL(path, root), "utf8");

// 公開サイトと管理画面の Preview の目印は、同じ HTML にする
const badge = (path: string) => read(path).match(/const PREVIEW_BADGE = `(.+)`;/)?.[1];
assert.ok(badge("web/astro.config.mjs"));
assert.equal(badge("cms/src/middleware.ts"), badge("web/astro.config.mjs"), "PREVIEW_BADGE は web/astro.config.mjs と cms/src/middleware.ts の両方を同じに変える");

// blobs.css は生成元の出力のまま
const gen = spawnSync("uv", ["run", "--no-project", "python", "docs/prototype/scripts/gen-blob-shapes.py"], { cwd: root, encoding: "utf8" });
assert.equal(gen.status, 0, gen.stderr);
assert.equal(gen.stdout, read("web/src/styles/blobs.css"), "blobs.css は手で直さず、gen-blob-shapes.py を直して作り直す");

// EmDash の雛形のまま
assert.equal(
	read("cms/src/live.config.ts"),
	`import { defineLiveCollection } from "astro:content";
import { emdashLoader } from "emdash/runtime";

export const collections = {
	_emdash: defineLiveCollection({ loader: emdashLoader() }),
};
`,
	"cms/src/live.config.ts は EmDash の雛形なので変えない",
);

// GLOSSARY の _Avoid_ の語を使わない。正しい意味でも使う語は、文脈で決まるので見ない
// docs/site-plan.md などの経緯の文書は見ない。書いた当時の言葉のまま残すため
const contextual = new Set(["CMS", "admin", "サイト", "カテゴリ", "タグ", "会場", "今年", "開催年", "個人情報", "アカウント", "ログイン"]);
const avoid = [...read("GLOSSARY.md").matchAll(/^_Avoid_: (.+)$/gm)]
	.flatMap(([, words]) => words.split(/[、，]/))
	.map((w) => w.replace(/（.*）$/, ""))
	.filter((w) => !contextual.has(w));
assert.ok(avoid.includes("スポンサー") && avoid.includes("出演枠"), "GLOSSARY.md の _Avoid_ を読めていない");
const files = [
	...["AGENTS.md", "cms/AGENTS.md", "HANDOVER.md", "DESIGN.md", "docs/content-model.md", "docs/notes/admin-guard-checks.md", "docs/notes/share-and-search.md", "cms/seed/seed.json"],
	...["docs/adr/", "cms/src/", "web/src/"].flatMap((dir) =>
		readdirSync(new URL(dir, root), { recursive: true, encoding: "utf8" })
			.filter((f) => /\.(md|ts|astro|css)$/.test(f))
			.map((f) => dir + f),
	),
].filter((f) => f !== "web/src/lib/repo.check.ts");
for (const file of files) {
	const text = read(file);
	for (const w of avoid) assert.ok(!text.includes(w), `${file} に「${w}」がある。GLOSSARY.md の言い方にそろえる`);
}

console.log("ok");
