<script lang="ts">
	import * as Card from '$lib/components/ui/card/index.js';
	import { Button } from '$lib/components/ui/button/index.js';
	import { FieldGroup, Field, FieldLabel, FieldError } from '$lib/components/ui/field/index.js';
	import { Input } from '$lib/components/ui/input/index.js';
	import { login } from '$lib/remote/auth/authentication.remote';
	import Error from '$lib/components/layout/error/Error.svelte';
	import errorState from '$lib/components/layout/error/error-state.svelte';

	let formRef: HTMLFormElement;
</script>

<main class="flex w-full flex-1 flex-col items-center justify-center md:mt-10">
	{#if errorState.active}
		<div class="w-full max-w-sm p-2">
			<Error />
		</div>
	{/if}
	<Card.Root class="mx-auto w-full max-w-sm">
		<Card.Header>
			<Card.Title class="text-2xl">Admin Login</Card.Title>
			<Card.Description>Niagara Hockey League admin login</Card.Description>
		</Card.Header>
		<Card.Content>
			<form
				bind:this={formRef}
				{...login.enhance(async ({ submit }) => {
					errorState.resetError();
					await submit();
					const err = login.result?.error;
					if (err) {
						errorState.setState(true, 'error', err.title, err.message);
						formRef.reset();
					}
				})}
			>
				<FieldGroup>
					<Field>
						<FieldLabel for="email">Email</FieldLabel>
						<Input {...login.fields.email.as('text')} />
						<FieldError errors={login.fields.email.issues()} />
					</Field>
					<Field>
						<div class="flex items-center">
							<FieldLabel for="password">Password</FieldLabel>
							<a href="##" tabindex={-1} class="ms-auto inline-block text-sm underline">
								Forgot your password?
							</a>
						</div>
						<Input {...login.fields.password.as('password')} />
						<FieldError errors={login.fields.password.issues()} />
					</Field>
					<Field>
						<Button type="submit" class="w-full">Login</Button>
					</Field>
				</FieldGroup>
			</form>
		</Card.Content>
	</Card.Root>
</main>
