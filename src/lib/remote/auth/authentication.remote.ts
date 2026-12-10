import { form, getRequestEvent } from '$app/server';
import * as z from 'zod';
import { redirect } from '@sveltejs/kit';
import { APIError } from 'better-auth/api';
import { auth } from '$lib/auth';

const LoginSchema = z.object({
	email: z.string().min(1, 'Please enter your email').nonoptional(),
	password: z.string().min(1, 'please enter your password').nonoptional()
});

export const login = form(LoginSchema, async ({ email, password }) => {
	try {
		await auth.api.signInEmail({
			body: { email, password, rememberMe: true }
		});
	} catch (e) {
		if (e instanceof APIError) {
			return { error: { title: 'Sign in failed', message: e.message } };
		}

		console.error(e);
		return { error: { title: 'Something went wrong', message: 'Please try again.' } };
	}

	// Only follow relative paths, never another site
	const redirectTo = getRequestEvent().url.searchParams.get('redirectTo');
	const safe = redirectTo?.startsWith('/') && !redirectTo.startsWith('//') ? redirectTo : null;
	redirect(303, safe ?? '/dashboard/games');
});
