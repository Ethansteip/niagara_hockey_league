import { getRequestEvent } from '$app/server';
import { error } from '@sveltejs/kit';
import { roleCan, type Permissions } from '$lib/permissions';

/**
 * Throws 401 if not signed in, 403 if the signed-in user's role lacks the permission.
 * Call at the top of any remote form/command that mutates data.
 */
export function requirePermission(permissions: Permissions) {
	const { locals } = getRequestEvent();
	if (!locals.user) error(401, 'You must be signed in to do that');
	if (!roleCan(locals.user.role, permissions)) {
		error(403, 'You do not have permission to do that');
	}
	return locals.user;
}
