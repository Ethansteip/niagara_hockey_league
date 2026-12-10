import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

// Already signed in: skip the login form.
export const load: PageServerLoad = async ({ locals }) => {
	if (locals.user) redirect(303, '/dashboard/games');
};
