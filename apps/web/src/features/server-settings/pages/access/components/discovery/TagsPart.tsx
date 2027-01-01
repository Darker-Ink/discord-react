import { MaxCount } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { useDiscoveryValues } from '@/features/server-settings/pages/access/hooks/useDiscoveryValues';
import { SUGGESTED_TAGS } from '@/features/server-settings/pages/access/lib/suggestedTags';
import { ExamplePills } from '@/shared/components/ExamplePills';
import styles from './DiscoveryPart.module.css';
import { PartLabel } from './PartTitle';
import { TagsField } from './TagsField';

/** Words to find the server with. */
export const TagsPart = () => {
  const {
    discovery: { tags, categoryId },
    change,
  } = useDiscoveryValues();

  const suggestions = (SUGGESTED_TAGS[categoryId] ?? [])
    .map((message) => intl.string(message))
    .filter((tag) => !tags.includes(tag));

  const isFull = tags.length >= MaxCount.DiscoveryTags;

  return (
    <div className={styles.part}>
      <TagsField tags={tags} onChange={(changed) => change({ tags: changed })} />

      {suggestions.length > 0 && (
        <div>
          <PartLabel text={intl.string(t.SERVER_DISCOVERY_POPULAR_TAGS)} />

          <div className={styles.control}>
            <ExamplePills
              pills={suggestions.map((tag) => ({ text: tag, onClick: () => change({ tags: [...tags, tag] }) }))}
              isDisabled={isFull}
              tooltip={isFull ? intl.string(t.SERVER_DISCOVERY_REACHED_MAX_TAGS) : undefined}
            />
          </div>
        </div>
      )}
    </div>
  );
};
