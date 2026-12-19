/**
 * GitHub Star 列表的纯函数工具：请求地址、公开仓库过滤与字段裁剪。
 * 不执行网络请求，便于单元测试。
 */

export const STARRED_PER_PAGE = 100;
export const MAX_PAGES = 20;

/** 生成 starred 列表分页请求地址（按最近 Star 时间倒序）。 */
export function buildStarredUrl(username, page = 1) {
	const url = new URL(
		`https://api.github.com/users/${encodeURIComponent(username)}/starred`,
	);
	url.searchParams.set("per_page", String(STARRED_PER_PAGE));
	url.searchParams.set("sort", "created");
	url.searchParams.set("direction", "desc");
	url.searchParams.set("page", String(page));
	return url;
}

/** 只保留公开仓库，避免使用令牌时把私有仓库写入公开快照。 */
export function isPublicRepo(repo) {
	return (
		Boolean(repo) &&
		repo.private !== true &&
		(repo.visibility === undefined || repo.visibility === "public")
	);
}

/** 把 star+json 条目（或普通 repo 对象）裁剪为快照字段；非公开返回 null。 */
export function mapStarEntry(entry) {
	const repo = entry?.repo ?? entry;
	if (!isPublicRepo(repo)) return null;

	const fullName = typeof repo.full_name === "string" ? repo.full_name : "";
	if (!fullName || typeof repo.html_url !== "string") return null;

	return {
		fullName,
		url: repo.html_url,
		description: typeof repo.description === "string" ? repo.description : "",
		language: typeof repo.language === "string" ? repo.language : null,
		stars: Number(repo.stargazers_count) || 0,
		forks: Number(repo.forks_count) || 0,
		topics: Array.isArray(repo.topics)
			? repo.topics.filter((topic) => typeof topic === "string").slice(0, 8)
			: [],
		owner:
			typeof repo.owner?.login === "string"
				? repo.owner.login
				: fullName.split("/")[0],
		avatarUrl:
			typeof repo.owner?.avatar_url === "string" ? repo.owner.avatar_url : "",
		starredAt: typeof entry?.starred_at === "string" ? entry.starred_at : "",
		archived: Boolean(repo.archived),
		fork: Boolean(repo.fork),
	};
}

/** 解析一页 starred 响应，过滤私有仓库与字段缺失条目。 */
export function parseStarredPage(payload) {
	if (!Array.isArray(payload)) return [];
	return payload.map(mapStarEntry).filter(Boolean);
}

/** 按仓库全名去重，保留首次出现的条目。 */
export function dedupeStars(items) {
	const seen = new Set();
	const result = [];
	for (const item of items) {
		const key = typeof item?.fullName === "string" ? item.fullName.toLowerCase() : "";
		if (!key || seen.has(key)) continue;
		seen.add(key);
		result.push(item);
	}
	return result;
}
