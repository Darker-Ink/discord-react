import { intl, t } from '@discord/i18n';
import {
  DoubleChevronSmallRightIcon,
  H,
  HeadingLevel,
  HiddenVisually,
  IconButton,
  NitroWheelIcon,
  ScrollerNone,
  Text,
  Tooltip,
  type EditingPanelProps,
} from 'discord-mana';
import { useId } from 'react';
import { AvatarTiles } from '@/features/profile-editor/components/tiles/AvatarTiles';
import { BannerColorTile } from '@/features/profile-editor/components/tiles/BannerColorTile';
import { EffectTiles } from '@/features/profile-editor/components/tiles/EffectTiles';
import { NameplateTile } from '@/features/profile-editor/components/tiles/NameplateTile';
import { NameStyleTile } from '@/features/profile-editor/components/tiles/NameStyleTile';
import { ThemeTiles } from '@/features/profile-editor/components/tiles/ThemeTiles';
import type { ProfileForm } from '@/features/profile-form/hooks/useProfileForm';
import { useNitroFeature } from '@/shared/hooks/useNitroFeature';
import { useStreamerMode } from '@/shared/lib/streamerMode';
import { ProfileSwitcher } from './ProfileSwitcher';
import { ServerHint } from './ServerHint';
import { StreamerNotice } from './StreamerNotice';
import styles from './StylesPanel.module.css';

interface StylesPanelProps extends EditingPanelProps {
  form: ProfileForm;

  /** The profile that's chosen. It's another one than the form's while it loads. */
  selectedId: string | null;

  /** The server that the profile was opened in. */
  originGuildId: string | null;

  isLoading: boolean;
  hasFailed: boolean;
  onSelect: (guildId: string | null) => void;
}

/** Every style, and whose profile it's for. In a server they need Nitro. */
export const StylesPanel = ({
  id,
  form,
  selectedId,
  originGuildId,
  isLoading,
  hasFailed,
  onSelect,
  collapseButtonRef,
  onCollapse,
}: StylesPanelProps) => {
  const headingId = useId();
  const hasNitro = useNitroFeature('profileCustomization');
  const isHidden = useStreamerMode('hidesPersonalInfo');
  const isServer = selectedId !== null;
  const isLocked = isServer && !hasNitro;
  const isDisabled = isLoading || hasFailed || isLocked;
  const tile = { form, isDisabled };
  const hideLabel = intl.string(t.USER_PROFILE_EDITING_PANEL_HIDE_STYLES_TOOLTIP);

  return (
    <aside id={id} className={styles.panel} aria-labelledby={headingId} aria-busy={isLoading}>
      <HiddenVisually>
        <H id={headingId}>{intl.string(t.USER_PROFILE_EDITING_PANEL_HEADING)}</H>
      </HiddenVisually>

      <div className={styles.header}>
        <Tooltip text={hideLabel} ariaHidden>
          <IconButton
            buttonRef={collapseButtonRef}
            aria-label={hideLabel}
            aria-controls={id}
            aria-expanded
            icon={DoubleChevronSmallRightIcon}
            variant="icon-only"
            size="sm"
            onClick={onCollapse}
          />
        </Tooltip>

        <ProfileSwitcher
          selectedId={selectedId}
          originGuildId={originGuildId}
          isDisabled={isHidden}
          onSelect={onSelect}
        />
      </div>

      {isHidden ? (
        <StreamerNotice />
      ) : (
        <ScrollerNone className={styles.scroller}>
          <HeadingLevel>
            <div className={styles.groups}>
              {isServer && hasNitro && <ServerHint />}

              {hasNitro && (
                <Text variant="body-xs/normal" color="text-subtle" className={styles.keyboardHint} aria-hidden>
                  {intl.format(t.USER_PROFILE_EDITING_NITRO_FIELDS_NOTICE, {
                    nitroIconHook: () => (
                      <NitroWheelIcon key="nitro" size="xxs" color="currentColor" className={styles.nitro} />
                    ),
                  })}
                </Text>
              )}

              <NameplateTile {...tile} />
              <AvatarTiles {...tile} />

              {hasNitro || isServer ? (
                <>
                  <NameStyleTile {...tile} />
                  <ThemeTiles {...tile} />
                </>
              ) : (
                <BannerColorTile {...tile} />
              )}

              <EffectTiles {...tile} />
            </div>
          </HeadingLevel>
        </ScrollerNone>
      )}
    </aside>
  );
};
