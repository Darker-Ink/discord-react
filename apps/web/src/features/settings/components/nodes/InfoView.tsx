import { IconSquare } from '@/features/settings/components/common/IconSquare';
import { SettingRow } from '@/features/settings/components/common/SettingRow';
import type { InfoNode } from '@/features/settings/lib/nodes/types';

interface InfoViewProps {
  node: InfoNode;
}

export const InfoView = ({ node }: InfoViewProps) => {
  const icon = node.useLeadingIcon?.();

  return (
    <SettingRow
      title={node.useTitle()}
      description={node.useDescription()}
      leading={icon && <IconSquare {...icon} />}
      trailing={node.useTrailing?.()}
    />
  );
};
