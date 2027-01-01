import type { SettingsNode } from '@/features/settings/lib/nodes/types';

interface NodeTitleProps {
  node: SettingsNode;
}

/** Give it the setting's key as its `key`, because each title can use other hooks. */
export const NodeTitle = ({ node }: NodeTitleProps) => node.useTitle();
