import { auth } from '$lib/auth';
import { svelteKitHandler } from 'better-auth/svelte-kit';
import { building } from '$app/environment';
import { redirect, type Handle } from '@sveltejs/kit';

export const handle: Handle = async ({ event, resolve }) => {
	const session = await auth.api.getSession({ headers: event.request.headers });

	event.locals.session = session?.session ?? null;
	event.locals.user = session?.user ?? null;

	// First line of defence for full page loads. Client-side navigation is guarded
	// by src/routes/dashboard/+layout.server.ts.
	if (event.url.pathname.startsWith('/dashboard') && !event.isDataRequest && !event.locals.user) {
		redirect(303, `/sign-in?redirectTo=${encodeURIComponent(event.url.pathname + event.url.search)}`);
	}

	return svelteKitHandler({ event, resolve, auth, building });
};
