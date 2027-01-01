import {
  CollectibleType,
  isEqual,
  type DisplayNameStyles,
  type Member,
  type Profile,
  type ProfileMetadata,
  type User,
} from '@discord/core';
import {
  getPrimaryGuild,
  type APIAvatarDecorationData,
  type APINameplateData,
  type APIProfileUser,
} from 'discord-mana';

/** An image that isn't saved yet. */
export interface NewImage {
  dataUri: string;
  description?: string;
}

/** A profile effect or a frame. What it looks like is loaded by its SKU. */
export interface EquippedItem {
  sku_id: string;
}

interface SharedFields {
  /** The display name, or the nickname in a server. */
  name: string;

  pronouns: string;
  bio: string;
  avatarDecoration: APIAvatarDecorationData | null;
  nameplate: APINameplateData | null;
  nameStyles: DisplayNameStyles | null;
  effect: EquippedItem | null;
  frame: EquippedItem | null;
  accentColor: number | null;
  themeColors: [primary: number, accent: number] | null;

  /** The server whose tag is next to the name. */
  tagGuildId: string | null;
}

/** What can be changed on a profile, as it is now. Images are their hashes. */
export interface SavedFields extends SharedFields {
  avatar: string | null;
  banner: string | null;
}

/** What the user changed and hasn't saved. Null takes something off. */
export interface ProfileDraft extends Partial<SharedFields> {
  avatar?: NewImage | null;
  banner?: NewImage | null;
}

interface ProfileOwner {
  user: User;
  member: Member | undefined;
  profile: Profile | null | undefined;
}

/** With a server it's what the user has only there. */
export const getMetadata = (profile: Profile | null | undefined, guildId: string | null) => {
  const metadata = guildId ? profile?.guild_member_profile : profile?.user_profile;

  return metadata as ProfileMetadata | null | undefined;
};

const findItem = (metadata: ProfileMetadata | null | undefined, type: number): EquippedItem | null => {
  return metadata?.collectibles?.find((item) => item.type === type) ?? null;
};

export const getSavedFields = ({ user, member, profile }: ProfileOwner, guildId: string | null): SavedFields => {
  const metadata = getMetadata(profile, guildId);
  const owner = guildId ? (member as Partial<APIProfileUser> | undefined) : (user as APIProfileUser);

  return {
    name: (guildId ? member?.nick : user.global_name) ?? '',
    pronouns: metadata?.pronouns ?? '',
    bio: metadata?.bio ?? '',
    avatar: owner?.avatar ?? null,
    banner: metadata?.banner ?? (guildId ? null : (user.banner ?? null)),
    avatarDecoration: owner?.avatar_decoration_data ?? null,
    nameplate: owner?.collectibles?.nameplate ?? null,
    nameStyles: (guildId ? member : user)?.display_name_styles ?? null,
    effect: findItem(metadata, CollectibleType.ProfileEffect),
    frame: findItem(metadata, CollectibleType.ProfileFrame),
    accentColor: metadata?.accent_color ?? null,
    themeColors: metadata?.theme_colors ?? null,
    tagGuildId: getPrimaryGuild(user as APIProfileUser)?.guildId ?? null,
  };
};

const getIdentity = (value: unknown) => {
  return typeof value === 'object' && value !== null && 'sku_id' in value ? value.sku_id : value;
};

/** Leaves out what's the same as it was. */
export const getRealChanges = (draft: ProfileDraft, saved: SavedFields): ProfileDraft => {
  const changes = Object.entries(draft).filter(([field, value]) => {
    return value !== undefined && !isEqual(getIdentity(value), getIdentity(saved[field as keyof SavedFields]));
  });

  return Object.fromEntries(changes);
};
