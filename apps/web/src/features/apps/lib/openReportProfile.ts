import { ME } from '@discord/core';
import type { APIUserProfile } from 'discord-mana';
import { appModals } from '@/features/apps/modals';
import { openReport } from '@/features/users';
import { client } from '@/shared/lib/client';
import type { Person } from '@/shared/lib/names';

const getApplicationId = (userId: string, guildId: string | undefined) => {
  const profiles = client.stores.profiles.getState().profiles[userId];
  const profile = (profiles?.[guildId ?? ME] ?? profiles?.[ME])?.profile as APIUserProfile | null | undefined;

  return profile?.application?.id;
};

/** Reports what's on someone's profile. For apps it asks first what it's about. */
export const openReportProfile = async (user: Person, guildId?: string) => {
  const applicationId = getApplicationId(user.id, guildId);

  if (!applicationId) {
    return openReport({ name: 'user', user, guildId });
  }

  const application = await client.applications.get(applicationId);

  return appModals.report.open({ user, application, guildId });
};
