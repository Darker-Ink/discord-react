import { ME } from '@discord/core';
import { createStore } from 'zustand/vanilla';
import { client } from '@/shared/lib/client';
import { clearOnLogout } from '@/shared/lib/clearOnLogout';
import { windowStore } from '@/features/settings/lib/navigation/windowStore';
import { getRealChanges, getSavedFields, type ProfileDraft } from './profileFields';

export type ProfileTab = 'main' | 'servers';

/** What the server said is wrong, by the names that the requests give the fields. */
export type ProfileErrors = Record<string, string>;

interface ProfileState {
  tab: ProfileTab;

  /** The server that was chosen last on the tab for servers. */
  guildId: string | null;

  /** By server, or `ME`. */
  drafts: Record<string, ProfileDraft>;

  errors: Record<string, ProfileErrors>;

  isSaving: boolean;
}

const NO_CHANGES = { drafts: {}, errors: {}, isSaving: false };

export const profileStore = createStore<ProfileState>(() => ({
  tab: 'main',
  guildId: null,
  ...NO_CHANGES,
}));

clearOnLogout(profileStore);

// The next time the settings open, it's the main profile again.
windowStore.subscribe(({ page }, { page: pageBefore }) => {
  if (pageBefore !== undefined && page === undefined) {
    profileStore.setState({ tab: 'main' });
  }
});

/** A mistake in one of these goes away as soon as it's changed. */
const ERROR_FIELDS: Partial<Record<keyof ProfileDraft, string[]>> = {
  name: ['global_name', 'nick'],
  pronouns: ['pronouns'],
  bio: ['bio'],
};

/** What's saved of the own profile, or of the one in a server. Null while nobody is logged in. */
export const readSavedFields = (guildId: string | null) => {
  const { user } = client.stores.currentUser.getState();

  if (!user) {
    return null;
  }

  return getSavedFields(
    {
      user,
      member: client.stores.members.getState().members[guildId ?? '']?.[user.id],
      profile: client.stores.profiles.getState().profiles[user.id]?.[guildId ?? ME]?.profile,
    },
    guildId,
  );
};

export const changeProfile = (guildId: string | null, changes: ProfileDraft) => {
  const place = guildId ?? ME;
  const saved = readSavedFields(guildId);
  const fixed = Object.keys(changes).flatMap((field) => ERROR_FIELDS[field as keyof ProfileDraft] ?? []);

  if (!saved) {
    return;
  }

  profileStore.setState(({ drafts, errors }) => ({
    drafts: { ...drafts, [place]: getRealChanges({ ...drafts[place], ...changes }, saved) },
    errors: {
      ...errors,
      [place]: Object.fromEntries(Object.entries(errors[place] ?? {}).filter(([name]) => !fixed.includes(name))),
    },
  }));
};

export const discardProfileChanges = () => profileStore.setState(NO_CHANGES);

export const openProfileTab = (tab: ProfileTab) => profileStore.setState({ tab, errors: {} });

export const chooseProfileServer = (guildId: string) => profileStore.setState({ guildId, errors: {} });
