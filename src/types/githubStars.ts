/**
 * GitHub Star 仓库快照类型。
 * 快照由 scripts/github/sync-stars.mjs 在构建期生成，字段已裁剪以控制体积。
 */

/** 单个 Star 仓库（仅包含公开仓库）。 */
export interface GithubStarRepo {
	/** 完整仓库名，如 owner/repo */
	fullName: string;
	/** 仓库主页 */
	url: string;
	/** 仓库描述 */
	description: string;
	/** 主要语言 */
	language: string | null;
	/** Star 数 */
	stars: number;
	/** Fork 数 */
	forks: number;
	/** 仓库 topics */
	topics: string[];
	/** 仓库所有者登录名 */
	owner: string;
	/** 所有者头像地址 */
	avatarUrl: string;
	/** 用户 Star 该仓库的时间（ISO） */
	starredAt: string;
	/** 是否已归档 */
	archived: boolean;
	/** 是否为 Fork 仓库 */
	fork: boolean;
}

/** github-stars.json 的完整结构。 */
export interface GithubStarsSnapshot {
	/** 同步的用户名 */
	username: string;
	/** 最近一次成功同步时间（ISO）；空串表示尚未成功同步 */
	syncedAt: string;
	/** 公开 Star 仓库列表 */
	items: GithubStarRepo[];
}
