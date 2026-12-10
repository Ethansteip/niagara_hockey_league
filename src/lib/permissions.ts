import { createAccessControl } from 'better-auth/plugins/access';
import { defaultStatements, adminAc } from 'better-auth/plugins/admin/access';

/**
 * Every resource and the actions that can be performed on it.
 * Reads are public (the league site is public), so only mutations are listed.
 * `user` and `session` come from the admin plugin (create users, set roles, ban, etc).
 */
export const statement = {
	...defaultStatements,
	team: ['create', 'update', 'delete'],
	season: ['create', 'update', 'delete'],
	player: ['create', 'update', 'delete'],
	roster: ['create', 'update', 'delete'],
	game: ['create', 'update', 'delete']
} as const;

export const ac = createAccessControl(statement);

/** Read-only. */
export const user = ac.newRole({});

/** Can edit rosters, games and players, but not create or delete them. */
export const captain = ac.newRole({
	player: ['update'],
	roster: ['update'],
	game: ['update']
});

/** Full access to everything, including user management. */
export const admin = ac.newRole({
	...adminAc.statements,
	team: ['create', 'update', 'delete'],
	season: ['create', 'update', 'delete'],
	player: ['create', 'update', 'delete'],
	roster: ['create', 'update', 'delete'],
	game: ['create', 'update', 'delete']
});

export const roles = { admin, captain, user };
export type Role = keyof typeof roles;
export const ROLES = ['admin', 'captain', 'user'] as const satisfies readonly Role[];

export type Permissions = {
	[K in keyof typeof statement]?: (typeof statement)[K][number][];
};

/** Synchronous role check, usable on both server and client (e.g. to hide buttons). */
export function roleCan(role: string | null | undefined, permissions: Permissions): boolean {
	if (!role) return false;
	return role
		.split(',')
		.some((r) => roles[r as Role]?.authorize(permissions as never).success ?? false);
}
