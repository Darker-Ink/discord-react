import { ChevronLargeRightIcon, Stack } from 'discord-mana';
import { IconSquare } from '@/features/settings/components/common/IconSquare';
import { NodeTitle } from '@/features/settings/components/common/NodeTitle';
import { SettingRow } from '@/features/settings/components/common/SettingRow';
import { useDirectory } from '@/features/settings/lib/directoryContext';
import { navigate } from '@/features/settings/lib/navigation/navigate';
import type { LinkNode } from '@/features/settings/lib/nodes/types';

interface LinkViewProps {
  node: LinkNode;
}

export const LinkView = ({ node }: LinkViewProps) => {
  const place = useDirectory().get(node.to)?.place;
  const title = node.useTitle();
  const description = node.useDescription();
  const trailing = node.useTrailing?.();
  const icon = place?.mainPage?.icon;

  if (!place?.page) {
    return null;
  }

  return (
    <SettingRow
      role="link"
      title={title ?? <NodeTitle key={place.page.key} node={place.page} />}
      description={description}
      leading={icon && <IconSquare icon={icon} />}
      trailing={
        <Stack direction="horizontal" align="center" gap={12}>
          {trailing}
          <ChevronLargeRightIcon />
        </Stack>
      }
      onClick={() => navigate(node.to)}
    />
  );
};
