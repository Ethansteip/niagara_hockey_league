import { betterAuth } from 'better-auth';
import { sveltekitCookies } from 'better-auth/svelte-kit';
import { getRequestEvent } from '$app/server';
import { drizzleAdapter } from '@better-auth/drizzle-adapter';
import { db } from './drizzle';
import * as authSchema from './drizzle/auth-schema';
import { admin } from 'better-auth/plugins';
import { ac, roles } from './permissions';

export const auth = betterAuth({
	database: drizzleAdapter(db, {
		provider: 'pg',
		schema: authSchema
	}),
	emailAndPassword: {
		enabled: true,
		// Accounts are created by admins only
		disableSignUp: true
	},
	user: {
		additionalFields: {
			firstName: { type: 'string', required: true },
			lastName: { type: 'string', required: true }
		}
	},
	plugins: [
		admin({ ac, roles, defaultRole: 'user', adminRoles: ['admin'] }),
		// Lets server-side auth.api calls (e.g. signInEmail in remote functions) set cookies.
		// Must be the last plugin in the list.
		sveltekitCookies(getRequestEvent)
	]
});
