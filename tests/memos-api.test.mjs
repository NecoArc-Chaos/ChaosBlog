import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
	buildMemosListRequest,
	isPublicMemo,
	MEMOS_FALLBACK_STATUSES,
	parseMemosListPayload,
} from "../scripts/memos/memos-api.mjs";

describe("Memos API 适配层", () => {
	it("v2 使用 Connect POST，携带分页与令牌", () => {
		const { url, init } = buildMemosListRequest({
			apiBase: "https://memos.example.com",
			version: "v2",
			pageSize: 200,
			pageToken: "next",
			token: "secret",
		});
		assert.equal(url, "https://memos.example.com/memos.api.MemoService/ListMemos");
		assert.equal(init.method, "POST");
		assert.equal(init.headers.Authorization, "Bearer secret");
		assert.equal(init.headers["Content-Type"], "application/json");
		assert.deepEqual(JSON.parse(init.body), { pageSize: 200, pageToken: "next" });
	});

	it("v2 首页不发送空 pageToken", () => {
		const { init } = buildMemosListRequest({
			apiBase: "https://memos.example.com",
			version: "v2",
			pageSize: 20,
		});
		assert.deepEqual(JSON.parse(init.body), { pageSize: 20 });
		assert.equal(init.headers.Authorization, undefined);
	});

	it("v1 使用 GET 查询参数，保留旧实例兼容", () => {
		const { url, init } = buildMemosListRequest({
			apiBase: "https://memos.example.com",
			version: "v1",
			pageSize: 50,
			pageToken: "cursor",
		});
		const parsed = new URL(String(url));
		assert.equal(parsed.pathname, "/api/v1/memos");
		assert.equal(parsed.searchParams.get("pageSize"), "50");
		assert.equal(parsed.searchParams.get("pageToken"), "cursor");
		assert.equal(init.method, undefined);
	});

	it("响应解析对缺失字段保持宽容", () => {
		assert.deepEqual(parseMemosListPayload(undefined), {
			memos: [],
			nextPageToken: "",
		});
		assert.deepEqual(parseMemosListPayload({ memos: "bad", nextPageToken: 42 }), {
			memos: [],
			nextPageToken: "",
		});
		assert.deepEqual(
			parseMemosListPayload({ memos: [{ name: "memos/a" }], nextPageToken: "n" }),
			{ memos: [{ name: "memos/a" }], nextPageToken: "n" },
		);
	});

	it("只把 PUBLIC（或旧版缺省）视为可同步", () => {
		assert.equal(isPublicMemo({ visibility: "PUBLIC" }), true);
		assert.equal(isPublicMemo({ visibility: "PROTECTED" }), false);
		assert.equal(isPublicMemo({ visibility: "PRIVATE" }), false);
		assert.equal(isPublicMemo({}), true);
		assert.equal(isPublicMemo(null), true);
	});

	it("v2 端点不存在/已下线时允许回退 v1", () => {
		for (const status of [404, 405, 410, 501]) {
			assert.equal(MEMOS_FALLBACK_STATUSES.has(status), true);
		}
		assert.equal(MEMOS_FALLBACK_STATUSES.has(401), false);
		assert.equal(MEMOS_FALLBACK_STATUSES.has(500), false);
	});
});
