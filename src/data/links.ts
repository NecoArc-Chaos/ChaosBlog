import type { LinkItem } from "../types/linksConfig.ts";

/**
 * 收藏夹网站数据（内容层）。
 * 分类与展示行为见 src/config/linksConfig.ts。
 */
export const linksData: LinkItem[] = [
	// 我做的工具
	{
		key: "ityou",
		title: "ITYou",
		url: "https://github.com/NecoArc-Chaos/ITYou",
		description: "IT之家第三方 Android 客户端，Material 3 Expressive 风格。",
		category: "my-tools",
		tags: ["Android", "Kotlin", "IT之家"],
		icon: "material-symbols:newspaper-outline-rounded",
	},

	// 在线小工具
	{
		key: "github-proxy",
		title: "GitHub Proxy（GitHub 文件加速代理）",
		url: "https://github.akams.cn/",
		description:
			"支持 API、Git Clone、Releases、Archive、Gist、Raw 等 GitHub 资源加速下载，公益服务。",
		category: "online-tools",
		tags: ["GitHub", "加速", "代理"],
		icon: "fa7-brands:github",
	},
	{
		key: "hivi-drum",
		title: "惠威在线鼓机",
		url: "https://www.hivi.com/audiotesting/drum",
		description: "在线虚拟架子鼓与鼓点编辑器，支持快捷键演奏和节奏练习。",
		category: "online-tools",
		tags: ["音乐", "鼓机", "在线工具"],
		icon: "material-symbols:music-note-rounded",
	},
	{
		key: "hollow-save-editor",
		title: "Hollow Knight 存档编辑器",
		url: "https://bloodorca.github.io/hollow/",
		description: "在线修改《空洞骑士》存档，支持 PC 与 Switch 存档互转。",
		category: "online-tools",
		tags: ["游戏", "存档", "Hollow Knight"],
		icon: "material-symbols:save-outline-rounded",
	},
	{
		key: "prism-tank",
		title: "光棱坦克工厂",
		url: "https://prism.uyanide.com/",
		description:
			"基于灰度分离与像素交错的「光棱坦克 / 幻影坦克」隐写图显形与制作工具。",
		category: "online-tools",
		tags: ["图像", "隐写", "在线工具"],
		icon: "material-symbols:image-outline-rounded",
	},
	{
		key: "sunsetbot",
		title: "SunsetBot 晚霞 / 火烧云地图",
		url: "https://sunsetbot.top/map/",
		description:
			"基于 NCEP-GFS/ECMWF/CAMS 的火烧云质量分析与预报地图，辅助拍摄晚霞 / 朝霞。",
		category: "online-tools",
		tags: ["天气", "摄影", "晚霞"],
		icon: "material-symbols:wb-twilight-outline-rounded",
	},

	// 网络工具
	{
		key: "bettbox",
		title: "Bettbox",
		url: "https://github.com/appshubcc/Bettbox",
		description:
			"Another Better Network Toolbox；轻量高效的跨平台 Mihomo 网络分流与 DNS 调试工具。",
		category: "network",
		tags: ["Mihomo", "代理", "DNS"],
		icon: "material-symbols:lan-outline-rounded",
	},
	{
		key: "ippure",
		title: "IPPure",
		url: "https://ippure.com/",
		description:
			"IP 地址信息与纯净度检测平台：地理位置、运营商、欺诈 / 代理 / 黑名单风险、WebRTC 泄漏检测等。",
		category: "network",
		tags: ["IP", "网络检测", "隐私"],
		icon: "material-symbols:shield-outline-rounded",
	},

	// 云服务器服务商
	{
		key: "aliyun-ecs",
		title: "阿里云 ECS 控制台",
		url: "https://ecs.console.aliyun.com/",
		description: "阿里云弹性计算服务控制台，管理实例、镜像、安全组与账单。",
		category: "cloud",
		tags: ["阿里云", "云服务器", "控制台"],
		icon: "simple-icons:alibabacloud",
	},
	{
		key: "sadidc",
		title: "SadIDC（伤心的云）",
		url: "https://sadidc.com/",
		description:
			"云服务器服务商，提供香港 CMI/CN 优质线路、洛杉矶国际线路、十堰 BGP 高防等 VPS / 游戏云。",
		category: "cloud",
		tags: ["VPS", "香港", "高防"],
		icon: "material-symbols:cloud-outline-rounded",
	},

	// Modify 工具
	{
		key: "npatch",
		title: "NPatch",
		url: "https://github.com/7723mod/NPatch",
		description:
			"复刻自 LSPatch、基于 LSPosed / Vector 核心的免 Root Xposed 框架，可将 Xposed 模块直接打包进目标 APK。",
		category: "modify",
		tags: ["Xposed", "免 Root", "Android"],
		icon: "material-symbols:extension-outline-rounded",
	},
	{
		key: "revanced",
		title: "ReVanced",
		url: "https://revanced.app/",
		description:
			"Android 应用补丁集合（去广告、界面定制、扩展功能等），配合 ReVanced Manager / CLI 使用。",
		category: "modify",
		tags: ["Android", "补丁", "去广告"],
		icon: "material-symbols:healing-rounded",
	},

	// AI 相关
	{
		key: "agy-manager",
		title: "AGY Manager（AGY 家庭配额）",
		url: "https://github.com/GrinZero/agy-manager",
		description:
			"Antigravity 家庭双池配额管理器：Gemini 与 Claude / GPT 额度按百分比分配，基于 Cloudflare Workers + D1。",
		category: "ai",
		tags: ["AI", "配额", "Cloudflare"],
		icon: "material-symbols:group-outline-rounded",
	},
	{
		key: "jeikcode",
		title: "JeikCode",
		url: "https://github.com/jeikl/JeikCode",
		description:
			"原生代码图谱、极致 KV-Cache、跨平台全能 AI Coding Agent（TUI / WebUI / Desktop）。",
		category: "ai",
		tags: ["AI", "Coding Agent", "CLI"],
		icon: "material-symbols:code-rounded",
	},
	{
		key: "rikkahub",
		title: "RikkaHub",
		url: "https://github.com/rikkahub/rikkahub",
		description:
			"原生 Android 多 LLM 提供商聊天客户端，支持在不同模型提供商之间切换。",
		category: "ai",
		tags: ["AI", "Android", "LLM"],
		icon: "material-symbols:chat-outline-rounded",
	},

	// Awesome 系列
	{
		key: "free-for-dev",
		title: "free-for-dev",
		url: "https://github.com/ripienaar/free-for-dev",
		description: "面向开发者与运维的免费 SaaS、PaaS、IaaS 资源清单。",
		category: "awesome",
		tags: ["Awesome", "免费资源", "开发"],
		icon: "material-symbols:redeem-rounded",
	},
	{
		key: "material-you-app-list",
		title: "Material You App List",
		url: "https://github.com/nyas1/Material-You-app-list",
		description: "支持 Material You 设计的应用合集，持续更新。",
		category: "awesome",
		tags: ["Awesome", "Android", "Material You"],
		icon: "material-symbols:apps-rounded",
	},

	// 生活与探索
	{
		key: "colleges-chat",
		title: "大学生活质量指北",
		url: "https://colleges.chat/",
		description:
			"汇总各高校招生简章不会写但真实影响大学生活质量的信息，支持查询、投稿与讨论。",
		category: "life",
		tags: ["大学", "择校", "信息"],
		icon: "material-symbols:school-outline-rounded",
	},
	{
		key: "geocaching",
		title: "Geocaching 地理寻宝",
		url: "https://www.geocaching.com/",
		description: "全球地理寻宝游戏：按坐标寻找隐藏容器、签到并记录发现。",
		category: "life",
		tags: ["户外", "寻宝", "探索"],
		icon: "material-symbols:explore-outline-rounded",
	},
	{
		key: "anitabi",
		title: "AniTabi 动画巡礼地图",
		url: "https://anitabi.cn/map",
		description:
			"动画 / 游戏取景圣地地图，收录大量作品地标和对比截图，支持按城市 / 作品搜索与离线缓存。",
		category: "life",
		tags: ["动画", "圣地巡礼", "地图"],
		icon: "material-symbols:map-outline-rounded",
	},
	{
		key: "socpk",
		title: "SOCPK（极客湾芯片排行）",
		url: "https://socpk.com/",
		description:
			"极客湾出品的移动芯片性能数据库：综合性能、CPU/GPU 性能与能效曲线、手机续航 / 充电曲线等。",
		category: "life",
		tags: ["芯片", "性能", "极客湾"],
		icon: "material-symbols:memory-rounded",
	},

	// 安卓工具
	{
		key: "shevery",
		title: "Shevery",
		url: "https://github.com/HmnDev-Tech/shevery",
		description:
			"Shizuku 的现代化分支：Jetpack Compose + Material 3 Expressive 管理器 UI、ADB 模块、Device Owner、终端与生物识别保护等。",
		category: "android",
		tags: ["Shizuku", "Android", "ADB"],
		icon: "material-symbols:settings-applications-outline-rounded",
	},
	{
		key: "installerx-revived",
		title: "InstallerX Revived",
		url: "https://github.com/wxxsfxyzm/InstallerX-Revived",
		description:
			"现代 Android 软件包安装器（原 InstallerX 社区续作），支持 APK/APKS/APKM/XAPK/ZIP 与 Shizuku/Root/Dhizuku 授权。",
		category: "android",
		tags: ["Android", "安装器", "M3E"],
		icon: "material-symbols:install-mobile-rounded",
	},
	{
		key: "gkd",
		title: "GKD",
		url: "https://github.com/gkd-kit/gkd",
		description:
			"基于无障碍、高级选择器、订阅规则与快照审查的自定义屏幕点击 Android 应用，常用于跳过开屏广告与重复确认流程。",
		category: "android",
		tags: ["Android", "跳广告", "无障碍"],
		icon: "material-symbols:ads-click-rounded",
	},
	{
		key: "komi-store",
		title: "Komi Store",
		url: "https://github.com/komi-store/komi-store",
		description:
			"前身 GitHub Store，开源跨平台应用商店，聚合 GitHub / Codeberg / Forgejo / Gitea 的 Release，一键浏览、下载与更新。",
		category: "android",
		tags: ["Android", "应用商店", "开源"],
		icon: "material-symbols:storefront-outline-rounded",
	},
	{
		key: "ytdlnis",
		title: "YTDLnis",
		url: "https://github.com/deniscerri/ytdlnis",
		description: "基于 yt-dlp 的 Android 音视频下载器，功能完整。",
		category: "android",
		tags: ["Android", "下载", "yt-dlp"],
		icon: "material-symbols:download-rounded",
	},
	{
		key: "rootless-jamesdsp",
		title: "RootlessJamesDSP",
		url: "https://github.com/timschneeb/RootlessJamesDSP",
		description: "免 Root Android 设备的全局 JamesDSP 音频处理 / DSP 引擎。",
		category: "android",
		tags: ["Android", "音频", "DSP"],
		icon: "material-symbols:graphic-eq-rounded",
	},
	{
		key: "serverbox",
		title: "ServerBox",
		url: "https://github.com/lollipopkit/ServerBox",
		description:
			"Flutter + Rust 跨平台服务器监控与管理应用（SSH/Mosh、SFTP、Docker/Podman、Proxmox VE、BMC、AI Agent 等）。",
		category: "android",
		tags: ["服务器", "监控", "SSH"],
		icon: "material-symbols:dns-outline-rounded",
	},
	{
		key: "idroid",
		title: "iDroid",
		url: "https://github.com/tiann/iDroid",
		description:
			"在普通 Android 应用内原生运行未修改的 iOS（无需刷机 / Root / CPU 模拟）。",
		category: "android",
		tags: ["Android", "iOS", "实验性"],
		icon: "material-symbols:devices-rounded",
	},
	{
		key: "localsend",
		title: "LocalSend",
		url: "https://github.com/localsend/localsend",
		description: "开源跨平台 AirDrop 替代品，局域网内快速分享文件与文本。",
		category: "android",
		tags: ["Android", "传输", "跨平台"],
		icon: "material-symbols:send-to-mobile-rounded",
	},
];
