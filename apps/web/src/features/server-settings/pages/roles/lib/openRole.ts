import { serverSettingsStore } from '@/features/server-settings/lib/serverSettingsStore';

/** For links from other pages. */
export const openRole = (roleId: string) => serverSettingsStore.setState({ page: 'roles', roleId });
