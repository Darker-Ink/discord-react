import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { AnimatedAvatar, Avatar, AvatarSizes, getAvatarSize, useProfileAssets } from 'discord-mana';
import { useId } from 'react';
import grayAvatar from '@/features/wishlist/assets/avatar-light-gray.png';
import { StyleError, StyleGroup } from '@/features/profile-editor/components/panel/StyleGroup';
import { getClearAction } from '@/features/profile-editor/lib/clearField';
import { describeItem } from '@/features/profile-editor/lib/describeValue';
import { getFieldState } from '@/features/profile-editor/lib/fieldState';
import { changeAvatar, removeAvatar } from '@/features/profile-form/lib/changeImages';
import { openDecorations } from '@/features/profile-form/lib/pickers';
import { getShownAvatarURL } from '@/features/profile-form/lib/shownProfile';
import { useCollectibleProduct } from '@/shared/hooks/useProfileCollectibles';
import { EditTile } from './EditTile';
import type { TileProps } from './tileProps';
import styles from './AvatarTiles.module.css';

const SIZE = AvatarSizes.SIZE_72;
const PIXELS = getAvatarSize(SIZE);

/** Decorations are bigger than the avatar under them. */
const DECORATION_SCALE = 1.2;

const AvatarTile = ({ form, isDisabled, errorId }: TileProps & { errorId?: string }) => {
  const { shown, isInherited } = getFieldState(form, 'avatar');
  const currentLabel = intl.string(t.USER_PROFILE_EDITING_CURRENT_AVATAR_A11Y);
  const description = typeof shown === 'string' ? undefined : shown?.description;

  return (
    <EditTile
      isDisabled={isDisabled}
      label={intl.string(t.USER_SETTINGS_AVATAR)}
      actionLabel={intl.string(t.USER_SETTINGS_CHANGE_AVATAR)}
      onClick={() => changeAvatar(form)}
      errorId={errorId}
      {...describeItem({
        isSet: shown !== null,
        isInherited,
        isChanged: typeof shown !== 'string',
        name: typeof shown === 'string' ? currentLabel : description,
        pendingLabel: intl.string(t.USER_PROFILE_EDITING_PENDING_AVATAR_A11Y),
        currentLabel,
      })}
      clear={getClearAction(
        form,
        'avatar',
        {
          remove: intl.string(t.USER_SETTINGS_REMOVE_AVATAR),
          reset: intl.string(t.USER_PROFILE_EDITING_RESET_AVATAR_IMAGE_A11Y),
        },
        () => removeAvatar(form),
      )}
    >
      {(isHighlighted) => (
        <Avatar
          size={SIZE}
          src={getShownAvatarURL(form, PIXELS, isHighlighted) ?? undefined}
          aria-label={shown === null ? undefined : (description ?? currentLabel)}
          aria-hidden={shown === null}
        />
      )}
    </EditTile>
  );
};

const DecorationTile = ({ form, isDisabled, errorId }: TileProps & { errorId?: string }) => {
  const assets = useProfileAssets();
  const { shown, isInherited, isChanged } = getFieldState(form, 'avatarDecoration');
  const product = useCollectibleProduct(shown?.sku_id);

  return (
    <EditTile
      isDisabled={isDisabled}
      isEmpty={shown === null}
      label={intl.string(t.USER_SETTINGS_AVATAR_DECORATION)}
      actionLabel={intl.string(t.USER_SETTINGS_COLLECTIBLES_CHANGE_AVATAR_DECORATION)}
      onClick={() => openDecorations(form.guildId)}
      errorId={errorId}
      {...describeItem({
        isSet: shown !== null,
        isInherited,
        isChanged,
        name: product?.name,
        pendingLabel: intl.string(t.USER_PROFILE_EDITING_PENDING_AVATAR_DECORATION_A11Y),
        currentLabel: intl.string(t.USER_PROFILE_EDITING_CURRENT_AVATAR_DECORATION_A11Y),
      })}
      clear={getClearAction(form, 'avatarDecoration', {
        remove: intl.string(t.USER_PROFILE_EDITING_REMOVE_AVATAR_DECORATION_A11Y),
        reset: intl.string(t.USER_PROFILE_EDITING_RESET_AVATAR_DECORATION_A11Y),
      })}
    >
      {(isHighlighted) => {
        // Who wears it only shows while it's their own.
        const isWorn = isHighlighted && shown !== null && !isInherited;

        return (
          <AnimatedAvatar
            className={clsx(shown === null && styles.empty)}
            size={SIZE}
            src={(isWorn && getShownAvatarURL(form, PIXELS, true)) || grayAvatar}
            imageClassName={clsx(isWorn && styles.appears)}
            avatarDecoration={
              shown &&
              assets.avatarDecorationURL({
                decoration: shown,
                canAnimate: isHighlighted,
                size: PIXELS * DECORATION_SCALE,
              })
            }
            aria-hidden
          />
        );
      }}
    </EditTile>
  );
};

/** The avatar, and what's around it. */
export const AvatarTiles = ({ form, isDisabled }: TileProps) => {
  const avatarErrorId = useId();
  const decorationErrorId = useId();
  const { avatar: avatarError, avatar_decoration_sku_id: decorationError } = form.errors;

  return (
    <StyleGroup title={intl.string(t.USER_PROFILE_EDITING_PANEL_AVATAR_AND_DECORATION)} isDisabled={isDisabled}>
      <AvatarTile form={form} isDisabled={isDisabled} errorId={avatarError && avatarErrorId} />
      <DecorationTile form={form} isDisabled={isDisabled} errorId={decorationError && decorationErrorId} />
      <StyleError id={avatarErrorId} message={avatarError} />
      <StyleError id={decorationErrorId} message={decorationError} />
    </StyleGroup>
  );
};
