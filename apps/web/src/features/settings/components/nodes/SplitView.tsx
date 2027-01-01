import type { RenderNode, SplitNode } from '@/features/settings/lib/nodes/types';
import styles from './SplitView.module.css';

interface SplitViewProps {
  node: SplitNode;
  renderNode: RenderNode;
}

export const SplitView = ({ node, renderNode }: SplitViewProps) => (
  <div className={styles.split}>{node.items.map(renderNode)}</div>
);
