import { ChevronLargeRightIcon, Stack } from 'discord-mana';
import { IconSquare } from '@/features/settings/components/common/IconSquare';
import { SettingRow } from '@/features/settings/components/common/SettingRow';
import { navigate } from '@/features/settings/lib/navigation/navigate';
import type { NestedPageNode } from '@/features/settings/lib/nodes/types';

interface NestedPageViewProps {
  node: NestedPageNode;
}

export const NestedPageView = ({ node }: NestedPageViewProps) => {
  const displayTitle = node.useDisplayTitle?.();
  const title = node.useTitle();
  const pageTitle = node.page.useTitle();
  const icon = node.useLeadingIcon?.();

  if (node.isRowHidden) {
    return null;
  }

  return (
    <SettingRow
      role="link"
      aria-label={typeof pageTitle === 'string' ? pageTitle : undefined}
      title={displayTitle ?? title ?? pageTitle}
      description={node.useDescription()}
      leading={icon && <IconSquare {...icon} />}
      trailing={
        <Stack direction="horizontal" align="center" justify="end" gap="sm">
          {node.useTrailing?.()}
          <ChevronLargeRightIcon />
        </Stack>
      }
      onClick={() => navigate(node.page.key)}
    />
  );
};
