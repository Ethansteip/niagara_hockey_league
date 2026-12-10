import { db } from '$lib/drizzle';
import { asc } from 'drizzle-orm';
import { form, query, getRequestEvent } from '$app/server';
import { redirect, invalid } from '@sveltejs/kit';
import { APIError } from 'better-auth/api';
import * as z from 'zod';
import { user, type User } from '$lib/drizzle/auth-schema';
import { auth } from '$lib/auth';
import { ROLES } from '$lib/permissions';
import { requirePermission } from '$lib/server/permissions';

const CreateUserSchema = z.object({
	firstName: z.string().trim().min(1, 'Please enter a first name'),
	lastName: z.string().trim().min(1, 'Please enter a last name'),
	email: z.email('Please enter a valid email').trim().toLowerCase(),
	password: z.string().min(8, 'Password must be at least 8 characters'),
	role: z.enum(ROLES, 'Please select a role')
});

export const getUsers = query(async (): Promise<User[]> => {
	requirePermission({ user: ['list'] });
	return await db.select().from(user).orderBy(asc(user.firstName));
});

export const createUser = form(
	CreateUserSchema,
	async ({ firstName, lastName, email, password, role }, issue) => {
		requirePermission({ user: ['create', 'set-role'] });
		const { request } = getRequestEvent();

		try {
			// Passing the request headers makes better-auth re-check the caller's
			// session and permissions too.
			await auth.api.createUser({
				headers: request.headers,
				body: {
					email,
					password,
					name: `${firstName} ${lastName}`,
					role,
					data: { firstName, lastName }
				}
			});
		} catch (e) {
			if (e instanceof APIError) {
				if (e.body?.code === 'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL') {
					invalid(issue.email('A user with this email already exists'));
				}
				invalid(e.message);
			}
			throw e;
		}

		redirect(303, '/dashboard/users?created=true');
	}
);
