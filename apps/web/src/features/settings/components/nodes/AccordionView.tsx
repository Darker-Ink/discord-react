import { useEffect, useRef, useState } from 'react';
import { useSettled } from '@/features/settings/hooks/useSettled';
import { useWindowState } from '@/features/settings/hooks/useWindowState';
import { Expandable } from '@/features/settings/components/common/Expandable';
import { navigate, reportAccordionOpen } from '@/features/settings/lib/navigation/navigate';
import type { AccordionNode, RenderNode } from '@/features/settings/lib/nodes/types';
import { getText } from '@discord-react/intl';

type Opener = 'user' | 'window';

interface AccordionViewProps {
  node: AccordionNode;
  renderNode: RenderNode;
}

export const AccordionView = ({ node, renderNode }: AccordionViewProps) => {
  const { key, closedTitle, expandedTitle, items } = node;
  const isRequested = useWindowState((state) => state.accordionToOpen === key);
  const [isExpanded, setExpanded] = useState(isRequested);

  /** Who opened it, until its height is final. */
  const openerRef = useRef<Opener | null>(isRequested ? 'window' : null);
  const [isAnimated, setAnimated] = useState(!isRequested);

  // The window scrolls to something in it, which is easier without an animation.
  if (isRequested && !isExpanded) {
    setExpanded(true);
    setAnimated(false);
  }

  useEffect(() => {
    if (isRequested && openerRef.current !== 'window') {
      openerRef.current = 'window';
      reportAccordionOpen(key);
    }
  }, [isRequested, key]);

  const ref = useSettled(() => {
    const opener = openerRef.current;

    openerRef.current = null;

    if (opener === 'window') {
      setAnimated(true);
      reportAccordionOpen(key);
    } else if (opener === 'user') {
      navigate(key, { isPageAnimated: true, block: 'nearest' });
    }
  });

  return (
    <Expandable
      ref={ref}
      title={getText(isExpanded ? expandedTitle : closedTitle)}
      description={node.useDescription()}
      isExpanded={isExpanded}
      isAnimated={isAnimated}
      onExpandedChange={(next) => {
        openerRef.current = next ? 'user' : null;
        setExpanded(next);
      }}
    >
      {items.map(renderNode)}
    </Expandable>
  );
};
