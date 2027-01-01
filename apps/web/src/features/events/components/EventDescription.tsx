import clsx from 'clsx';
import { Markdown, markupStyles } from 'discord-mana';
import { ResolversProvider } from '@/shared/components/ResolversProvider';
import { useResolvers } from '@/shared/hooks/useResolvers';
import styles from './EventDescription.module.css';

interface EventDescriptionProps {
  text: string;
  guildId: string;

  /** Cuts it off after four lines. */
  truncate?: boolean;

  className?: string;
}

export const EventDescription = ({ text, guildId, truncate, className }: EventDescriptionProps) => (
  <ResolversProvider resolvers={useResolvers(guildId)}>
    <div className={clsx(markupStyles.markup, styles.description, { [styles.truncated]: truncate }, className)}>
      <Markdown
        content={text}
        preset="guildEvent"
        context={{ guildId, allowLinks: true, allowHeading: true, allowList: true }}
      />
    </div>
  </ResolversProvider>
);
