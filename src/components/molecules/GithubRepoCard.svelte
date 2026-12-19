<script lang="ts">
import Avatar from "@components/atoms/display/Avatar.svelte";
import Icon from "@components/atoms/display/Icon.svelte";
import I18nKey from "@i18n/i18nKey";
import { i18n } from "@i18n/translation";
import type { GithubStarRepo } from "@/types/githubStars";

let { repo }: { repo: GithubStarRepo } = $props();

const languageColors: Record<string, string> = {
	TypeScript: "#3178c6",
	JavaScript: "#f1e05a",
	Python: "#3572a5",
	Kotlin: "#a97bff",
	Dart: "#00b4ab",
	"C++": "#f34b7d",
	C: "#555555",
	Rust: "#dea584",
	Go: "#00add8",
	Java: "#b07219",
	HTML: "#e34c26",
	CSS: "#563d7c",
	Shell: "#89e051",
	Swift: "#f05138",
	"C#": "#178600",
	Vue: "#41b883",
	Svelte: "#ff3e00",
	Ruby: "#701516",
	PHP: "#4F5D95",
	Lua: "#000080",
	Zig: "#ec915c",
	Nix: "#7e7eff",
};

const owner = $derived(repo.fullName.split("/")[0] ?? repo.owner);
const name = $derived(
	repo.fullName.split("/").slice(1).join("/") || repo.fullName,
);
const topics = $derived((repo.topics ?? []).slice(0, 3));
const langColor = $derived(
	repo.language
		? (languageColors[repo.language] ?? "var(--primary)")
		: "var(--outline)",
);
const compact = (value: number) =>
	new Intl.NumberFormat("en-US", {
		notation: "compact",
		maximumFractionDigits: 1,
	}).format(value);
</script>

<a
	class="repo-card m3-state-layer"
	href={repo.url}
	target="_blank"
	rel="noopener noreferrer"
	style={`--repo-language-color: ${langColor};`}
>
	<div class="repo-card__body">
		<div class="repo-card__header">
			<Avatar
				src={repo.avatarUrl}
				alt=""
				size={40}
				shape="rounded"
				loadingFeedback
				fallback={owner.trim()[0]}
			/>

			<div class="repo-card__info">
				<span class="repo-card__title">
					<span class="repo-card__owner">{owner}/</span>
					<span class="repo-card__name">{name}</span>
				</span>

				<div class="repo-card__meta">
					{#if repo.language}
						<span class="repo-card__meta-item">
							<span class="repo-card__lang-dot" aria-hidden="true"></span>
							{repo.language}
						</span>
					{/if}
					<span class="repo-card__meta-item" title={String(repo.stars)}>
						<Icon icon="material-symbols:star-rounded" />
						{compact(repo.stars)}
					</span>
					<span class="repo-card__meta-item" title={String(repo.forks)}>
						<Icon icon="material-symbols:fork-right-rounded" />
						{compact(repo.forks)}
					</span>
					{#if repo.archived}
						<span class="repo-card__badge">{i18n(I18nKey.githubStarsArchived)}</span>
					{/if}
					{#if repo.fork}
						<span class="repo-card__badge">{i18n(I18nKey.githubStarsFork)}</span>
					{/if}
				</div>
			</div>

			<span class="repo-card__arrow" aria-hidden="true">
				<Icon icon="material-symbols:chevron-right-rounded" />
			</span>
		</div>

		{#if repo.description}
			<p class="repo-card__desc">{repo.description}</p>
		{/if}

		{#if topics.length > 0}
			<div class="repo-card__topics">
				{#each topics as topic (topic)}
					<span class="repo-card__topic">{topic}</span>
				{/each}
			</div>
		{/if}
	</div>
</a>

<style lang="stylus">
.repo-card
	position: relative
	display: flex
	flex-direction: column
	box-sizing: border-box
	width: 100%
	overflow: hidden
	border-radius: var(--shape-corner-l)
	background: var(--nested-card-bg, var(--card-bg))
	color: var(--on-surface)
	box-shadow: var(--m3e-elevation-1)
	text-decoration: none
	transition:
		box-shadow var(--m3e-duration-medium) var(--m3e-easing-emphasized-decelerate),
		transform var(--m3e-duration-medium) var(--m3e-easing-emphasized-decelerate),
		background-color var(--m3e-duration-medium) var(--m3e-easing-standard)
	&:hover
		box-shadow: var(--m3e-elevation-2)
		transform: translateY(-2px)
		background: unquote("color-mix(in oklab, var(--on-surface) 3%, var(--card-bg))")

	&__body
		flex: 1
		min-width: 0
		padding: var(--m3e-space-4) var(--m3e-space-5)

	&__header
		display: flex
		align-items: center
		gap: var(--m3e-space-3)
		margin-bottom: var(--m3e-space-3)

	&__info
		min-width: 0
		flex: 1

	&__title
		display: flex
		align-items: baseline
		min-width: 0
		color: var(--on-surface)
		font: var(--m3e-type-title-small)
		font-weight: 600
		line-height: 1.3
		transition: color var(--m3e-duration-short) var(--m3e-easing-standard)
		.repo-card:hover &
			color: var(--primary)

	&__owner
		flex-shrink: 0
		color: var(--on-surface-variant)
		font-weight: 500

	&__name
		min-width: 0
		overflow: hidden
		text-overflow: ellipsis
		white-space: nowrap

	&__meta
		display: flex
		flex-wrap: wrap
		align-items: center
		gap: 0.5rem 0.75rem
		margin-top: 0.25rem
		color: var(--on-surface-variant)
		font: var(--m3e-type-label-small)

	&__meta-item
		display: inline-flex
		align-items: center
		gap: 0.25rem
		> :global(svg)
			width: 0.875rem
			height: 0.875rem

	&__lang-dot
		display: inline-block
		width: 0.5rem
		height: 0.5rem
		border-radius: 50%
		background: var(--repo-language-color)

	&__badge
		padding: 0.0625rem 0.375rem
		border-radius: var(--shape-corner-full)
		background: var(--surface-container-high)
		color: var(--on-surface-variant)
		font: var(--m3e-type-label-small)
		font-weight: 600

	&__arrow
		display: inline-flex
		align-items: center
		flex-shrink: 0
		color: var(--on-surface-variant)
		transition:
			color var(--m3e-duration-short) var(--m3e-easing-standard),
			transform var(--m3e-duration-medium) var(--m3e-easing-emphasized-decelerate)
		> :global(svg)
			width: 1.25rem
			height: 1.25rem

		.repo-card:hover &
			color: var(--primary)
			transform: translateX(0.25rem)

	&__desc
		margin: 0 0 var(--m3e-space-2)
		color: var(--on-surface-variant)
		font: var(--m3e-type-body-small)
		line-height: 1.5
		display: -webkit-box
		-webkit-line-clamp: 2
		-webkit-box-orient: vertical
		overflow: hidden

	&__topics
		display: flex
		flex-wrap: wrap
		gap: var(--m3e-space-1)

	&__topic
		padding: 0.0625rem 0.4375rem
		border-radius: var(--shape-corner-m)
		background: var(--surface-container-high)
		color: var(--on-surface-variant)
		font: var(--m3e-type-label-small)
</style>
