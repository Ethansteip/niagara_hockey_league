/*
 * Creates (or promotes) an admin user so someone can sign in and create the rest.
 * Accounts can't be self-registered, so run this once per environment:
 *
 *   bun run create-admin <email> <password> <first name> <last name>
 *
 * If the email already exists, the user is promoted to admin and their password is reset.
 */
import { eq, and } from 'drizzle-orm';
import { hashPassword } from 'better-auth/crypto';
import { user, account } from '../auth-schema';
import { db } from '../index';

const [email, password, firstName, lastName] = process.argv.slice(2);

if (!email || !password || !firstName || !lastName) {
	console.error('Usage: bun run create-admin <email> <password> <first name> <last name>');
	process.exit(1);
}
if (password.length < 8) {
	console.error('Password must be at least 8 characters');
	process.exit(1);
}

const normalizedEmail = email.toLowerCase();
const hashed = await hashPassword(password);
const now = new Date();

await db.transaction(async (tx) => {
	const [existing] = await tx.select().from(user).where(eq(user.email, normalizedEmail));
	const userId = existing?.id ?? crypto.randomUUID();

	if (existing) {
		await tx.update(user).set({ role: 'admin' }).where(eq(user.id, userId));
	} else {
		await tx.insert(user).values({
			id: userId,
			name: `${firstName} ${lastName}`,
			firstName,
			lastName,
			email: normalizedEmail,
			emailVerified: true,
			role: 'admin'
		});
	}

	const [credential] = await tx
		.select()
		.from(account)
		.where(and(eq(account.userId, userId), eq(account.providerId, 'credential')));

	if (credential) {
		await tx
			.update(account)
			.set({ password: hashed, updatedAt: now })
			.where(eq(account.id, credential.id));
	} else {
		await tx.insert(account).values({
			id: crypto.randomUUID(),
			accountId: userId,
			providerId: 'credential',
			userId,
			password: hashed,
			updatedAt: now
		});
	}

	console.log(`${existing ? 'Promoted' : 'Created'} admin ${normalizedEmail}`);
});

process.exit(0);
