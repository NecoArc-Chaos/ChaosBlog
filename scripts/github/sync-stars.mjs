/**
 * 构建期同步 GitHub Star 仓库快照。
 *
 * - 调用 GET /users/{username}/starred（star+json，保留 starred_at）；
 * - 只保留公开仓库，裁剪字段后写入 src/data/github-stars.json；
 * - 可选 GITHUB_TOKEN / GH_TOKEN 提升限流额度（不写入产物与日志）；
 * - 拉取失败时保留既有快照并正常退出，避免外部服务故障阻断部署。
 *
 * 用法：pnpm stars:sync
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { linksConfig } from "../../src/config/linksConfig.ts";
import {
	buildStarredUrl,
	dedupeStars,
	MAX_PAGES,
	parseStarredPage,
	STARRED_PER_PAGE,
} from "./github-stars.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUT_FILE = join(ROOT, "src", "data", "github-stars.json");

const username =
	process.env.GITHUB_STARS_USERNAME ||
	linksConfig.githubStars?.username ||
	"NecoArc-Chaos";
const token = (process.env.GITHUB_TOKEN || process.env.GH_TOKEN || "").trim();

const log = (message) => console.log(`[stars] ${message}`);
const warn = (message) => console.warn(`[stars] ${message}`);

function writeSnapshot(snapshot) {
	mkdirSync(dirname(OUT_FILE), { recursive: true });
	writeFileSync(OUT_FILE, `${JSON.stringify(snapshot, null, "\t")}\n`, "utf8");
}

function readExisting() {
	try {
		return JSON.parse(readFileSync(OUT_FILE, "utf8"));
	} catch {
		return null;
	}
}

async function fetchPage(page) {
	const headers = {
		Accept: "application/vnd.github.star+json",
		"X-GitHub-Api-Version": "2022-11-28",
		"User-Agent": "ChaosBlog-StarsSync",
	};
	if (token) headers.Authorization = `Bearer ${token}`;

	const response = await fetch(buildStarredUrl(username, page), {
		headers,
		signal: AbortSignal.timeout(15_000),
	});
	if (!response.ok) {
		throw new Error(`HTTP ${response.status} ${response.statusText}`.trim());
	}
	return response.json();
}

function describeError(error) {
	if (error?.name === "TimeoutError") return "请求超时";
	return error instanceof Error ? error.message : String(error);
}

async function main() {
	log(
		`拉取 https://api.github.com/users/${username}/starred${token ? "（已认证）" : "（匿名）"}`,
	);

	const items = [];
	try {
		for (let page = 1; page <= MAX_PAGES; page += 1) {
			const payload = await fetchPage(page);
			const rawCount = Array.isArray(payload) ? payload.length : 0;
			items.push(...parseStarredPage(payload));
			if (rawCount < STARRED_PER_PAGE) break;
		}
	} catch (error) {
		warn(`拉取失败，保留仓库既有快照：${describeError(error)}`);
		if (!existsSync(OUT_FILE)) {
			writeSnapshot({ username, syncedAt: "", items: [] });
		}
		return;
	}

	const deduped = dedupeStars(items).sort(
		(a, b) => (Date.parse(b.starredAt) || 0) - (Date.parse(a.starredAt) || 0),
	);
	const existing = readExisting();
	if (
		existing &&
		JSON.stringify(existing.items ?? []) === JSON.stringify(deduped)
	) {
		log(`快照无变化（${deduped.length} 个公开仓库）`);
	}

	writeSnapshot({
		username,
		syncedAt: new Date().toISOString(),
		items: deduped,
	});
	log(`完成：${deduped.length} 个公开仓库`);
}

await main();
