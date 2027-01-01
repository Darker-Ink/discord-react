import { intl, t } from '@discord/i18n';
import { int2hex, tokens, useProfileAssets, useToken } from 'discord-mana';
import { getClearAction } from '@/features/profile-editor/lib/clearField';
import { describeItem } from '@/features/profile-editor/lib/describeValue';
import { getFieldState } from '@/features/profile-editor/lib/fieldState';
import { changeBanner } from '@/features/profile-form/lib/changeImages';
import { getShownProfile } from '@/features/profile-form/lib/shownProfile';
import { EditTile } from './EditTile';
import type { TileProps } from './tileProps';
import styles from './BannerTile.module.css';

const SIZE = 296;

export const BannerTile = ({ form, isDisabled, errorId }: TileProps & { errorId?: string }) => {
  const assets = useProfileAssets();
  const fallbackColor = useToken(tokens.unsafe_rawColors.PRIMARY_800).hex();
  const { shown, isInherited, isChanged } = getFieldState(form, 'banner');
  const { user, displayProfile } = getShownProfile(form);
  const { banner, primaryColor, isUsingGuildMemberBanner } = displayProfile;
  const currentLabel = intl.string(t.USER_PROFILE_EDITING_CURRENT_BANNER_IMAGE_A11Y);

  return (
    <EditTile
      hasShade
      isDisabled={isDisabled}
      label={intl.string(t.USER_PROFILE_EDITING_BANNER_IMAGE)}
      actionLabel={intl.string(t.USER_PROFILE_EDITING_CHANGE_BANNER_IMAGE_BUTTON)}
      onClick={() => changeBanner(form)}
      errorId={errorId}
      {...describeItem({
        isSet: shown !== null,
        isInherited,
        isChanged,
        name: currentLabel,
        pendingLabel: currentLabel,
        currentLabel,
      })}
      clear={getClearAction(form, 'banner', {
        remove: intl.string(t.USER_SETTINGS_REMOVE_BANNER),
        reset: intl.string(t.USER_SETTINGS_RESET_BANNER),
      })}
    >
      {(isHighlighted) =>
        banner ? (
          <img
            className={styles.banner}
            alt={currentLabel}
            src={
              assets.bannerURL({
                userId: user.id,
                guildId: isUsingGuildMemberBanner ? form.guildId : null,
                banner,
                canAnimate: isHighlighted,
                size: SIZE,
              }) ?? undefined
            }
          />
        ) : (
          <div
            className={styles.banner}
            style={{ backgroundColor: primaryColor == null ? fallbackColor : int2hex(primaryColor) }}
          />
        )
      }
    </EditTile>
  );
};
