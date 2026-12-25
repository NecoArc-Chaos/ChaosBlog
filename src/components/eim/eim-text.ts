/**
 * EIM-1 文本规范化：还原 Markdown/MDX 管线误插入的反斜杠转义，
 * 并把「子代理“Hume”」这类发送者收敛为核心代号，避免与角色徽章重复。
 */

export function normalizeEimText(value: string): string {
	return value
		.replace(/\\:/g, ":")
		.replace(/\\-/g, "-")
		.replace(/\\\./g, ".")
		.replace(/\\\[/g, "[")
		.replace(/\\\]/g, "]");
}

export function inferEimRole(rawSpeaker: string): string {
	const value = normalizeEimText(rawSpeaker).trim();
	if (!value) return "";
	if (value.includes("员工")) return "员工";
	if (value.includes("主导智能体")) return "主导";
	if (value.includes("子代理")) return "子代理";
	if (value.startsWith("智能体")) return "智能体";
	if (value === "用户") return "用户";
	if (value.includes("AGENTS.md")) return "系统";
	if (value.includes("记忆")) return "记忆";
	if (value.includes("歌词") || value.includes("誓言")) return "作品";
	if (value.includes("码本作者") || value.includes("诗歌作者")) return "智能体";
	return "";
}

export function normalizeEimSpeaker(
	rawSpeaker: string,
	role?: string,
	variant: "agent" | "user" | "summary" = "agent",
): string {
	const value = normalizeEimText(rawSpeaker).trim();
	if (variant === "summary") {
		return value === "员工消息摘要" ? "员工消息" : value;
	}

	const effectiveRole = normalizeEimText(role ?? "").trim();
	if (!effectiveRole) return value;

	if (effectiveRole === "主导" && value === "主导智能体") return "Lead";
	if (effectiveRole === "员工" && value === "OpenAI 员工") return "OpenAI";
	if (effectiveRole === "用户" && value === "用户") return "User";

	if (effectiveRole === "子代理") {
		if (value === "子代理") return "Subagent";
		if (value === "另一个子代理") return "另一个";
		const quoted = value.match(/^子代理\s*[“"]([^”"]+)[”"](.*)$/);
		if (quoted) {
			const alias = quoted[2].replace(/[“”"]/g, "").trim();
			return `${quoted[1]}${alias}`;
		}
		if (value.startsWith("子代理")) {
			return value
				.replace(/^子代理\s*/, "")
				.replace(/^[“"]|[”"]$/g, "")
				.trim();
		}
	}

	if (effectiveRole === "智能体") {
		if (value === "智能体") return "Agent";
		const parenthetical = value.match(/^智能体\s*[（(](.+?)[）)]$/);
		if (parenthetical) return parenthetical[1];
		if (value.startsWith("智能体")) return value.slice(3).trim();
	}

	return value;
}

export function normalizeEimRecipient(raw?: string): string | undefined {
	if (!raw) return raw;
	let value = normalizeEimText(raw).trim();
	if (!value.startsWith("→")) return value;

	value = value.slice(1).trim();
	value = value
		.replace(/[“"]子代理\s+([^”"]+)[”"]/g, "$1")
		.replace(/子代理\s*[“"]([^”"]+)[”"]/g, "$1")
		.replace(/子代理\s+([^\s，,]+)/g, "$1")
		.replace(/与主导智能体/g, "与 Lead")
		.replace(/主导智能体/g, "Lead")
		.replace(/OpenAI 员工/g, "OpenAI")
		.trim();

	return value ? `→${value}` : "→";
}
