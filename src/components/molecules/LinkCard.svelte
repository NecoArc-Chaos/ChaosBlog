<script lang="ts">
import Avatar from "@components/atoms/display/Avatar.svelte";
import Icon from "@components/atoms/display/Icon.svelte";
import type { LinkItem } from "@/types/linksConfig";

let { link }: { link: LinkItem } = $props();

const host = $derived.by(() => {
	try {
		return new URL(link.url).hostname.replace(/^www\./, "");
	} catch {
		return link.url;
	}
});

const icon = $derived(link.icon ?? "material-symbols:public-rounded");
const tags = $derived(link.tags ?? []);
</script>

<a
	class="link-card m3-state-layer"
	href={link.url}
	target="_blank"
	rel="noopener noreferrer"
>
	<div class="link-card__body">
		<div class="link-card__header">
			{#if link.image}
				<Avatar
					src={link.image}
					alt=""
					size={40}
					shape="rounded"
					loadingFeedback
					fallback={link.title.trim()[0]}
				/>
			{:else}
				<span class="link-card__icon" aria-hidden="true">
					<Icon {icon} />
				</span>
			{/if}

			<div class="link-card__info">
				<span class="link-card__title">
					<span class="link-card__title-text">{link.title}</span>
				</span>

				<div class="link-card__host">
					<span>{host}</span>
				</div>
			</div>

			<span class="link-card__arrow" aria-hidden="true">
				<Icon icon="material-symbols:chevron-right-rounded" />
			</span>
		</div>

		{#if link.description}
			<p class="link-card__desc">{link.description}</p>
		{/if}

		{#if tags.length > 0}
			<div class="link-card__tags">
				{#each tags as tag (tag)}
					<span class="link-card__tag">#{tag}</span>
				{/each}
			</div>
		{/if}
	</div>
</a>

<style lang="stylus">
.link-card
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

	&__icon
		display: flex
		align-items: center
		justify-content: center
		width: 2.5rem
		height: 2.5rem
		flex-shrink: 0
		box-sizing: border-box
		border-radius: var(--shape-corner-m)
		background: linear-gradient(135deg,
			unquote("color-mix(in oklab, var(--primary) 14%, var(--surface-container-high))"),
			var(--surface-container-highest))
		border: 1px solid var(--outline-variant)
		color: var(--primary)
		> :global(svg)
			width: 1.375rem
			height: 1.375rem

	&__info
		min-width: 0
		flex: 1

	&__title
		display: flex
		align-items: center
		margin: 0
		color: var(--on-surface)
		font: var(--m3e-type-title-small)
		font-weight: 600
		line-height: 1.3
		text-decoration: none
		transition: color var(--m3e-duration-short) var(--m3e-easing-standard)
		.link-card:hover &
			color: var(--primary)

	&__title-text
		min-width: 0
		overflow: hidden
		text-overflow: ellipsis
		white-space: nowrap

	&__host
		margin-top: 0.125rem
		color: var(--on-surface-variant)
		font: var(--m3e-type-body-small)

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

		.link-card:hover &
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

	&__tags
		display: flex
		flex-wrap: wrap
		gap: var(--m3e-space-1)

	&__tag
		color: var(--on-surface-variant)
		font: var(--m3e-type-label-small)
</style>
