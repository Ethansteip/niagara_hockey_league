import { betterAuth } from 'better-auth';
import { sveltekitCookies } from 'better-auth/svelte-kit';
import { getRequestEvent } from '$app/server';
import { drizzleAdapter } from '@better-auth/drizzle-adapter';
import { db } from './drizzle';
import * as authSchema from './drizzle/auth-schema';

export const auth = betterAuth({
	database: drizzleAdapter(db, {
		provider: 'pg',
		schema: authSchema
	}),
	emailAndPassword: {
		enabled: true
	},
	// Lets server-side auth.api calls (e.g. signInEmail in remote functions) set cookies.
	// Must be the last plugin in the list.
	plugins: [sveltekitCookies(getRequestEvent)]
});
