import { redirect } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types';

/*
 * Guards every /dashboard route. Without a server load here, client-side
 * navigation into the dashboard never hits the server, so the check in
 * hooks.server.ts alone isn't enough.
 *
 * Reading `url` makes this re-run on every dashboard navigation, so an expired
 * or revoked session is caught on the next click.
 */
export const load: LayoutServerLoad = async ({ locals, url }) => {
	if (!locals.user) {
		redirect(303, `/sign-in?redirectTo=${encodeURIComponent(url.pathname + url.search)}`);
	}

	const { id, name, email, role, image } = locals.user;
	return { user: { id, name, email, role, image } };
};
