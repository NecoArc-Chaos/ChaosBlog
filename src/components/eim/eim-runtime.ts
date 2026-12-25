/**
 * EIM-1 文章交互运行时。
 *
 * 负责两件事：
 * 1. 时间线阶段切换（按钮、分段进度条、键盘左右键）；
 * 2. 把正文与卡片里的方括号附注包成低对比度 `.eim-bracket`。
 *
 * 所有绑定都带幂等标记，并在 Swup 替换内容后重新初始化。
 */

const RUNTIME_BOUND_KEY = "eimRuntimeBound";
const TIMELINE_BOUND_KEY = "eimBound";
const BRACKET_BOUND_ATTR = "data-eim-brackets-bound";
const BRACKET_SELECTOR = /\[([^[\]\n]{1,80})\]/g;
const SKIP_BRACKET_SELECTOR =
	"a, code, pre, script, style, textarea, kbd, samp, button, .katex, .eim-bracket, [data-eim-no-brackets]";

function setActiveStep(timeline: HTMLElement, index: number) {
	const steps = Array.from(
		timeline.querySelectorAll<HTMLElement>("[data-eim-step]"),
	);
	const segments = Array.from(
		timeline.querySelectorAll<HTMLButtonElement>("[data-eim-goto]"),
	);
	const prev = timeline.querySelector<HTMLButtonElement>("[data-eim-prev]");
	const next = timeline.querySelector<HTMLButtonElement>("[data-eim-next]");
	const counter = timeline.querySelector<HTMLElement>("[data-eim-counter]");
	const variant = timeline.dataset.eimVariant ?? "stages";

	if (steps.length === 0) return;
	const current = Math.max(0, Math.min(steps.length - 1, index));

	steps.forEach((step, stepIndex) => {
		if (stepIndex === current) step.dataset.active = "true";
		else delete step.dataset.active;
	});
	segments.forEach((segment, segmentIndex) => {
		if (segmentIndex === current) segment.setAttribute("aria-current", "step");
		else segment.removeAttribute("aria-current");
		segment.dataset.state =
			segmentIndex < current
				? "done"
				: segmentIndex === current
					? "active"
					: "todo";
	});
	if (prev) prev.disabled = current === 0;
	if (next) next.disabled = current === steps.length - 1;
	if (counter) {
		counter.textContent =
			variant === "conversation"
				? `第 ${current + 1} / ${steps.length} 条`
				: `第 ${current + 1} / ${steps.length} 阶段`;
	}
	timeline.dataset.eimCurrent = String(current);
	return current;
}

function bindTimeline(timeline: HTMLElement) {
	if (timeline.dataset[TIMELINE_BOUND_KEY] === "1") return;
	timeline.dataset[TIMELINE_BOUND_KEY] = "1";

	const steps = timeline.querySelectorAll<HTMLElement>("[data-eim-step]");
	const variant = timeline.dataset.eimVariant ?? "stages";
	const requested = Number.parseInt(timeline.dataset.eimDefault ?? "0", 10);
	let current = Number.isFinite(requested) ? requested : 0;

	const go = (index: number, scroll = false) => {
		const next = setActiveStep(timeline, index);
		if (next === undefined) return;
		current = next;
		if (scroll && variant === "conversation") {
			const active = timeline.querySelector<HTMLElement>(
				'[data-eim-step][data-active="true"]',
			);
			active?.scrollIntoView({ block: "nearest", behavior: "smooth" });
		}
	};

	timeline
		.querySelectorAll<HTMLButtonElement>("[data-eim-goto]")
		.forEach((segment) => {
			segment.addEventListener("click", () => {
				go(Number.parseInt(segment.dataset.eimGoto ?? "0", 10) || 0, true);
			});
		});

	timeline
		.querySelector<HTMLButtonElement>("[data-eim-prev]")
		?.addEventListener("click", () => go(current - 1, true));
	timeline
		.querySelector<HTMLButtonElement>("[data-eim-next]")
		?.addEventListener("click", () => go(current + 1, true));

	timeline.addEventListener("keydown", (event) => {
		if (event.defaultPrevented) return;
		const target = event.target as HTMLElement | null;
		if (target?.closest("input, textarea, select, [contenteditable='true']")) {
			return;
		}
		if (event.key === "ArrowLeft") {
			event.preventDefault();
			go(current - 1, true);
		} else if (event.key === "ArrowRight") {
			event.preventDefault();
			go(current + 1, true);
		}
	});

	timeline.dataset.eimEnhanced = "1";
	go(current);
	if (steps.length === 0) timeline.dataset.eimEnhanced = "0";
}

function bindTimelines(root: ParentNode = document) {
	for (const timeline of root.querySelectorAll<HTMLElement>(
		"[data-eim-timeline]",
	)) {
		bindTimeline(timeline);
	}
}

function wrapBracketsInText(node: Text) {
	const value = node.nodeValue;
	if (!value?.includes("[")) return;
	const parent = node.parentElement;
	if (!parent || parent.closest(SKIP_BRACKET_SELECTOR)) return;

	BRACKET_SELECTOR.lastIndex = 0;
	let match = BRACKET_SELECTOR.exec(value);
	if (!match) return;

	const fragment = document.createDocumentFragment();
	let lastIndex = 0;
	while (match) {
		if (match.index > lastIndex) {
			fragment.appendChild(
				document.createTextNode(value.slice(lastIndex, match.index)),
			);
		}
		const span = document.createElement("span");
		span.className = "eim-bracket";
		span.textContent = match[0];
		fragment.appendChild(span);
		lastIndex = match.index + match[0].length;
		match = BRACKET_SELECTOR.exec(value);
	}
	if (lastIndex < value.length) {
		fragment.appendChild(document.createTextNode(value.slice(lastIndex)));
	}
	node.parentNode?.replaceChild(fragment, node);
}

function bindBracketsInContainer(container: Element) {
	if (container.getAttribute(BRACKET_BOUND_ATTR) === "1") return;
	container.setAttribute(BRACKET_BOUND_ATTR, "1");

	const nodes: Text[] = [];
	const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
	let node = walker.nextNode();
	while (node) {
		if (node.nodeType === Node.TEXT_NODE) nodes.push(node as Text);
		node = walker.nextNode();
	}
	nodes.forEach(wrapBracketsInText);
}

function bindBrackets(root: ParentNode = document) {
	const containers: Element[] = [];
	if (root instanceof Element && root.matches(".markdown-content")) {
		containers.push(root);
	}
	for (const container of root.querySelectorAll(".markdown-content")) {
		containers.push(container);
	}
	for (const container of containers) {
		bindBracketsInContainer(container);
	}
}

function initEim(root: ParentNode = document) {
	bindTimelines(root);
	bindBrackets(root);
}

/**
 * 在文章页调用：完成首次绑定，并只安装一次 Swup 生命周期监听。
 */
export function bindEimRuntime(): void {
	if (typeof document === "undefined") return;

	initEim();

	if (document.documentElement.dataset[RUNTIME_BOUND_KEY] === "1") return;
	document.documentElement.dataset[RUNTIME_BOUND_KEY] = "1";

	const reinit = () => {
		queueMicrotask(() => {
			const container = document.getElementById("swup-container") ?? document;
			initEim(container);
		});
	};

	document.addEventListener("swup:content:replace", reinit);
	document.addEventListener("swup:page:view", reinit);
}
