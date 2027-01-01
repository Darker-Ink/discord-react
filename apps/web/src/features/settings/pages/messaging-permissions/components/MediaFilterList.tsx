import { ContentRedaction, type MediaPlace } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { DenyIcon, EyeIcon, ImageIcon, Text } from 'discord-mana';
import { InlineSelect } from '@/features/settings/components/common/InlineSelect';
import { useMediaFilters, type MediaKind } from '@/features/settings/pages/messaging-permissions/hooks/useMediaFilters';
import styles from './MediaFilterList.module.css';

const PLACES = [
  { place: 'friends', title: t.OBSCURED_CONTENT_SETTING_FRIENDS_V3 },
  { place: 'others', title: t.OBSCURED_CONTENT_SETTING_NON_FRIENDS_V3 },
  { place: 'guilds', title: t.OBSCURED_CONTENT_SETTING_GUILDS_V2 },
] as const;

const SHOW = { value: ContentRedaction.SHOW, label: t.OBSCURED_CONTENT_SETTINGS_OPTION_SHOW, icon: EyeIcon };
const BLUR = { value: ContentRedaction.BLUR, label: t.OBSCURED_CONTENT_SETTINGS_OPTION_BLUR, icon: ImageIcon };
const BLOCK = { value: ContentRedaction.BLOCK, label: t.OBSCURED_CONTENT_SETTINGS_OPTION_BLOCK, icon: DenyIcon };

/** Teens can't see everything, and in servers pictures are never removed. */
const getOptions = (place: MediaPlace, canShow: boolean) => [
  ...(canShow ? [SHOW] : []),
  BLUR,
  ...(place === 'guilds' ? [] : [BLOCK]),
];

interface MediaFilterListProps {
  kind: MediaKind;
  description: string;
}

/** One kind of pictures, in each place where they can be. */
export const MediaFilterList = ({ kind, description }: MediaFilterListProps) => {
  const { filters, canShow, change } = useMediaFilters(kind);

  return (
    <div className={styles.container}>
      <div>
        {PLACES.map(({ place, title }) => {
          const isDisabled = place === 'guilds' && !canShow;

          return (
            <div key={place} className={styles.row}>
              <Text variant="body-md/medium" color={isDisabled ? 'text-muted' : 'text-strong'} className={styles.title}>
                {intl.string(title)}
              </Text>

              <InlineSelect
                className={styles.select}
                aria-label={intl.string(title)}
                value={filters[place]}
                disabled={isDisabled}
                onChange={(value) => change({ [place]: value })}
                options={getOptions(place, canShow).map(({ value, label, icon: Icon }) => ({
                  value,
                  label: (
                    <div className={styles.option}>
                      <Icon size="xs" color="currentColor" />

                      <Text variant="body-md/normal" color="text-default">
                        {intl.string(label)}
                      </Text>
                    </div>
                  ),
                }))}
              />
            </div>
          );
        })}
      </div>

      <Text variant="body-sm/normal" color="text-muted">
        {description}
      </Text>
    </div>
  );
};
