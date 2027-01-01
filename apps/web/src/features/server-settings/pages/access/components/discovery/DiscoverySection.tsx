import { Spinner } from 'discord-mana';
import { Fragment, useEffect } from 'react';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import { useDiscoveryStatus } from '@/features/server-settings/pages/access/hooks/useDiscoveryStatus';
import { loadDiscovery } from '@/features/server-settings/pages/access/lib/discovery';
import { RulesSection } from '@/features/server-settings/pages/access/components/RulesSection';
import { CategoryPart } from './CategoryPart';
import styles from './DiscoverySection.module.css';
import { ExpressionPart } from './ExpressionPart';
import { LanguagePart } from './LanguagePart';
import { PresentationPart } from './PresentationPart';
import { RequirementList } from './RequirementList';
import { TagsPart } from './TagsPart';

const RulesPart = () => (
  <div>
    <RulesSection />
  </div>
);

const PARTS = [PresentationPart, CategoryPart, TagsPart, ExpressionPart, LanguagePart, RulesPart];

/** What a server needs for Server Discovery, or how it shows there once it has all of that. */
export const DiscoverySection = () => {
  const { id } = useOpenGuild();
  const status = useDiscoveryStatus();

  useEffect(() => void loadDiscovery(id), [id]);

  if (!status) {
    return <Spinner />;
  }

  if (status === 'notReady' || status === 'removed') {
    return <RequirementList />;
  }

  return (
    <div className={styles.parts}>
      {PARTS.map((Part, index) => (
        <Fragment key={index}>
          {index > 0 && <div className={styles.divider} />}
          <Part />
        </Fragment>
      ))}
    </div>
  );
};
