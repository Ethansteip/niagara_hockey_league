<script lang="ts">
	import { getGames, type GameData } from '$lib/remote/games/games.remote';
	import { getSeasons } from '$lib/remote/seasons/seasons.remote';
	import * as Select from '$lib/components/ui/select/index.js';
	import * as Field from '$lib/components/ui/field/index.js';
	import Spinner from '$lib/components/ui/spinner/spinner.svelte';
	import * as Table from '$lib/components/ui/table/index.js';
	import Button from '$lib/components/ui/button/button.svelte';
	import Badge from '$lib/components/ui/badge/badge.svelte';
	import * as Pagination from '$lib/components/ui/pagination/index.js';
	import { List, Plus, SearchAlert, SquarePen } from '@lucide/svelte';
	import { toast } from 'svelte-sonner';
	import { page } from '$app/state';
	import { replaceState } from '$app/navigation';
	import { onMount } from 'svelte';
	import Logo, { type TeamName } from '$lib/components/layout/assets/Logo.svelte';
	import { capitalizeWords } from '$lib/utils';

	/* Filters */
	const seasons = await getSeasons();
	const defaultSeason = seasons.find((s) => s.active) ?? seasons[0];

	const statuses = [
		{ value: 'all', label: 'All statuses' },
		{ value: 'scheduled', label: 'Scheduled' },
		{ value: 'in_progress', label: 'In Progress' },
		{ value: 'final', label: 'Final' },
		{ value: 'forfeit', label: 'Forfeit' },
		{ value: 'postponed', label: 'Postponed' },
		{ value: 'cancelled', label: 'Cancelled' }
	] as const;

	type StatusFilter = (typeof statuses)[number]['value'];

	let seasonId = $state<string>(defaultSeason ? String(defaultSeason.id) : '');
	let status = $state<StatusFilter>('scheduled');

	const seasonLabel = $derived(
		seasons.find((s) => String(s.id) === seasonId)?.name ?? 'Select a season'
	);
	const statusLabel = $derived(statuses.find((s) => s.value === status)?.label ?? 'All statuses');

	// While the new results load, Svelte keeps showing the previous ones;
	// $effect.pending() tells us a refetch is in flight so we can veil the table.
	const games: GameData[] = $derived(
		await getGames({ seasonId: seasonId ? Number(seasonId) : undefined, status })
	);
	const loading = $derived($effect.pending() > 0);

	/* Pagination */
	const perPage = 10;
	let currentPage = $state(1);
	const resetPage = () => (currentPage = 1);
	const paginatedGames = $derived(games.slice((currentPage - 1) * perPage, currentPage * perPage));

	const gameDateFormat = new Intl.DateTimeFormat('en-CA', {
		weekday: 'short',
		month: 'short',
		day: 'numeric',
		year: 'numeric',
		hour: 'numeric',
		minute: '2-digit',
		timeZone: 'America/Toronto'
	});

	// en-CA formats as yyyy-mm-dd; swap the dashes for yyyy/mm/dd
	const mobileGameDateFormat = new Intl.DateTimeFormat('en-CA', {
		year: 'numeric',
		month: '2-digit',
		day: '2-digit',
		timeZone: 'America/Toronto'
	});
	const formatMobileDate = (date: Date) => mobileGameDateFormat.format(date).replaceAll('-', '/');

	onMount(() => {
		if (page.url.searchParams.get('created')) {
			toast.success('New Game Created');
			const url = new URL(page.url);
			url.searchParams.delete('created');
			replaceState(url, {});
		}

		if (page.url.searchParams.get('updated')) {
			toast.success('Game Edited Successfully');
			const url = new URL(page.url);
			url.searchParams.delete('updated');
			replaceState(url, {});
		}
	});
</script>

