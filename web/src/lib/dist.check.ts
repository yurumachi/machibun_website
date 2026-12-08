// Preview と本番の形で1回ずつビルドして、出来た HTML を見る
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";

const web = new URL("../../", import.meta.url);
const dist = new URL("dist/", web);
const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);
const hasClass = (attrs: string, name: string) => new RegExp(`\\sclass="(?:[^"]*\\s)?${name}(?:\\s[^"]*)?"`).test(attrs);

// 行き先は dist にあるファイルか、末尾が / で index.html のあるフォルダ
function assertTarget(url: string, from: string) {
	const path = decodeURIComponent(new URL(url, "file:///").pathname).slice(1);
	const target = new URL(path.endsWith("/") || path === "" ? `${path}index.html` : path, dist);
	assert.ok(existsSync(target) && statSync(target).isFile(), `${from} の ${url} の行き先が無い`);
}

for (const branch of ["preview", "main"]) {
	const build = spawnSync("pnpm", ["astro", "build"], { cwd: web, env: { ...process.env, WORKERS_CI_BRANCH: branch }, stdio: "inherit" });
	assert.equal(build.status, 0);

	const pages = readdirSync(dist, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".html"));
	assert.ok(pages.includes("index.html") && pages.includes("404.html"));
	for (const page of pages) {
		const html = readFileSync(new URL(page, dist), "utf8");
		assert.match(html, /<html lang="ja"[\s>]/, `${page} に lang="ja" が無い`);
		assert.match(html, /<title>[^<]+<\/title>/, `${page} に <title> が無い`);
		assert.equal(html.match(/<h1[\s>]/g)?.length, 1, `${page} の h1 が1つでない`);
		assert.ok(html.includes('<link rel="icon" href="/favicon.svg"'), `${page} に favicon が無い`);
		// 本番は 404 だけを、Preview はすべてを検索から外し、外さないページにだけ canonical を書く
		const noindex = html.includes('<meta name="robots" content="noindex">');
		assert.equal(noindex, branch !== "main" || page === "404.html", `${branch} の ${page} の noindex`);
		const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
		assert.equal(Boolean(canonical), !noindex, `${branch} の ${page} の canonical`);
		if (canonical) assertTarget(canonical, page);
		for (const [, url] of html.matchAll(/\s(?:href|src)="(\/[^"#?]*)/g)) assertTarget(url, page);

		const stack: boolean[] = [];
		let notices = 0;
		for (const [tag, close, name, attrs] of html.replace(/<(script|style)\b[\s\S]*?<\/\1>/g, "").matchAll(/<(\/?)([a-zA-Z][\w-]*)([^>]*)>/g)) {
			if (close) {
				stack.pop();
				continue;
			}
			const hidden = (stack.at(-1) ?? false) || /\saria-hidden="true"/.test(attrs);
			if (hasClass(attrs, "blob")) assert.ok(hidden, `${page} の ${tag} が aria-hidden の中に無い`);
			if (name === "img") assert.match(attrs, /\salt(?:[\s=]|\/?$)/, `${page} の ${tag} に alt が無い`);
			if (hasClass(attrs, "notice")) notices++;
			if (!VOID.has(name) && !attrs.endsWith("/")) stack.push(hidden);
		}
		assert.ok(notices <= 1, `${page} の .notice が2つ以上ある`);
	}
	for (const [, loc] of readFileSync(new URL("sitemap-0.xml", dist), "utf8").matchAll(/<loc>([^<]+)<\/loc>/g)) assertTarget(loc, "sitemap-0.xml");
}

console.log("ok");
