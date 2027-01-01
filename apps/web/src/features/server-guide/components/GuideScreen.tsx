import type { Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { HeaderBar, HiddenVisually, ScrollerAuto, SignPostIcon } from 'discord-mana';
import { useEffect } from 'react';
import { useGuide } from '@/features/server-guide/hooks/useGuide';
import { useGuideAccess } from '@/features/server-guide/hooks/useGuideAccess';
import { useGuideLayout } from '@/features/server-guide/hooks/useGuideLayout';
import { openDefaultChannel } from '@/features/server-guide/lib/openDefaultChannel';
import { closeResource } from '@/features/server-guide/lib/resourcePanel';
import { useGuild } from '@/shared/hooks/useEntities';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { client } from '@/shared/lib/client';
import styles from './GuideScreen.module.css';
import { GuideSidebar } from './GuideSidebar';
import { GuideHeader } from './header/GuideHeader';
import { ResourceList } from './resources/ResourceList';
import { ResourcePanel } from './resources/ResourcePanel';
import { TaskList } from './tasks/TaskList';
import { WelcomeMessage } from './WelcomeMessage';

const Guide = ({ guild, isNew }: { guild: Guild; isNew: boolean }) => {
  const { isLoaded, resources } = useGuide(guild.id);
  const { hasPanel, hasSidebar, isNarrow } = useGuideLayout();
  const title = intl.string(t.SERVER_GUIDE);

  // The tasks aren't for everyone, and there's nothing else.
  const isEmpty = !isNew && resources.length === 0;

  usePageTitle({ location: guild.name, subsection: title });

  useEffect(() => void client.onboarding.loadServerGuide(guild.id), [guild.id]);
  useEffect(() => closeResource, [guild.id]);

  useEffect(() => {
    if (isLoaded && isEmpty) {
      openDefaultChannel(guild.id);
    }
  }, [isLoaded, isEmpty, guild.id]);

  if (isEmpty) {
    return null;
  }

  return (
    <>
      <main className={clsx(styles.screen, hasPanel && styles.withPanel)} aria-label={title}>
        <HeaderBar className={styles.header}>
          <HeaderBar.Icon icon={SignPostIcon} aria-hidden />

          <HeaderBar.Title>
            <HiddenVisually>{guild.name}</HiddenVisually>
            {title}
          </HeaderBar.Title>
        </HeaderBar>

        <ScrollerAuto className={styles.scroller}>
          <div className={styles.page}>
            <GuideHeader guild={guild} isNarrow={isNarrow} />
          </div>

          <div className={clsx(styles.page, styles.columns)}>
            <div className={styles.content}>
              {isNew && <WelcomeMessage guildId={guild.id} />}
              {isNew && <TaskList guildId={guild.id} />}
              {(!isNew || !hasSidebar) && <ResourceList guildId={guild.id} />}
            </div>

            {hasSidebar && <GuideSidebar guildId={guild.id} hasResources={isNew} />}
          </div>
        </ScrollerAuto>
      </main>

      {hasPanel && <ResourcePanel guildId={guild.id} />}
    </>
  );
};

/** The page that shows new members around, with what everyone should find again. */
export const GuideScreen = ({ guildId }: { guildId: string }) => {
  const guild = useGuild(guildId);
  const { isNew, canOpen } = useGuideAccess(guildId);

  useEffect(() => {
    if (!canOpen) {
      openDefaultChannel(guildId);
    }
  }, [canOpen, guildId]);

  return guild && canOpen ? <Guide guild={guild} isNew={isNew} /> : null;
};
