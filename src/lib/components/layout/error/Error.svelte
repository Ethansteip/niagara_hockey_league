<script lang="ts">
	import errorState from '$lib/components/layout/error/error-state.svelte';
	import { X } from '@lucide/svelte';
	import { cn } from '$lib/utils';

	const { active, severity, title, message } = $derived(errorState);
	let warning = $derived(severity === 'warning');
</script>

<div
	class={cn(
		'relative w-full rounded border bg-none p-3',
		warning ? 'border-amber-400' : 'border-red-400'
	)}
>
	<button onclick={() => (errorState.active = false)} class="absolute top-1.5 right-1.5">
		<X class="size-4" />
	</button>
	<h3 class={cn('font-semibold', warning ? 'text-amber-400' : 'text-red-400')}>{title}</h3>
	<p class="text-secondary-foreground">{message}</p>
</div>
