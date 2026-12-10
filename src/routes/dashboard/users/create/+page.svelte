<script lang="ts">
	import * as Field from '$lib/components/ui/field/index.js';
	import { Button } from '$lib/components/ui/button/index.js';
	import * as Select from '$lib/components/ui/select/index.js';
	import { Input } from '$lib/components/ui/input/index.js';
	import { createUser } from '$lib/remote/users/users.remote';
	import { onMount } from 'svelte';
	import Spinner from '$lib/components/ui/spinner/spinner.svelte';

	let firstNameIssues = $derived(createUser.fields.firstName.issues());
	let lastNameIssues = $derived(createUser.fields.lastName.issues());
	let emailIssues = $derived(createUser.fields.email.issues());
	let passwordIssues = $derived(createUser.fields.password.issues());
	let roleIssues = $derived(createUser.fields.role.issues());
	let formIssues = $derived(createUser.fields.allIssues()?.filter((i) => i.path.length === 0));

	let role = $state<string>('user');

	const roles = [
		{ value: 'user', label: 'User', description: 'Read-only access' },
		{ value: 'captain', label: 'Captain', description: 'Can edit rosters, games and players' },
		{ value: 'admin', label: 'Admin', description: 'Full access, including user management' }
	];

	let selectedRole = $derived(roles.find((r) => r.value === role));

	let form: HTMLFormElement;
	let submitting = $derived<boolean>(!!createUser.pending);

	onMount(() => {
		form.reset();
	});
</script>

<main class="flex flex-col items-center justify-center gap-3">
	<form {...createUser} bind:this={form} class="w-full">
		<Field.Group>
			<Field.Set>
				<Field.Legend>Create A New User</Field.Legend>
				<Field.Description>
					Share the email and password with the new user so they can sign in.
				</Field.Description>
				<Field.Group>
					<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
						<Field.Field data-invalid={firstNameIssues ? true : undefined}>
							<Field.Label for="firstName">First Name</Field.Label>
							<Input
								id="firstName"
								enterkeyhint="next"
								autocomplete="off"
								{...createUser.fields.firstName.as('text')}
								placeholder="John"
							/>
							<Field.Error errors={firstNameIssues} />
						</Field.Field>
						<Field.Field data-invalid={lastNameIssues ? true : undefined}>
							<Field.Label for="lastName">Last Name</Field.Label>
							<Input
								id="lastName"
								enterkeyhint="next"
								autocomplete="off"
								{...createUser.fields.lastName.as('text')}
								placeholder="Doe"
							/>
							<Field.Error errors={lastNameIssues} />
						</Field.Field>
					</div>
					<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
						<Field.Field data-invalid={emailIssues ? true : undefined}>
							<Field.Label for="email">Email</Field.Label>
							<Input
								id="email"
								enterkeyhint="next"
								autocomplete="off"
								{...createUser.fields.email.as('email')}
								placeholder="john.doe@example.com"
							/>
							<Field.Error errors={emailIssues} />
						</Field.Field>
						<Field.Field data-invalid={passwordIssues ? true : undefined}>
							<Field.Label for="password">Temporary Password</Field.Label>
							<Input
								id="password"
								autocomplete="new-password"
								{...createUser.fields.password.as('password')}
							/>
							<Field.Description>At least 8 characters.</Field.Description>
							<Field.Error errors={passwordIssues} />
						</Field.Field>
					</div>
					<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
						<Field.Field data-invalid={roleIssues ? true : undefined}>
							<Field.Label for="role">Role</Field.Label>
							<Select.Root type="single" name="role" bind:value={role}>
								<Select.Trigger
									id="role"
									class="flex items-center"
									aria-invalid={roleIssues ? 'true' : undefined}
								>
									{selectedRole?.label ?? 'Select a role'}
								</Select.Trigger>
								<Select.Content>
									<Select.Group>
										<Select.Label>Roles</Select.Label>
										{#each roles as r (r.value)}
											<Select.Item value={r.value} label={r.label}>{r.label}</Select.Item>
										{/each}
									</Select.Group>
								</Select.Content>
							</Select.Root>
							{#if selectedRole}
								<Field.Description>{selectedRole.description}</Field.Description>
							{/if}
							<Field.Error errors={roleIssues} />
						</Field.Field>
					</div>
				</Field.Group>
			</Field.Set>
			<Field.Error errors={formIssues} />
			<Field.Separator />
			<Field.Field orientation="horizontal">
				<Button type="submit" class="min-w-20" disabled={submitting}>
					{#if submitting}
						<Spinner />
					{:else}
						Submit
					{/if}
				</Button>
				<Button variant="outline" type="button" href="/dashboard/users">Cancel</Button>
			</Field.Field>
		</Field.Group>
	</form>
</main>
