import { APIError, ME } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { showToast } from 'discord-mana';
import { client } from '@/shared/lib/client';
import type { ProfileDraft } from './profileFields';
import { getAccountChanges, getMemberChanges, getProfileChanges } from './profileRequests';
import { profileStore, readSavedFields, type ProfileErrors } from './profileStore';

type DraftField = keyof ProfileDraft;

const IDENTITY_FIELDS: DraftField[] = ['name', 'avatar', 'avatarDecoration', 'nameplate', 'nameStyles'];

const PROFILE_FIELDS: DraftField[] = ['pronouns', 'bio', 'banner', 'accentColor', 'themeColors', 'effect', 'frame'];

/** An answer that isn't about a field counts too. Without an answer there's nothing to tell. */
const getErrors = (error: unknown): ProfileErrors => {
  if (!(error instanceof APIError)) {
    return {};
  }

  return Object.keys(error.fields).length > 0 ? error.fields : { message: error.serverMessage ?? '' };
};

const getFailedText = (guildId: string | null) => {
  return intl.string(
    guildId ? t.GUILD_SETTINGS_EDIT_PROFILE_GENERIC_ERROR : t.USER_SETTINGS_EDIT_PROFILE_GENERIC_ERROR,
  );
};

/** What's over the buttons after saving didn't work. */
export const getBarError = (errors: ProfileErrors, guildId: string | null) => {
  if (guildId && errors.guild_tag) {
    return errors.guild_tag;
  }

  return Object.keys(errors).length > 0 ? getFailedText(guildId) : undefined;
};

/** Takes the fields that are saved now out of what's still to save. */
const forgetChanges = (place: string, fields: DraftField[]) => {
  profileStore.setState(({ drafts }) => ({
    drafts: {
      ...drafts,

      [place]: Object.fromEntries(
        Object.entries(drafts[place] ?? {}).filter(([field]) => !fields.includes(field as DraftField)),
      ),
    },
  }));
};

const addErrors = (place: string, added: ProfileErrors) => {
  profileStore.setState(({ errors }) => ({ errors: { ...errors, [place]: { ...errors[place], ...added } } }));
};

const isEmpty = (changes: object) => Object.keys(changes).length === 0;

interface SaveOptions {
  /** Who calls it says that it didn't work. */
  isQuiet?: boolean;
}

/**
 * It takes up to three requests. What one of them couldn't save stays in the draft, and the others go on. Gives back
 * whether everything is saved.
 */
export const saveProfile = async (guildId: string | null, { isQuiet = false }: SaveOptions = {}) => {
  const place = guildId ?? ME;
  const draft = profileStore.getState().drafts[place] ?? {};
  const saved = readSavedFields(guildId);

  if (!saved) {
    return true;
  }

  profileStore.setState({ isSaving: true, errors: {} });

  let hasFailed = false;

  const fail = (text?: string) => {
    hasFailed = true;

    if (text && !isQuiet) {
      showToast({ text, variant: 'critical' });
    }
  };

  const identity = guildId ? getMemberChanges(draft) : getAccountChanges(draft);
  const profile = getProfileChanges(draft, saved);

  if (!isEmpty(identity)) {
    try {
      await (guildId ? client.account.updateMemberIdentity(guildId, identity) : client.account.updateAccount(identity));
      forgetChanges(place, IDENTITY_FIELDS);
    } catch (error) {
      const errors = getErrors(error);

      addErrors(place, errors);

      fail(!guildId && errors.username ? intl.string(t.USER_SETTINGS_UPDATE_FAILURE) : undefined);
    }
  }

  if (!isEmpty(profile)) {
    try {
      await client.account.updateProfile(profile, guildId);
      forgetChanges(place, PROFILE_FIELDS);
    } catch (error) {
      addErrors(place, getErrors(error));
      fail(getFailedText(guildId));
    }
  }

  if (draft.tagGuildId !== undefined) {
    try {
      await client.account.setServerTag(draft.tagGuildId);
      forgetChanges(place, ['tagGuildId']);
    } catch {
      fail(getFailedText(guildId));
    }
  }

  profileStore.setState({ isSaving: false });

  return !hasFailed;
};
