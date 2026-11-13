import { form } from '$app/server';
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

	redirect(303, '/dashboard/games');
});
