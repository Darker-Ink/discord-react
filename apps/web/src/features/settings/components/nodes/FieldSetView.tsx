import { clsx } from 'clsx';
import { HiddenVisually, Stack, Text } from 'discord-mana';
import { useId } from 'react';
import type { FieldSetNode, RenderNode } from '@/features/settings/lib/nodes/types';
import styles from './FieldSetView.module.css';

interface FieldSetViewProps {
  node: FieldSetNode;
  renderNode: RenderNode;
}

export const FieldSetView = ({ node, renderNode }: FieldSetViewProps) => {
  const descriptionId = useId();
  const title = node.useTitle();
  const description = node.useDescription();
  const hasVisibleTitle = Boolean(title) && !node.isTitleHidden;

  return (
    <fieldset aria-describedby={description ? descriptionId : undefined}>
      {title && node.isTitleHidden && <HiddenVisually tag="legend">{title}</HiddenVisually>}

      {hasVisibleTitle && (
        <Text
          tag="legend"
          variant="body-md/semibold"
          color="text-strong"
          className={clsx(styles.title, description && styles.withDescription)}
        >
          {title}
        </Text>
      )}

      {description && (
        <Text id={descriptionId} variant="body-sm/normal" color="text-default">
          {description}
        </Text>
      )}

      <Stack gap={node.isCompact ? 'xs' : 'md'} padding={{ top: hasVisibleTitle ? 16 : 0 }}>
        {node.items.map(renderNode)}
      </Stack>
    </fieldset>
  );
};
