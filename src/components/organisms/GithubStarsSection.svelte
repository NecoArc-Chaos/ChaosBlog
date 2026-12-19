<script lang="ts">
/** GitHub Stars 分区：搜索 + 语言筛选 + 排序 + 分页。 */
import Chips from "@components/atoms/action/Chips.svelte";
import Card from "@components/atoms/display/Card.svelte";
import Icon from "@components/atoms/display/Icon.svelte";
import SegmentedButton from "@components/atoms/selection/SegmentedButton.svelte";
import CollectionSearchField from "@components/molecules/CollectionSearchField.svelte";
import GithubRepoCard from "@components/molecules/GithubRepoCard.svelte";
import ListPagination from "@components/molecules/ListPagination.svelte";
import PageHeader from "@components/molecules/PageHeader.svelte";
import I18nKey from "@i18n/i18nKey";
import { i18n } from "@i18n/translation";
import { reveal } from "@utils/motion";
import { normalizePage, normalizePageSize } from "@utils/pagination";
import { onMount } from "svelte";
import type { GithubStarRepo } from "@/types/githubStars";

let {
	repos = [] as GithubStarRepo[],
	title = i18n(I18nKey.githubStars),
	subtitle = i18n(I18nKey.githubStarsBanner),
	syncedAt = "",
	pageSize = 24,
}: {
	repos?: GithubStarRepo[];
	title?: string;
	subtitle?: string;
	syncedAt?: string;
	pageSize?: number;
} = $props();

let query = $state("");
let selectedLanguage = $state("");
let sort = $state("recent");
let page = $state(1);
let mounted = $state(false);

const sortOptions = [
	{ value: "recent", label: i18n(I18nKey.githubStarsSortRecent) },
	{ value: "stars", label: i18n(I18nKey.githubStarsSortStars) },
];

const languageItems = $derived.by(() => {
	const counts = new Map<string, number>();
	for (const repo of repos) {
		if (!repo.language) continue;
		counts.set(repo.language, (counts.get(repo.language) ?? 0) + 1);
	}
	const sorted = [...counts.entries()].sort(
		(a, b) => b[1] - a[1] || a[0].localeCompare(b[0]),
	);
	const top = sorted.slice(0, 12);
	if (
		selectedLanguage &&
		!top.some(([language]) => language === selectedLanguage)
	) {
		const found = sorted.find(([language]) => language === selectedLanguage);
		if (found) top.push(found);
	}
	return top.map(([language, count]) => ({
		value: language,
		label: `${language} (${count})`,
	}));
});

const filtered = $derived.by(() => {
	const normalizedQuery = query.trim().toLowerCase();
	return repos.filter((repo) => {
		if (selectedLanguage && repo.language !== selectedLanguage) return false;
		if (!normalizedQuery) return true;
		return [
			repo.fullName,
			repo.description,
			repo.language ?? "",
			...repo.topics,
		].some((value) => value.toLowerCase().includes(normalizedQuery));
	});
});

const sorted = $derived.by(() => {
	const items = [...filtered];
	if (sort === "stars") {
		return items.sort((a, b) => b.stars - a.stars || b.forks - a.forks);
	}
	return items.sort(
		(a, b) => (Date.parse(b.starredAt) || 0) - (Date.parse(a.starredAt) || 0),
	);
});

const size = $derived(normalizePageSize(pageSize));
const totalPages = $derived(Math.ceil(sorted.length / size));
const currentPage = $derived(normalizePage(page, totalPages));
const visibleItems = $derived(
	sorted.slice((currentPage - 1) * size, currentPage * size),
);
const visibleCount = $derived(sorted.length);
const syncedLabel = $derived(
	syncedAt
		? i18n(I18nKey.githubStarsUpdated).replace("{date}", syncedAt.slice(0, 10))
		: "",
);

function countLabel(count: number) {
	return `${count} ${i18n(count === 1 ? I18nKey.githubStarsCount : I18nKey.githubStarsCounts)}`;
}

