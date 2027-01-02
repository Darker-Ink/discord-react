import { Heading, Stack, Text } from 'discord-mana';
import { CATEGORY_ATTRIBUTE } from '@/features/settings/lib/navigation/attributes';
import { isInSidebar } from '@/features/settings/lib/nodes/children';
import type { CategoryNode, RenderNode } from '@/features/settings/lib/nodes/types';
import { CategoryNotice } from './CategoryNotice';
import styles from './CategoryView.module.css';

interface CategoryHeaderProps {
  node: CategoryNode;
}

const CategoryHeader = ({ node }: CategoryHeaderProps) => {
  const description = node.useDescription();

  return (
    <Stack direction="horizontal" align="center" gap={24} padding={{ bottom: 'lg' }}>
      <Stack direction="vertical" gap={4}>
        <Stack direction="horizontal" align="center" gap={8}>
          <Heading variant="heading-xl/medium" color="text-strong">
            {node.useTitle()}
          </Heading>

          {node.useBadge?.()}
        </Stack>

        {description !== undefined && (
          <Stack direction="horizontal" align="center" gap={4}>
            <Text variant="body-sm/normal" color="text-subtle" className={styles.description}>
              {description}
            </Text>

            {node.useDescriptionInfo?.()}
          </Stack>
        )}
      </Stack>

      {node.useTrailing?.()}
    </Stack>
  );
};

interface CategoryViewProps {
  node: CategoryNode;
  renderNode: RenderNode;
}

export const CategoryView = ({ node, renderNode }: CategoryViewProps) => {
  const notice = node.useNotice?.();
  const customNotice = node.useCustomNotice?.();
  const title = node.useTitle();

  return (
    <>
      {title !== undefined && <CategoryHeader node={node} />}

      <div
        aria-hidden
        className={styles.marker}
        {...{ [CATEGORY_ATTRIBUTE]: isInSidebar(node) ? node.key : undefined }}
      />

      <Stack gap="xs">
        {(notice ?? customNotice) && (
          <div className={styles.notice}>{notice ? <CategoryNotice notice={notice} /> : customNotice}</div>
        )}

        {node.items.map(renderNode)}
      </Stack>
    </>
  );
};
