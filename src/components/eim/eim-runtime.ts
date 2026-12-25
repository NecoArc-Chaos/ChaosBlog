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

function formatAudioTime(value: number): string {
	if (!Number.isFinite(value) || value < 0) return "0:00";
	const total = Math.floor(value);
	const minutes = Math.floor(total / 60);
	const seconds = total % 60;
	if (minutes >= 60) {
		const hours = Math.floor(minutes / 60);
		return `${hours}:${String(minutes % 60).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
	}
	return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

function bindAudioPlayer(player: HTMLElement) {
	if (player.dataset[TIMELINE_BOUND_KEY] === "1") return;
	player.dataset[TIMELINE_BOUND_KEY] = "1";

	const audio = player.querySelector<HTMLAudioElement>(
		"[data-eim-audio-engine]",
	);
	const playButton = player.querySelector<HTMLButtonElement>(
		"[data-eim-audio-play]",
	);
	const muteButton = player.querySelector<HTMLButtonElement>(
		"[data-eim-audio-mute]",
	);
	const seek = player.querySelector<HTMLInputElement>("[data-eim-audio-seek]");
	const currentTime = player.querySelector<HTMLElement>(
		"[data-eim-audio-current]",
	);
	const durationTime = player.querySelector<HTMLElement>(
		"[data-eim-audio-duration]",
	);
	if (!audio) return;

	const title = player.dataset.eimAudioTitle ?? "";
	const titleSuffix = title ? ` ${title}` : "";

	const updateProgress = () => {
		const duration = Number.isFinite(audio.duration) ? audio.duration : 0;
		const percent =
			duration > 0 ? Math.min(100, (audio.currentTime / duration) * 100) : 0;
		if (seek) {
			seek.value = String(percent);
			seek.style.setProperty("--eim-audio-progress", `${percent}%`);
			seek.setAttribute(
				"aria-valuetext",
				`${formatAudioTime(audio.currentTime)} / ${formatAudioTime(duration)}`,
			);
		}
		if (currentTime) {
			currentTime.textContent = formatAudioTime(audio.currentTime);
		}
		if (durationTime) {
			durationTime.textContent =
				duration > 0 ? formatAudioTime(duration) : "--:--";
		}
	};

	const updatePlaying = () => {
		const playing = !audio.paused && !audio.ended;
		player.dataset.playing = String(playing);
		playButton?.setAttribute(
			"aria-label",
			`${playing ? "暂停" : "播放"}${titleSuffix}`,
		);
	};

	const updateMuted = () => {
		player.dataset.muted = String(audio.muted);
		muteButton?.setAttribute("aria-pressed", String(audio.muted));
		muteButton?.setAttribute("aria-label", audio.muted ? "取消静音" : "静音");
	};

	playButton?.addEventListener("click", () => {
		if (audio.paused || audio.ended) {
			void audio.play().catch(() => {});
		} else {
			audio.pause();
		}
	});

	muteButton?.addEventListener("click", () => {
		audio.muted = !audio.muted;
		updateMuted();
	});

	seek?.addEventListener("input", () => {
		const duration = audio.duration;
		if (Number.isFinite(duration) && duration > 0) {
			audio.currentTime = (Number(seek.value) / 100) * duration;
			updateProgress();
		}
	});

	audio.addEventListener("loadedmetadata", updateProgress);
	audio.addEventListener("durationchange", updateProgress);
	audio.addEventListener("timeupdate", updateProgress);
	audio.addEventListener("play", updatePlaying);
	audio.addEventListener("pause", updatePlaying);
	audio.addEventListener("ended", () => {
		updatePlaying();
		updateProgress();
	});
	audio.addEventListener("volumechange", updateMuted);

	updateProgress();
	updatePlaying();
	updateMuted();
}

function bindAudioPlayers(root: ParentNode = document) {
	for (const player of root.querySelectorAll<HTMLElement>("[data-eim-audio]")) {
		bindAudioPlayer(player);
	}
}

function initEim(root: ParentNode = document) {
	bindTimelines(root);
	bindBrackets(root);
	bindAudioPlayers(root);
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