<main class="flex flex-col items-center justify-center gap-3">
	<div class="flex w-full items-center justify-between">
		<h2 class="text-left text-lg font-bold md:text-2xl xl:text-3xl">Games</h2>
		<Button href="/dashboard/games/create">
			New
			<Plus />
		</Button>
	</div>
	<div class="flex w-full flex-col justify-end gap-3 md:flex-row">
		<Field.Field class="w-full md:max-w-50">
			<Field.Label for="season-filter">Season</Field.Label>
			<Select.Root type="single" bind:value={seasonId} onValueChange={resetPage}>
				<Select.Trigger id="season-filter" class="w-full">{seasonLabel}</Select.Trigger>
				<Select.Content>
					{#each seasons as season (season.id)}
						<Select.Item value={String(season.id)} label={season.name}>
							{season.name}{season.active ? ' (active)' : ''}
						</Select.Item>
					{/each}
				</Select.Content>
			</Select.Root>
		</Field.Field>
		<Field.Field class="w-full md:max-w-50">
			<Field.Label for="status-filter">Status</Field.Label>
			<Select.Root type="single" bind:value={status} onValueChange={resetPage}>
				<Select.Trigger id="status-filter" class="w-full">{statusLabel}</Select.Trigger>
				<Select.Content>
					{#each statuses as s (s.value)}
						<Select.Item value={s.value} label={s.label}>{s.label}</Select.Item>
					{/each}
				</Select.Content>
			</Select.Root>
		</Field.Field>
	</div>
	<div class="flex w-full items-center justify-start gap-2">
		<List class="size-5" />
		<p>{games.length} game(s)</p>
		{#if loading}
			<Spinner class="size-4 text-muted-foreground" />
		{/if}
	</div>
	<div class="relative w-full" aria-busy={loading}>
		{#if loading}
			<div
				class="absolute inset-0 z-10 flex items-start justify-center rounded-lg bg-background/60 pt-16 backdrop-blur-[1px] transition-opacity"
			>
				<Spinner class="size-6" />
			</div>
		{/if}
		{#if games.length}
			<Table.Root>
				<Table.Header>
					<Table.Row>
						<Table.Head>Week</Table.Head>
						<Table.Head>Home<span class="hidden md:inline"> Team</span></Table.Head>
						<Table.Head>Away<span class="hidden md:inline"> Team</span></Table.Head>
						<Table.Head>Date</Table.Head>
						<Table.Head class="hidden md:table-cell">Type</Table.Head>
						<Table.Head class="text-end">Edit</Table.Head>
					</Table.Row>
				</Table.Header>
				<Table.Body>
					{#each paginatedGames as game (game.id)}
						<Table.Row>
							<Table.Cell class="font-medium">{game.weekNumber}</Table.Cell>
							<Table.Cell>
								<Logo name={game.homeTeam.name as TeamName} />
							</Table.Cell>
							<Table.Cell>
								<Logo name={game.awayTeam.name as TeamName} />
							</Table.Cell>
							<Table.Cell class="hidden md:table-cell"
								>{gameDateFormat.format(game.startDate)}</Table.Cell
							>
							<Table.Cell class="table-cell tabular-nums md:hidden"
								>{formatMobileDate(game.startDate)}</Table.Cell
							>
							<Table.Cell class="hidden md:table-cell">
								<Badge variant={game.gameType === 'playoff' ? 'default' : 'secondary'}>
									{capitalizeWords(game.gameType)}
								</Badge>
							</Table.Cell>
							<Table.Cell class="text-end">
								<Button size="icon" variant="outline" href="/dashboard/games/{game.id}/edit">
									<SquarePen />
								</Button>
							</Table.Cell>
						</Table.Row>
					{/each}
				</Table.Body>
				{#if games.length > perPage}
					<Table.Footer>
						<Table.Row>
							<Table.Cell colspan={6}>
								<Pagination.Root count={games.length} {perPage} bind:page={currentPage}>
									{#snippet children({ pages, currentPage })}
										<Pagination.Content>
											<Pagination.Item>
												<Pagination.Previous />
											</Pagination.Item>
											{#each pages as page (page.key)}
												{#if page.type === 'ellipsis'}
													<Pagination.Item>
														<Pagination.Ellipsis />
													</Pagination.Item>
												{:else}
													<Pagination.Item>
														<Pagination.Link {page} isActive={currentPage === page.value}>
															{page.value}
														</Pagination.Link>
													</Pagination.Item>
												{/if}
											{/each}
											<Pagination.Item>
												<Pagination.Next />
											</Pagination.Item>
										</Pagination.Content>
									{/snippet}
								</Pagination.Root>
							</Table.Cell>
						</Table.Row>
					</Table.Footer>
				{/if}
			</Table.Root>
		{:else}
			<div
				class="border-2-dashed flex h-50 w-full flex-col items-center justify-center gap-2 rounded-lg border-ring bg-secondary md:h-100"
			>
				<p class="semi-bold flex items-center gap-1 text-secondary-foreground italic">
					<SearchAlert class="size-4" />
					No games match these filters.
				</p>
				<Button href="/dashboard/games/create">
					Create New Game <Plus />
				</Button>
			</div>
		{/if}
	</div>
</main>
