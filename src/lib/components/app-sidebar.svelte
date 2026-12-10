<script lang="ts">
	import CalendarWeek from '@tabler/icons-svelte/icons/calendar-week';
	import Bolt from '@tabler/icons-svelte/icons/bolt';
	import Users from '@tabler/icons-svelte/icons/users';
	import DatabaseIcon from '@tabler/icons-svelte/icons/database';
	import FileAiIcon from '@tabler/icons-svelte/icons/file-ai';
	import FileDescriptionIcon from '@tabler/icons-svelte/icons/file-description';
	import FileWordIcon from '@tabler/icons-svelte/icons/file-word';
	import HelpIcon from '@tabler/icons-svelte/icons/help';
	import ReportIcon from '@tabler/icons-svelte/icons/report';
	import SearchIcon from '@tabler/icons-svelte/icons/search';
	import SettingsIcon from '@tabler/icons-svelte/icons/settings';
	import * as Sidebar from '$lib/components/ui/sidebar/index.js';
	import NavDocuments from './nav-documents.svelte';
	import NavMain from './nav-main.svelte';
	import NavSecondary from './nav-secondary.svelte';
	import NavUser from './nav-user.svelte';
	import type { ComponentProps } from 'svelte';
	import UsersGroup from '@tabler/icons-svelte/icons/users-group';
	import ShirtSport from '@tabler/icons-svelte/icons/shirt-sport';
	import ClipboardCheck from '@tabler/icons-svelte/icons/clipboard-check';

	import { page } from '$app/state';
	import { afterNavigate } from '$app/navigation';
	import { roleCan } from '$lib/permissions';

	const data = {
		navMain: [
			{
				title: 'Games',
				url: '/dashboard/games',
				icon: CalendarWeek
			},
			{
				title: 'Players',
				url: '/dashboard/players',
				icon: Users
			},
			{
				title: 'Teams',
				url: '/dashboard/teams',
				icon: ShirtSport
			},
			{
				title: 'Rosters',
				url: '/dashboard/rosters',
				icon: UsersGroup
			},
			{
				title: 'Seasons',
				url: '/dashboard/seasons',
				icon: ClipboardCheck
			},
			{
				title: 'Users',
				url: '/dashboard/users',
				icon: Users
			}
		],
		navClouds: [
			{
				title: 'Capture',
				icon: FileDescriptionIcon,
				isActive: true,
				url: '#',
				items: [
					{
						title: 'Active Proposals',
						url: '#'
					},
					{
						title: 'Archived',
						url: '#'
					}
				]
			},
			{
				title: 'Proposal',
				icon: FileDescriptionIcon,
				url: '#',
				items: [
					{
						title: 'Active Proposals',
						url: '#'
					},
					{
						title: 'Archived',
						url: '#'
					}
				]
			},
			{
				title: 'Prompts',
				icon: FileAiIcon,
				url: '#',
				items: [
					{
						title: 'Active Proposals',
						url: '#'
					},
					{
						title: 'Archived',
						url: '#'
					}
				]
			}
		],
		navSecondary: [
			{
				title: 'Settings',
				url: '#',
				icon: SettingsIcon
			},
			{
				title: 'Get Help',
				url: '#',
				icon: HelpIcon
			},
			{
				title: 'Search',
				url: '#',
				icon: SearchIcon
			}
		],
		documents: [
			{
				name: 'Data Library',
				url: '#',
				icon: DatabaseIcon
			},
			{
				name: 'Reports',
				url: '#',
				icon: ReportIcon
			},
			{
				name: 'Word Assistant',
				url: '#',
				icon: FileWordIcon
			}
		]
	};

	let { ...restProps }: ComponentProps<typeof Sidebar.Root> = $props();

	// On mobile the sidebar is an overlay sheet; close it whenever a link takes us somewhere.
	const sidebar = Sidebar.useSidebar();
	afterNavigate(() => {
		if (sidebar.isMobile) sidebar.setOpenMobile(false);
	});

	const currentUser = $derived(page.data.user);
	const navMain = $derived(
		data.navMain.filter(
			(item) => item.url !== '/dashboard/users' || roleCan(currentUser?.role, { user: ['list'] })
		)
	);
</script>

<Sidebar.Root collapsible="offcanvas" {...restProps}>
	<Sidebar.Header>
		<Sidebar.Menu>
			<Sidebar.MenuItem>
				<Sidebar.MenuButton class="data-[slot=sidebar-menu-button]:!p-1.5">
					{#snippet child({ props })}
						<a href="##" {...props}>
							<Bolt class="size-5" />
							<span class="text-base font-semibold">Niagara Hockey league</span>
						</a>
					{/snippet}
				</Sidebar.MenuButton>
			</Sidebar.MenuItem>
		</Sidebar.Menu>
	</Sidebar.Header>
	<Sidebar.Content>
		<NavMain items={navMain} />
		<NavDocuments items={data.documents} />
		<NavSecondary items={data.navSecondary} class="mt-auto" />
	</Sidebar.Content>
	<Sidebar.Footer>
		{#if currentUser}
			<NavUser
				user={{ name: currentUser.name, email: currentUser.email, avatar: currentUser.image ?? '' }}
			/>
		{/if}
	</Sidebar.Footer>
</Sidebar.Root>
