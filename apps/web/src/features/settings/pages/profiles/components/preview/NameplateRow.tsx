import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import {
  AvatarSizes,
  DisplayNameEffectDisplayTypes,
  getNameplate,
  getUserDisplayName,
  Nameplate,
  NameplatePlacements,
  Text,
  useDisplayNameStyles,
  UserGuildTag,
  UserNameWithEffects,
} from 'discord-mana';
import { useRef } from 'react';
import type { ShownProfile } from '@/features/settings/pages/profiles/lib/shownProfile';
import { PreviewPicture } from './PreviewPicture';
import styles from './NameplateRow.module.css';

/** The user's row in the member list, with the nameplate behind it. */
export const NameplateRow = ({ shown }: { shown: ShownProfile }) => {
  const { user, member } = shown;
  const personRef = useRef<HTMLDivElement>(null);
  const nameplate = getNameplate(user, member);
  const nameStyles = useDisplayNameStyles(user, member);
  const name = getUserDisplayName(user, member?.nick);

  return (
    <div
      className={clsx(styles.row, !nameplate && styles.plain)}
      role="img"
      aria-label={
        nameplate
          ? intl.formatToPlainString(t.COLLECTIBLES_NAMEPLATE_PREVIEW_A11Y, { a11y_text: nameplate.label })
          : intl.string(t.COLLECTIBLES_NAMEPLATE_MEMBER_LIST_PREVIEW_A11Y)
      }
      inert
    >
      <Nameplate nameplate={nameplate} hovered placement={NameplatePlacements.PREVIEW} content={personRef} />

      <div ref={personRef} className={styles.person}>
        <PreviewPicture shown={shown} size={AvatarSizes.SIZE_32} hasStatus={false} />

        <Text variant="body-md/medium" color="currentColor" lineClamp={1}>
          {nameStyles ? (
            <UserNameWithEffects
              userName={name}
              displayNameStyles={nameStyles}
              effectDisplayType={DisplayNameEffectDisplayTypes.ANIMATED}
              loop
            />
          ) : (
            name
          )}
        </Text>

        <UserGuildTag primaryGuild={user.primary_guild} className={styles.tag} disableGuildProfile />
      </div>
    </div>
  );
};
