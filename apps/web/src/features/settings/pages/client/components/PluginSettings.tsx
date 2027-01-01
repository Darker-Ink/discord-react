import { Divider } from 'discord-mana';
import { Fragment, useMemo } from 'react';
import { renderNode } from '@/features/settings/components/nodes/NodeView';
import { createGroupCategory } from '@/features/settings/pages/client/createGroupCategory';
import { useOpenPlugin } from '@/features/settings/pages/client/lib/openPlugin';
import styles from './PluginSettings.module.css';

/** What the plugin made with `defineSettings`. */
export const PluginSettings = () => {
  const groups = useOpenPlugin()?.settings;
  const categories = useMemo(() => groups?.map(createGroupCategory) ?? [], [groups]);

  return categories.map((category, index) => (
    <Fragment key={category.key}>
      {index > 0 && <Divider className={styles.divider} />}
      {renderNode(category)}
    </Fragment>
  ));
};
