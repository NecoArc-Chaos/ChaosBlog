/**
 * 服务器端渲染 EIM-1 对话正文的小工具。
 *
 * 时间线数据里的消息以纯文本 + 少量 Markdown 行内语法保存，这里把它们
 * 转成安全的 HTML，并顺手把方括号附注/省略号包成低对比度 `.eim-bracket`。
 */

import { normalizeEimText } from "./eim-text";

const INLINE_CODE_PLACEHOLDER = /__EIM_CODE_PLACEHOLDER_(\d+)__/g;
const BRACKET_PATTERN = /\[([^[\]\n]{1,80})\]/g;

export function escapeHtml(value: string): string {
	return value
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;")
		.replace(/'/g, "&#39;");
}

function wrapBrackets(text: string): string {
	return text.replace(
		BRACKET_PATTERN,
		(_match, inner: string) => `<span class="eim-bracket">[${inner}]</span>`,
	);
}

function renderInline(raw: string): string {
	let html = escapeHtml(normalizeEimText(raw));
	const codeSpans: string[] = [];

	html = html.replace(/`([^`\n]+)`/g, (_match, code: string) => {
		codeSpans.push(`<code>${code}</code>`);
		return `__EIM_CODE_PLACEHOLDER_${codeSpans.length - 1}__`;
	});

	html = html.replace(
		/\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g,
		(_match, label: string, url: string) =>
			`<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`,
	);

	html = html.replace(/\*\*([^\n]+?)\*\*/g, "<strong>$1</strong>");
	html = html.replace(/(^|[^*])\*([^*\n]+?)\*(?!\*)/g, "$1<em>$2</em>");

	// 只在标签之外处理方括号，避免破坏链接属性或已生成的节点。
	html = html.replace(
		/(<[^>]+>)|([^<]+)/g,
		(_match, tag: string | undefined, text: string | undefined) =>
			tag ?? wrapBrackets(text ?? ""),
	);

	return html.replace(
		INLINE_CODE_PLACEHOLDER,
		(_match, index: string) => codeSpans[Number(index)] ?? "",
	);
}

function isUnorderedList(lines: string[]): boolean {
	return lines.length > 0 && lines.every((line) => /^[-*]\s+/.test(line));
}

function isOrderedList(lines: string[]): boolean {
	return lines.length > 0 && lines.every((line) => /^\d+[.)]\s+/.test(line));
}

export function renderEimBlock(body: string): string {
	const blocks = body.trim().split(/\n{2,}/);
	return blocks
		.map((block) => {
			const lines = block.split("\n").map((line) => line.trimEnd());
			if (isUnorderedList(lines)) {
				return `<ul>${lines
					.map(
						(line) => `<li>${renderInline(line.replace(/^[-*]\s+/, ""))}</li>`,
					)
					.join("")}</ul>`;
			}
			if (isOrderedList(lines)) {
				return `<ol>${lines
					.map(
						(line) =>
							`<li>${renderInline(line.replace(/^\d+[.)]\s+/, ""))}</li>`,
					)
					.join("")}</ol>`;
			}
			return `<p>${lines.map((line) => renderInline(line)).join("<br />")}</p>`;
		})
		.join("");
}
