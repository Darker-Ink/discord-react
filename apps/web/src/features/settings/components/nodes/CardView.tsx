import type { CardNode, RenderNode } from '@/features/settings/lib/nodes/types';
import styles from './CardView.module.css';

interface CardViewProps {
  node: CardNode;
  renderNode: RenderNode;
}

export const CardView = ({ node, renderNode }: CardViewProps) => {
  const header = node.items.find(({ key }) => key === node.header);
  const others = node.items.filter(({ key }) => key !== node.header);

  return (
    <div className={styles.card}>
      {header && <div className={styles.header}>{renderNode(header)}</div>}
      {others.length > 0 && <div className={styles.body}>{others.map(renderNode)}</div>}
    </div>
  );
};
