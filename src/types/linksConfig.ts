import type { PageMeta } from "./pageMeta.ts";

/** 收藏夹网站分类。 */
export interface LinkCategory {
	/** 稳定标识，供条目引用与筛选。 */
	key: string;
	/** 分类显示名称（内容配置，用户可改为本地语言文案）。 */
	label: string;
	/** 分类图标（Iconify 名称）。 */
	icon?: string;
}

/** 单个收藏网站条目。 */
export interface LinkItem {
	/** 可选独立开关；关闭后不参与渲染与计数。 */
	enable?: boolean;
	/** 稳定标识，用作列表 key。 */
	key: string;
	title: string;
	url: string;
	description: string;
	category: LinkCategory["key"];
	tags?: string[];
	/** Iconify 图标名；未提供时回退到通用站点图标。 */
	icon?: string;
	/** 可选本地图片地址（放在 public 下时以 / 开头）。 */
	image?: string;
}

/** GitHub Star 仓库分区的行为配置。 */
export interface GithubStarsConfig {
	/** 是否显示 GitHub Stars 分区。 */
	enable: boolean;
	/** 要同步/展示的 GitHub 用户名。 */
	username: string;
	/** 只展示 Star 数不少于该阈值的仓库；0 表示不过滤。 */
	minStars: number;
	/** 每页展示条数。 */
	pageSize: number;
}

/** 收藏夹页配置（行为层）。 */
export interface LinksConfig extends PageMeta {
	/** 页面总开关；关闭后隐藏导航入口并将 /links/ 重定向到 404。 */
	enable: boolean;
	/** 网站分类清单（决定 Chips 显示顺序）。 */
	categories: LinkCategory[];
	/** 可选被禁用的网站 key 列表。 */
	disabledKeys?: string[];
	/** 可选自定义网站数据（默认读取 src/data/links.ts）。 */
	items?: LinkItem[];
	/** 网站列表每页条数，默认 12。 */
	pageSize?: number;
	/** GitHub Stars 分区配置。 */
	githubStars: GithubStarsConfig;
}
