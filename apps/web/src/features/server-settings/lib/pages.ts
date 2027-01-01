import type { LayerPage } from '@/features/settings';
import { accessChanges } from '@/features/server-settings/pages/access/AccessBar';
import { AccessPage } from '@/features/server-settings/pages/access/AccessPage';
import { accessDraft } from '@/features/server-settings/pages/access/lib/accessValues';
import { AuditLogPage } from '@/features/server-settings/pages/audit-log/AuditLogPage';
import { autoModChanges, autoModInSafetyChanges } from '@/features/server-settings/pages/automod/AutoModBar';
import { AutoModPage } from '@/features/server-settings/pages/automod/AutoModPage';
import { closeRule } from '@/features/server-settings/pages/automod/lib/ruleEditor';
import { BansPage } from '@/features/server-settings/pages/bans/BansPage';
import { boostPerksChanges } from '@/features/server-settings/pages/boost-perks/BoostPerksBar';
import { BoostPerksPage } from '@/features/server-settings/pages/boost-perks/BoostPerksPage';
import { boostPerksDraft, vanityUrlDraft } from '@/features/server-settings/pages/boost-perks/lib/boostPerksValues';
import { communityChanges } from '@/features/server-settings/pages/community/CommunityBar';
import { CommunityPage } from '@/features/server-settings/pages/community/CommunityPage';
import { communityDraft } from '@/features/server-settings/pages/community/lib/communityValues';
import { EmojiPage } from '@/features/server-settings/pages/emoji/EmojiPage';
import { EngagementPage } from '@/features/server-settings/pages/engagement/EngagementPage';
import { engagementChanges } from '@/features/server-settings/pages/engagement/EngagementBar';
import { engagementDraft, widgetDraft } from '@/features/server-settings/pages/engagement/lib/engagementValues';
import { integrationsChanges, IntegrationsPage } from '@/features/server-settings/pages/integrations/IntegrationsPage';
import { resetIntegrations } from '@/features/server-settings/pages/integrations/lib/integrationsView';
import { InvitesPage } from '@/features/server-settings/pages/invites/InvitesPage';
import { MembersPage } from '@/features/server-settings/pages/members/MembersPage';
import { InsightsPage } from '@/features/server-settings/pages/insights/InsightsPage';
import { resetOnboarding } from '@/features/server-settings/pages/onboarding/lib/saveStep';
import { onboardingChanges } from '@/features/server-settings/pages/onboarding/OnboardingBar';
import { OnboardingPage } from '@/features/server-settings/pages/onboarding/OnboardingPage';
import { ProfilePage } from '@/features/server-settings/pages/profile/ProfilePage';
import { profileChanges } from '@/features/server-settings/pages/profile/ProfileBar';
import { profileDraft } from '@/features/server-settings/pages/profile/lib/profileValues';
import { resetRoles } from '@/features/server-settings/pages/roles/lib/rolesDraft';
import { rolesChanges } from '@/features/server-settings/pages/roles/RolesBar';
import { RolesPage } from '@/features/server-settings/pages/roles/RolesPage';
import { SafetyPage } from '@/features/server-settings/pages/safety/SafetyPage';
import { SoundboardPage } from '@/features/server-settings/pages/soundboard/SoundboardPage';
import { StickersPage } from '@/features/server-settings/pages/stickers/StickersPage';
import { tagDraft } from '@/features/server-settings/pages/tag/lib/tagValues';
import { tagChanges } from '@/features/server-settings/pages/tag/TagBar';
import { TagPage } from '@/features/server-settings/pages/tag/TagPage';
import { templateDraft } from '@/features/server-settings/pages/template/lib/templateDraft';
import { templateChanges } from '@/features/server-settings/pages/template/TemplateBar';
import { TemplatePage } from '@/features/server-settings/pages/template/TemplatePage';
import type { ServerPageKey } from './pageList';

type PageContent = Pick<LayerPage, 'Component' | 'layout' | 'unsavedChanges'>;

/** The ones that exist so far. The others don't show. */
export const PAGE_CONTENTS: Partial<Record<ServerPageKey, PageContent>> = {
  profile: { Component: ProfilePage, layout: 'full', unsavedChanges: profileChanges },
  tag: { Component: TagPage, unsavedChanges: tagChanges },
  engagement: { Component: EngagementPage, unsavedChanges: engagementChanges },
  'boost-perks': { Component: BoostPerksPage, unsavedChanges: boostPerksChanges },
  emoji: { Component: EmojiPage },
  stickers: { Component: StickersPage },
  soundboard: { Component: SoundboardPage },
  members: { Component: MembersPage, layout: 'custom' },
  roles: { Component: RolesPage, layout: 'custom', unsavedChanges: rolesChanges },
  invites: { Component: InvitesPage },
  access: { Component: AccessPage, unsavedChanges: accessChanges },
  integrations: { Component: IntegrationsPage, unsavedChanges: integrationsChanges },
  safety: { Component: SafetyPage, unsavedChanges: autoModInSafetyChanges },
  'audit-log': { Component: AuditLogPage, layout: 'custom' },
  bans: { Component: BansPage },
  automod: { Component: AutoModPage, unsavedChanges: autoModChanges },
  community: { Component: CommunityPage, unsavedChanges: communityChanges },
  onboarding: { Component: OnboardingPage, unsavedChanges: onboardingChanges },
  insights: { Component: InsightsPage },
  template: { Component: TemplatePage, unsavedChanges: templateChanges },
};

/** Changes that weren't saved are gone when the settings are opened again. */
export const resetDrafts = () => {
  resetRoles();
  profileDraft.reset();
  engagementDraft.reset();
  widgetDraft.reset();
  templateDraft.reset();
  accessDraft.reset();
  communityDraft.reset();
  resetOnboarding();
  tagDraft.reset();
  boostPerksDraft.reset();
  vanityUrlDraft.reset();
  resetIntegrations();
  closeRule();
};
