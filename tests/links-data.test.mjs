import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
	resolveGithubStarsData,
	resolveLinksData,
} from "../src/utils/links-data.ts";

const baseConfig = (overrides = {}) => ({
	enable: true,
	title: "收藏夹",
	description: "desc",
	categories: [],
	pageSize: 12,
	githubStars: {
		enable: true,
		username: "NecoArc-Chaos",
		minStars: 100,
		pageSize: 24,
	},
	...overrides,
});

const star = (fullName, stars, starredAt, extra = {}) => ({
	fullName,
	url: `https://github.com/${fullName}`,
	description: "",
	language: "TypeScript",
	stars,
	forks: 0,
	topics: [],
	owner: fullName.split("/")[0],
	avatarUrl: "",
	starredAt,
	archived: false,
	fork: false,
	...extra,
});

describe("收藏夹数据解析", () => {
	it("过滤 enable:false 与 disabledKeys", () => {
		const items = [
			{ key: "a", title: "A" },
			{ key: "b", title: "B", enable: false },
			{ key: "c", title: "C" },
		];
		const resolved = resolveLinksData(
			baseConfig({ disabledKeys: ["c"] }),
			items,
		);
		assert.deepEqual(
			resolved.map((item) => item.key),
			["a"],
		);
	});

	it("GitHub Stars 按 minStars 过滤、去重并按最近 Star 时间倒序", () => {
		const snapshot = {
			username: "NecoArc-Chaos",
			syncedAt: "2026-12-19T00:00:00Z",
			items: [
				star("low/repo", 99, "2026-12-18T00:00:00Z"),
				star("old/repo", 100, "2026-12-01T00:00:00Z"),
				star("new/repo", 500, "2026-12-19T00:00:00Z"),
				star("NEW/REPO", 999, "2026-12-20T00:00:00Z"),
			],
		};
		const resolved = resolveGithubStarsData(baseConfig(), snapshot);
		assert.deepEqual(
			resolved.map((item) => item.fullName),
			["new/repo", "old/repo"],
		);
	});

	it("GitHub Stars 关闭时返回空数组，minStars 为 0 时不过滤", () => {
		const snapshot = {
			username: "NecoArc-Chaos",
			syncedAt: "",
			items: [star("a/a", 1, "2026-12-01T00:00:00Z")],
		};
		assert.deepEqual(
			resolveGithubStarsData(
				baseConfig({
					githubStars: {
						enable: false,
						username: "NecoArc-Chaos",
						minStars: 100,
						pageSize: 24,
					},
				}),
				snapshot,
			),
			[],
		);
		assert.equal(
			resolveGithubStarsData(
				baseConfig({
					githubStars: {
						enable: true,
						username: "NecoArc-Chaos",
						minStars: 0,
						pageSize: 24,
					},
				}),
				snapshot,
			).length,
			1,
		);
	});
});
