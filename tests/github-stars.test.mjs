import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
	buildStarredUrl,
	dedupeStars,
	isPublicRepo,
	mapStarEntry,
	parseStarredPage,
} from "../scripts/github/github-stars.mjs";

describe("GitHub Stars 同步工具", () => {
	it("生成分页请求并带 star+json 所需排序参数", () => {
		const url = buildStarredUrl("NecoArc-Chaos", 2);
		assert.equal(url.pathname, "/users/NecoArc-Chaos/starred");
		assert.equal(url.searchParams.get("per_page"), "100");
		assert.equal(url.searchParams.get("page"), "2");
		assert.equal(url.searchParams.get("sort"), "created");
		assert.equal(url.searchParams.get("direction"), "desc");
	});

	it("只接受公开仓库", () => {
		assert.equal(isPublicRepo({ private: false, visibility: "public" }), true);
		assert.equal(isPublicRepo({ private: true, visibility: "private" }), false);
		assert.equal(isPublicRepo({ visibility: "internal" }), false);
		assert.equal(isPublicRepo({}), true);
		assert.equal(isPublicRepo(null), false);
	});

	it("裁剪 star+json 条目并保留 starred_at", () => {
		const mapped = mapStarEntry({
			starred_at: "2026-12-19T12:07:09Z",
			repo: {
				full_name: "owner/repo",
				html_url: "https://github.com/owner/repo",
				description: "desc",
				language: "TypeScript",
				stargazers_count: 123,
				forks_count: 4,
				topics: ["a", "b", 123],
				owner: { login: "owner", avatar_url: "https://avatar" },
				private: false,
				visibility: "public",
				archived: false,
				fork: true,
			},
		});
		assert.deepEqual(mapped, {
			fullName: "owner/repo",
			url: "https://github.com/owner/repo",
			description: "desc",
			language: "TypeScript",
			stars: 123,
			forks: 4,
			topics: ["a", "b"],
			owner: "owner",
			avatarUrl: "https://avatar",
			starredAt: "2026-12-19T12:07:09Z",
			archived: false,
			fork: true,
		});
	});

	it("过滤私有仓库并忽略非法响应", () => {
		const page = parseStarredPage([
			{
				starred_at: "2026-12-19T00:00:00Z",
				repo: {
					full_name: "public/repo",
					html_url: "https://github.com/public/repo",
					private: false,
				},
			},
			{
				starred_at: "2026-12-19T00:00:00Z",
				repo: {
					full_name: "private/repo",
					html_url: "https://github.com/private/repo",
					private: true,
				},
			},
		]);
		assert.deepEqual(
			page.map((item) => item.fullName),
			["public/repo"],
		);
		assert.deepEqual(parseStarredPage({ not: "array" }), []);
	});

	it("按仓库全名大小写不敏感去重", () => {
		const items = dedupeStars([
			{ fullName: "Owner/Repo" },
			{ fullName: "owner/repo" },
			{ fullName: "other/repo" },
		]);
		assert.deepEqual(
			items.map((item) => item.fullName),
			["Owner/Repo", "other/repo"],
		);
	});
});
