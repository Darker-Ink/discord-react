import { type AccountChanges, type MemberIdentityChanges, type ProfileChanges } from '@discord/core';
import type { NewImage, ProfileDraft, SavedFields } from './profileFields';

/** Leaves out what wasn't changed, so that it isn't sent. */
const pickChanged = <Changes extends object>(changes: Changes) => {
  return Object.fromEntries(Object.entries(changes).filter(([, value]) => value !== undefined)) as Partial<Changes>;
};

/** Undefined stays undefined, and null stays null. */
const mapValue = <Value, Result>(value: Value | null | undefined, map: (value: Value) => Result) => {
  return value === undefined || value === null ? (value as null | undefined) : map(value);
};

const getSku = ({ sku_id: skuId }: { sku_id: string }) => skuId;
const getDataUri = ({ dataUri }: NewImage) => dataUri;

const getAvatarChanges = ({ avatar, avatarDecoration, nameStyles }: ProfileDraft) => ({
  avatar: mapValue(avatar, getDataUri),
  avatar_description: avatar?.description,
  avatar_decoration_sku_id: mapValue(avatarDecoration, getSku),
  display_name_font_id: mapValue(nameStyles, ({ font_id: fontId }) => fontId),
  display_name_effect_id: mapValue(nameStyles, ({ effect_id: effectId }) => effectId),
  display_name_colors: mapValue(nameStyles, ({ colors }) => colors),
});

export const getAccountChanges = (draft: ProfileDraft): AccountChanges =>
  pickChanged({
    ...getAvatarChanges(draft),
    global_name: draft.name,
    nameplate_sku_id: mapValue(draft.nameplate, getSku),
  });

export const getMemberChanges = (draft: ProfileDraft): MemberIdentityChanges =>
  pickChanged({
    ...getAvatarChanges(draft),
    nick: draft.name,

    collectibles:
      draft.nameplate === undefined
        ? undefined
        : { nameplate: mapValue(draft.nameplate, (nameplate) => ({ sku_id: nameplate.sku_id })) ?? null },
  });

/** Both are sent together, so what didn't change has to be in it too. */
const getCollectibleSkus = (draft: ProfileDraft, saved: SavedFields) => {
  const { effect, frame } = draft;

  if (effect === undefined && frame === undefined) {
    return undefined;
  }

  const items = [effect === undefined ? saved.effect : effect, frame === undefined ? saved.frame : frame];

  return items.flatMap((item) => item?.sku_id ?? []);
};

export const getProfileChanges = (draft: ProfileDraft, saved: SavedFields): ProfileChanges =>
  pickChanged({
    banner: mapValue(draft.banner, getDataUri),
    bio: draft.bio,
    pronouns: draft.pronouns,
    accent_color: draft.accentColor,
    theme_colors: draft.themeColors === null ? [null, null] : draft.themeColors,
    collectibles_sku_ids: getCollectibleSkus(draft, saved),
  });
