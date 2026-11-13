import { SupabaseClient, Session } from '@supabase/supabase-js';
import { Database } from './DatabaseDefinitions';
import type { Profile } from '$lib/drizzle/schema';
import auth from '$lib/auth';

type AuthSession = typeof auth.$infer.Session;
type User = typeof auth.$infer.User;

declare global {
	namespace App {
		interface Locals {
			getSession(): Promise<Session | null>;
			getProfile(): Promise<Profile | null>;
			session: AuthSession;
			user: User;
		}
		interface PageData {
			session?: Session | null;
			profile?: Profile | null;
		}
		// interface Error {}
		// interface Platform {}
	}
}

export {};
