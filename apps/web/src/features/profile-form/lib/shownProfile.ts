import { CollectibleType, type Profile } from '@discord/core';
import {
  getDefaultAvatarURL,
  getDefaultGuildMemberAvatarURL,
  getDefaultUserAvatarURL,
  getDisplayProfile,
  type APIProfileGuildMember,
  type APIProfileUser,
  type APIUserPrimaryGuild,
  type APIUserProfile,
} from 'discord-mana';
import type { ProfileForm } from '@/features/profile-form/hooks/useProfileForm';
import { client } from '@/shared/lib/client';
import { getMetadata, type EquippedItem } from './profileFields';

/** With an undefined value the other one stays. */
const withChange = <Value>(changed: Value | undefined, value: Value) => (changed === undefined ? value : changed);

const getShownTag = ({ user, draft: { tagGuildId } }: ProfileForm): APIUserPrimaryGuild | null | undefined => {
  const current = (user as APIProfileUser).primary_guild;

  if (tagGuildId === undefined) {
    return current;
  }

  const profile = client.stores.guilds.getState().guilds[tagGuildId ?? '']?.profile;

  return {
    identity_guild_id: tagGuildId,
    identity_enabled: tagGuildId !== null,
    tag: profile?.tag ?? current?.tag ?? null,
    badge: profile?.badge ?? current?.badge ?? null,
  };
};

/** What's the same for an account and for a member of a server. */
const getShownIdentity = ({ draft }: ProfileForm, owner: APIProfileUser | APIProfileGuildMember) => ({
  avatar: draft.avatar === undefined ? owner.avatar : null,
  avatar_decoration_data: withChange(draft.avatarDecoration, owner.avatar_decoration_data),
  collectibles: { ...owner.collectibles, nameplate: withChange(draft.nameplate, owner.collectibles?.nameplate) },
  display_name_styles: withChange(draft.nameStyles, owner.display_name_styles),
});

/** With the picture of the draft in place of the one that's saved. */
const getShownUser = (form: ProfileForm): APIProfileUser => {
  const { guildId, draft } = form;
  const user = form.user as APIProfileUser;
  const avatar = { avatar_url: draft.avatar?.dataUri };

  if (guildId) {
    return { ...user, ...avatar };
  }

  return {
    ...user,
    ...getShownIdentity(form, user),
    ...avatar,
    global_name: withChange(draft.name, user.global_name ?? '') || null,
    primary_guild: getShownTag(form),
  };
};

const getShownMember = (form: ProfileForm): APIProfileGuildMember | undefined => {
  const member = form.member as APIProfileGuildMember | undefined;

  return member && { ...member, ...getShownIdentity(form, member), nick: withChange(form.draft.name, member.nick) };
};

const toCollectible = (item: EquippedItem | null, type: number) => (item ? [{ sku_id: item.sku_id, type }] : []);

const getShownMetadata = ({ profile, guildId, draft, saved }: ProfileForm) => ({
  ...getMetadata(profile, guildId),
  bio: draft.bio ?? saved.bio,
  pronouns: draft.pronouns ?? saved.pronouns,
  banner: draft.banner === undefined ? saved.banner : (draft.banner?.dataUri ?? null),
  accent_color: withChange(draft.accentColor, saved.accentColor),
  theme_colors: withChange(draft.themeColors, saved.themeColors),

  collectibles: [
    ...toCollectible(withChange(draft.effect, saved.effect), CollectibleType.ProfileEffect),
    ...toCollectible(withChange(draft.frame, saved.frame), CollectibleType.ProfileFrame),
  ],
});

/** The profile as it would be after saving. */
export const getShownProfile = (form: ProfileForm) => {
  const { guildId } = form;
  const user = getShownUser(form);
  const metadata = getShownMetadata(form);
  const profile: Profile = { premium_type: form.user.premium_type, ...form.profile, user: form.user };

  const member = guildId ? getShownMember(form) : undefined;

  const shownProfile = (guildId
    ? { ...profile, user, guild_member: member, guild_member_profile: { ...metadata, guild_id: guildId } }
    : { ...profile, user: { ...user, banner: metadata.banner }, user_profile: metadata }) as unknown as APIUserProfile;

  return { user, member, profile: shownProfile, displayProfile: getDisplayProfile(shownProfile, guildId) };
};

export type ShownProfile = ReturnType<typeof getShownProfile>;

export const getShownAvatarURL = (form: ProfileForm, size: number, canAnimate = false) => {
  const { user, member } = getShownProfile(form);

  if (form.guildId && member?.avatar) {
    return getDefaultGuildMemberAvatarURL({
      userId: user.id,
      guildId: form.guildId,
      avatar: member.avatar,
      canAnimate,
      size,
    });
  }

  return user.avatar_url || !user.avatar
    ? getDefaultAvatarURL(user, size)
    : getDefaultUserAvatarURL({ userId: user.id, avatar: user.avatar, canAnimate, size });
};
