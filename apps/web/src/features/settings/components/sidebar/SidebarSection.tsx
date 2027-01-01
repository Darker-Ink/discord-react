import { Heading, HiddenVisually, ListNavigatorItem } from 'discord-mana';
import { useId } from 'react';
import type { PageNode, SectionNode } from '@/features/settings/lib/nodes/types';
import { SidebarItem } from './SidebarItem';
import styles from './SidebarSection.module.css';

interface SidebarSectionProps {
  section: SectionNode;
}

/** The pages above the search, which the arrow keys skip. */
export const PinnedSection = ({ section }: SidebarSectionProps) => (
  <div className={styles.section}>
    <ul className={styles.pages}>
      {section.items.map((page) => (
        <SidebarItem key={page.key} page={page as PageNode} />
      ))}
    </ul>
  </div>
);

export const SidebarSection = ({ section }: SidebarSectionProps) => {
  const titleId = useId();
  const title = section.useTitle();

  return (
    <li className={styles.section} aria-labelledby={titleId}>
      {section.isTitleHidden ? (
        <HiddenVisually>
          <Heading id={titleId} variant="heading-xs/medium">
            {title}
          </Heading>
        </HiddenVisually>
      ) : (
        <Heading id={titleId} variant="heading-xs/medium" color="text-muted" className={styles.title}>
          {title}
        </Heading>
      )}

      <ul className={styles.pages}>
        {section.items.map((page) => (
          <ListNavigatorItem key={page.key} id={page.key}>
            {(itemProps) => <SidebarItem page={page as PageNode} itemProps={itemProps} />}
          </ListNavigatorItem>
        ))}
      </ul>
    </li>
  );
};
