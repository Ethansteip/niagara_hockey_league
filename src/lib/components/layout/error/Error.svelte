<script lang="ts">
	import errorState from '$lib/components/layout/error/error-state.svelte';
	import { X, TriangleAlert } from '@lucide/svelte';
	import { cn } from '$lib/utils';
	import * as Item from '$lib/components/ui/item/index.js';
	import Button from '$lib/components/ui/button/button.svelte';

	const { active, severity, title, message } = $derived(errorState);
	let warning = $derived(severity === 'warning');
</script>

{#if message}
	<Item.Root variant="outline" class={cn(warning ? 'border-amber-300' : 'border-red-300')}>
		<Item.Content>
			<Item.Title class="flex items-center gap-x-1">
				<TriangleAlert class={cn('size-4', warning ? 'stroke-amber-300' : 'stroke-red-300')} />
				{title}
			</Item.Title>
			<Item.Description>{message}</Item.Description>
		</Item.Content>
		<Item.Actions>
			<Button variant="outline" size="icon" onclick={() => errorState.resetError()}>
				<X class="size-5" />
			</Button>
		</Item.Actions>
	</Item.Root>
{:else}
	<Item.Root
		variant="outline"
		size="sm"
		class={cn(warning ? 'border-amber-300' : 'border-red-300')}
	>
		{#snippet child({ props })}
			<a href="##" {...props}>
				<Item.Media>
					<TriangleAlert class={cn('size-4', warning ? 'stroke-amber-300' : 'stroke-red-300')} />
				</Item.Media>
				<Item.Content>
					<Item.Title>Your profile has been verified.</Item.Title>
				</Item.Content>
				<Item.Actions>
					<X class="size-5" onclick={() => errorState.resetError()} />
				</Item.Actions>
			</a>
		{/snippet}
	</Item.Root>
{/if}
