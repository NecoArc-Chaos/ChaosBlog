/**
 * Memos API 适配层：把 v2（Connect RPC）与 v1（REST）的列表请求收敛到一处。
 *
 * Memos 0.25+ 移除了 `/api/v1/memos`，只保留 Connect 接口
 * `POST /memos.api.MemoService/ListMemos`；旧实例仍使用 v1 REST。
 * 这里只负责生成请求与解析响应，不执行 fetch，便于单元测试。
 */

/** 单页列表请求的超时（毫秒）。 */
export const MEMOS_REQUEST_TIMEOUT_MS = 15_000;

/** 附件图片下载的超时（毫秒）。 */
export const MEMOS_IMAGE_TIMEOUT_MS = 30_000;

/**
 * 生成一页动态列表请求。
 *
 * @param {object} options
 * @param {string} options.apiBase 已归一化的实例基址（不带 /api/v1/memos）
 * @param {"v1" | "v2"} [options.version]
 * @param {number} options.pageSize
 * @param {string} [options.pageToken]
 * @param {string} [options.token]
 */
export function buildMemosListRequest({
	apiBase,
	version = "v2",
	pageSize,
	pageToken = "",
	token = "",
}) {
	const headers = { Accept: "application/json" };
	if (token) headers.Authorization = `Bearer ${token}`;

	if (version === "v2") {
		const body = { pageSize };
		if (pageToken) body.pageToken = pageToken;
		return {
			url: `${apiBase}/memos.api.MemoService/ListMemos`,
			init: {
				method: "POST",
				headers: { ...headers, "Content-Type": "application/json" },
				body: JSON.stringify(body),
			},
		};
	}

	const url = new URL(`${apiBase}/api/v1/memos`);
	url.searchParams.set("pageSize", String(pageSize));
	if (pageToken) url.searchParams.set("pageToken", pageToken);
	return { url, init: { headers } };
}

/**
 * v2 与 v1 的列表响应形状一致：`{ memos, nextPageToken }`。
 * 缺失字段一律归一化为空，避免上游变更把脚本带崩。
 */
export function parseMemosListPayload(payload) {
	return {
		memos: Array.isArray(payload?.memos) ? payload.memos : [],
		nextPageToken:
			typeof payload?.nextPageToken === "string" ? payload.nextPageToken : "",
	};
}

/**
 * 只同步公开动态。
 *
 * Memos 的 visibility 有 PUBLIC / PROTECTED / PRIVATE；带令牌请求时后两者也会
 * 出现在列表里，若不筛选就会把私密动态物化到公开站点。缺少 visibility 的旧版
 * 响应按公开处理，保持对 v1 实例的兼容。
 */
export function isPublicMemo(memo) {
	const visibility = memo?.visibility;
	return (
		visibility === undefined ||
		visibility === null ||
		visibility === "" ||
		visibility === "PUBLIC"
	);
}

/** 是否属于「端点不存在/已下线」这类可回退到 v1 的响应。 */
export const MEMOS_FALLBACK_STATUSES = new Set([404, 405, 410, 501]);
