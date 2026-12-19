import type { LinksConfig } from "../types/linksConfig.ts";
import { withUserConfig } from "../utils/config-overlay.ts";

export const linksConfig: LinksConfig = withUserConfig("links", {
	enable: true,
	title: "$t:links",
	description: "$t:linksBanner",
	categories: [
		{
			key: "my-tools",
			label: "我做的工具",
			icon: "material-symbols:build-outline-rounded",
		},
		{
			key: "online-tools",
			label: "在线小工具",
			icon: "material-symbols:auto-awesome-outline-rounded",
		},
		{
			key: "network",
			label: "网络工具",
			icon: "material-symbols:lan-outline-rounded",
		},
		{
			key: "cloud",
			label: "云服务器服务商",
			icon: "material-symbols:cloud-outline-rounded",
		},
		{
			key: "modify",
			label: "Modify 工具",
			icon: "material-symbols:extension-outline-rounded",
		},
		{
			key: "ai",
			label: "AI 相关",
			icon: "material-symbols:smart-toy-outline-rounded",
		},
		{
			key: "awesome",
			label: "Awesome 系列",
			icon: "material-symbols:star-outline-rounded",
		},
		{
			key: "life",
			label: "生活与探索",
			icon: "material-symbols:explore-outline-rounded",
		},
		{
			key: "android",
			label: "安卓工具",
			icon: "fa7-brands:android",
		},
	],
	pageSize: 12,
	githubStars: {
		enable: true,
		username: "NecoArc-Chaos",
		minStars: 100,
		pageSize: 24,
	},
});