function setQuery(value: string) {
	query = value;
	page = 1;
}
function setLanguage(value: string) {
	selectedLanguage = value;
	page = 1;
}
function changePage(value: number) {
	page = normalizePage(value, totalPages);
}

onMount(() => {
	mounted = true;
});
</script>

<Card color="var(--card-bg)" radius="l" class="stars-section px-8 py-6">
	<PageHeader
		icon="material-symbols:star-outline-rounded"
		{title}
		{subtitle}
		level={2}
	/>
	{#if syncedLabel}
		<p class="stars-section__synced">{syncedLabel}</p>
	{/if}

	{#if repos.length > 0}
		<div class="stars-section__tools">
			<div class="stars-section__search">
				<CollectionSearchField
					bind:value={() => query, setQuery}
					placeholder={i18n(I18nKey.search)}
					label={i18n(I18nKey.search)}
					onclear={() => setQuery("")}
				/>
			</div>

			<div class="stars-section__filters">
				{#if languageItems.length > 0}
					<div class="stars-section__chips">
						<Chips
							items={languageItems}
							variant="filter"
							bind:value={() => selectedLanguage, setLanguage}
						/>
					</div>
				{/if}
				<div class="stars-section__sort">
					<SegmentedButton options={sortOptions} bind:value={sort} label={title} />
				</div>
			</div>
			<p class="stars-section__count">{countLabel(visibleCount)}</p>
		</div>
	{/if}

	{#if visibleItems.length > 0}
		{#key JSON.stringify([query, selectedLanguage, sort, currentPage])}
			<div class="stars-section__list" use:reveal>
				{#each visibleItems as repo (repo.fullName)}
					<GithubRepoCard {repo} />
				{/each}
			</div>
		{/key}
		{#if !mounted && sorted.length > size}
			<noscript>
				<div class="stars-section__list">
					{#each sorted.slice(size) as repo (repo.fullName)}
						<GithubRepoCard {repo} />
					{/each}
				</div>
			</noscript>
		{/if}
	{:else}
		<div class="stars-section__empty">
			<Icon icon="material-symbols:search-off-outline-rounded" aria-hidden="true" />
			<span>{i18n(I18nKey.githubStarsNoResults)}</span>
		</div>
	{/if}
	{#if totalPages > 1}
		<div class="stars-section__pagination">
			<ListPagination {currentPage} {totalPages} onpagechange={changePage} />
		</div>
	{/if}
</Card>

<style lang="stylus">
@import "../../styles/breakpoints.styl"

.stars-section
	display: block

	&__synced
		margin: -0.75rem 0 1.25rem
		color: var(--on-surface-variant)
		font: var(--m3e-type-body-small)

	&__tools
		display: flex
		flex-direction: column
		gap: 0.875rem
		padding-bottom: 1.5rem
		border-bottom: 1px solid var(--outline-variant)

	&__search
		width: 100%
		max-width: 32rem

		:global(.m3-text-field)
			width: 100%

	&__filters
		display: flex
		flex-direction: column
		gap: 0.75rem
		align-items: flex-start

		@media (min-width: bp-md)
			flex-direction: row
			align-items: center
			justify-content: space-between

	&__chips
		min-width: 0
		flex: 1

	&__sort
		flex-shrink: 0

		:global(.m3-segmented)
			width: auto

	&__count
		margin: 0
		color: var(--on-surface-variant)
		font: var(--m3e-type-body-small)

	&__pagination
		margin-top: var(--m3e-space-6)
		min-height: 3rem

	&__list
		display: grid
		grid-template-columns: 1fr
		gap: 1rem
		padding-top: 1.5rem

		@media (min-width: bp-md)
			grid-template-columns: repeat(2, 1fr)

	&__empty
		display: flex
		flex-direction: column
		align-items: center
		justify-content: center
		gap: 0.75rem
		min-height: 11rem
		color: var(--on-surface-variant)
		font: var(--m3e-type-body-large)
		> :global(svg)
			width: 2.5rem
			height: 2.5rem

	@media (max-width: bp-sm - 1px)
		padding: 1rem 0.75rem

		&__list
			padding-top: 1.25rem
</style>
