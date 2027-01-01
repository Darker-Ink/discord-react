import { MaxCount, type Guild, type ResourceChannel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Text } from 'discord-mana';
import { useGuideDraft } from '@/features/server-settings/pages/onboarding/hooks/useGuideDraft';
import { getPictureURL, openResourceEditor } from '@/features/server-settings/pages/onboarding/lib/guideActions';
import { guideDraft } from '@/features/server-settings/pages/onboarding/lib/guideDraft';
import { canHaveResource } from '@/features/server-settings/pages/onboarding/lib/resourceChannels';
import { useSortable, type Sortable } from '@/shared/components/Sortable';
import { useChannel } from '@/shared/hooks/useEntities';
import { AddGuideRow } from './AddGuideRow';
import { GuideRow } from './GuideRow';
import styles from './ResourceEditor.module.css';

interface ResourceProps {
  guild: Guild;
  resource: ResourceChannel;
  sortable: Sortable;
  index: number;
}

const Resource = ({ guild, resource, sortable, index }: ResourceProps) => {
  const channel = useChannel(resource.channel_id);
  const picture = getPictureURL('resource-channels', resource);

  if (!channel) {
    return null;
  }

  return (
    <GuideRow
      sortable={sortable}
      index={index}
      name={resource.title}
      editLabel={intl.formatToPlainString(t.GUILD_SETTINGS_ONBOARDING_EDIT_RESOURCE_FOR_CHANNEL, {
        channelName: channel.name ?? '',
      })}
      error={
        canHaveResource(guild, channel)
          ? undefined
          : intl.string(t.GUILD_SETTINGS_ONBOARDING_HOME_SETTINGS_INVALID_RESOURCE_CHANNEL)
      }
      onEdit={() => openResourceEditor(guild, resource)}
    >
      {picture && <img className={styles.image} src={picture} width={32} height={32} alt="" aria-hidden />}

      <div className={styles.texts}>
        <Text variant="body-md/semibold" color="text-strong">
          {resource.title}
        </Text>

        {resource.description && (
          <Text className={styles.description} variant="body-xs/medium" color="text-muted" lineClamp={1}>
            {resource.description}
          </Text>
        )}
      </div>
    </GuideRow>
  );
};

/** Channels that are shown as pages of the guide. */
export const ResourceEditor = ({ guild }: { guild: Guild }) => {
  const { resource_channels: resources } = useGuideDraft(guild.id);

  const sortable = useSortable({
    count: resources.length,

    onMove: (from, to) => {
      guideDraft.change({ resource_channels: resources.toSpliced(from, 1).toSpliced(to, 0, resources[from]!) });
    },
  });

  return (
    <div className={styles.resources}>
      {resources.map((resource, index) => (
        <Resource key={resource.channel_id} guild={guild} resource={resource} sortable={sortable} index={index} />
      ))}

      {resources.length < MaxCount.GuideResources && (
        <AddGuideRow label={t.GUILD_SETTINGS_ONBOARDING_ADD_A_RESOURCE} onClick={() => openResourceEditor(guild)} />
      )}
    </div>
  );
};
