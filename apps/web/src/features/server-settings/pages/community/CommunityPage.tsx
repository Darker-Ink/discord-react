import { GuildFeature } from '@discord/core';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import { CommunityIntro } from './components/CommunityIntro';
import { CommunityOverview } from './components/CommunityOverview';
import { communityDraft } from './lib/communityValues';

export const CommunityPage = () => {
  const guild = useOpenGuild();
  const values = communityDraft.useValues(guild);

  return values.features.includes(GuildFeature.Community) ? (
    <CommunityOverview guild={guild} values={values} />
  ) : (
    <CommunityIntro guild={guild} />
  );
};
