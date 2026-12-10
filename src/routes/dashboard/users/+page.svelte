<script lang="ts">
	import { getUsers } from '$lib/remote/users/users.remote';
	import type { User } from '$lib/drizzle/auth-schema';
	import * as Table from '$lib/components/ui/table/index.js';
	import Button from '$lib/components/ui/button/button.svelte';
	import { List, Plus, SearchAlert, SquarePen, Trash, Zap } from '@lucide/svelte';
	import { toast } from 'svelte-sonner';
	import { page } from '$app/state';
	import { replaceState } from '$app/navigation';
	import { onMount } from 'svelte';

	const users: User[] = $derived(await getUsers());

	onMount(() => {
		if (page.url.searchParams.get('created')) {
			toast.success('New User Created');
			const url = new URL(page.url);
			url.searchParams.delete('created');
			replaceState(url, {});
		}

		if (page.url.searchParams.get('updated')) {
			toast.success('User Edited Successfully');
			const url = new URL(page.url);
			url.searchParams.delete('updated');
			replaceState(url, {});
		}
	});
</script>

<main class="flex flex-col items-center justify-center gap-3">
	<div class="flex w-full items-center justify-between">
		<h2 class="text-left text-lg font-bold md:text-2xl xl:text-3xl">Users</h2>
		{#if users.length}
			<Button href="/dashboard/users/create">
				New
				<Plus />
			</Button>
		{/if}
	</div>
	<div class="flex w-full items-center justify-start gap-2">
		<List class="size-5" />
		<p>{users.length} user(s)</p>
	</div>
	{#if users.length}
		<Table.Root>
			<Table.Header>
				<Table.Row>
					<Table.Head class="">Id</Table.Head>
					<Table.Head>First Name</Table.Head>
					<Table.Head>Last Name</Table.Head>
					<Table.Head>Email</Table.Head>
					<Table.Head>Role</Table.Head>
					<Table.Head class="text-end">Edit</Table.Head>
				</Table.Row>
			</Table.Header>
			<Table.Body>
				{#each users as user (user.id)}
					<Table.Row>
						<Table.Cell class="font-medium">{user.id}</Table.Cell>
						<Table.Cell>{user.firstName}</Table.Cell>
						<Table.Cell>{user.lastName}</Table.Cell>
						<Table.Cell>{user.email}</Table.Cell>
						<Table.Cell class="capitalize">{user.role}</Table.Cell>
						<Table.Cell class="flex justify-end">
							<Button size="icon" variant="outline" href="/dashboard/users/{user.id}/edit">
								<SquarePen />
							</Button>
						</Table.Cell>
					</Table.Row>
				{/each}
			</Table.Body>
		</Table.Root>
	{:else}
		<div
			class="border-2-dashed flex h-50 w-full flex-col items-center justify-center gap-2 rounded-lg border-ring bg-secondary md:h-100"
		>
			<p class="semi-bold flex items-center gap-1 text-secondary-foreground italic">
				<SearchAlert class="size-4" />
				No users found.
			</p>
			<Button href="/dashboard/users/create">
				Create New User <Plus />
			</Button>
		</div>
	{/if}
</main>
