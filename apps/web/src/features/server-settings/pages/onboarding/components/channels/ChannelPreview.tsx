import { isCategory, type Channel, type Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ChevronSmallDownIcon, Heading, HeadingLevel, HiddenVisually, Text, TextIcon } from 'discord-mana';
import { useId } from 'react';
import { useDefaultChannels } from '@/features/server-settings/pages/onboarding/hooks/useDefaultChannels';
import { canEveryoneChat, isPublic } from '@/features/server-settings/pages/onboarding/lib/channelCoverage';
import { useChannelGroups } from '@/shared/hooks/useChannelGroups';
import { getChannelIcon } from '@/shared/lib/channelIcon';
import { ChannelCount } from './ChannelCount';
import styles from './ChannelPreview.module.css';

interface ChannelPreviewProps {
  guild: Guild;
  onShowQuestions: () => void;
}

const PreviewCategory = ({ name }: { name: string }) => (
  <div className={styles.category}>
    <ChevronSmallDownIcon className={styles.caret} size="custom" width={12} height={12} color="currentColor" />

    <Heading variant="body-xs/semibold" color="text-muted" lineClamp={1}>
      <span aria-hidden>{name}</span>
      <HiddenVisually>{intl.formatToPlainString(t.CATEGORY_A11Y_LABEL, { categoryName: name })}</HiddenVisually>
    </Heading>
  </div>
);

const PreviewChannel = ({ guild, channel }: { guild: Guild; channel: Channel }) => {
  const { Icon } = getChannelIcon(channel, guild, false);

  return (
    <div className={styles.channel}>
      <Icon className={styles.channelIcon} size="xs" color="currentColor" />

      <Text className={styles.name} variant="body-md/normal" color="text-muted" lineClamp={1}>
        {channel.name}
      </Text>

      {canEveryoneChat(guild, channel) && <div className={styles.canChat} />}
    </div>
  );
};

/** The channel list of someone who just joined. */
export const ChannelPreview = ({ guild, onShowQuestions }: ChannelPreviewProps) => {
  const titleId = useId();
  const ids = useDefaultChannels(guild.id);

  const rows = useChannelGroups(guild.id).flatMap(({ category, channels }) => {
    const shown = channels.filter(({ id }) => ids.has(id) || (category !== null && ids.has(category.id)));
    const isCategoryShown = category !== null && (shown.length > 0 || ids.has(category.id));

    return [...(isCategoryShown ? [category] : []), ...shown.filter((channel) => isPublic(guild, channel))];
  });

  return (
    <aside className={styles.preview} aria-labelledby={titleId}>
      <HiddenVisually>
        <Heading variant="heading-sm/medium" id={titleId}>
          {intl.string(t.GUILD_ONBOARDING_SETUP_PREVIEW)}
        </Heading>
      </HiddenVisually>

      <div className={styles.header}>
        <ChannelCount guild={guild} onShowQuestions={onShowQuestions} />
      </div>

      <div className={styles.list}>
        <div className={styles.divider} />

        {rows.length === 0 && (
          <div className={styles.empty}>
            <div className={styles.emptyIcon}>
              <TextIcon size="md" color="currentColor" />
            </div>

            <Text className={styles.name} variant="body-md/normal" color="text-muted">
              {intl.string(t.DEFAULT_CHANNELS_PREVIEW_EMPTY_STATE)}
            </Text>
          </div>
        )}

        <HeadingLevel>
          {rows.map((channel) =>
            isCategory(channel) ? (
              <PreviewCategory key={channel.id} name={channel.name ?? ''} />
            ) : (
              <PreviewChannel key={channel.id} guild={guild} channel={channel} />
            ),
          )}
        </HeadingLevel>
      </div>
    </aside>
  );
};
