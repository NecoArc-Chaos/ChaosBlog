import { linksData } from "../data/links.ts";
import type {
	GithubStarRepo,
	GithubStarsSnapshot,
} from "../types/githubStars.ts";
import type { LinkItem, LinksConfig } from "../types/linksConfig.ts";
import { filterByDisabledKeys } from "./feature-data.ts";

/** 解析收藏夹网站展示数据（应用启用开关与 disabledKeys）。 */
export function resolveLinksData(
	config: LinksConfig,
	customItems?: readonly LinkItem[],
): LinkItem[] {
	const source = customItems ?? config.items ?? linksData;
	const enabledItems = source.filter((item) => item.enable !== false);
	return filterByDisabledKeys(
		enabledItems,
		config.disabledKeys,
		(item) => item.key,
	);
}

/**
 * 解析 GitHub Stars 展示数据：
 * - 关闭分区时返回空数组；
 * - 过滤掉 Star 数低于 minStars 的仓库；
 * - 按 fullName 去重，并按最近 Star 时间倒序排列。
 */
export function resolveGithubStarsData(
	config: LinksConfig,
	snapshot: GithubStarsSnapshot,
): GithubStarRepo[] {
	if (!config.githubStars?.enable) return [];
	const minStars = Math.max(0, Number(config.githubStars.minStars) || 0);
	const seen = new Set<string>();
	const items: GithubStarRepo[] = [];

	for (const item of snapshot.items ?? []) {
		if (!item?.fullName || item.stars < minStars) continue;
		const key = item.fullName.toLowerCase();
		if (seen.has(key)) continue;
		seen.add(key);
		items.push(item);
	}

	return items.sort(
		(a, b) => (Date.parse(b.starredAt) || 0) - (Date.parse(a.starredAt) || 0),
	);
}
