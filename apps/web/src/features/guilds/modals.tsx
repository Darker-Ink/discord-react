import { defineModal } from '@/features/modals';
import { applicationConfirms } from './lib/applicationConfirms';
import { guildConfirms } from './lib/guildConfirms';

export const guildModals = {
  ...guildConfirms,
  ...applicationConfirms,

  createServer: defineModal(() => import('./components/CreateServerModal').then((module) => module.CreateServerModal)),

  useTemplate: defineModal(() => import('./components/UseTemplateModal').then((module) => module.UseTemplateModal)),

  folderSettings: defineModal(() =>
    import('./components/FolderSettingsModal').then((module) => module.FolderSettingsModal),
  ),

  privacySettings: defineModal(() =>
    import('./components/PrivacySettingsModal').then((module) => module.PrivacySettingsModal),
  ),

  notificationSettings: defineModal(() =>
    import('./components/NotificationSettingsModal').then((module) => module.NotificationSettingsModal),
  ),

  welcomeScreen: defineModal(() =>
    import('./components/WelcomeScreenModal').then((module) => module.WelcomeScreenModal),
  ),

  securityActions: defineModal(() =>
    import('./components/SecurityActionsModal').then((module) => module.SecurityActionsModal),
  ),

  reportRaid: defineModal(() => import('./components/ReportRaidModal').then((module) => module.ReportRaidModal)),
  resolveRaid: defineModal(() => import('./components/ResolveRaidModal').then((module) => module.ResolveRaidModal)),

  requiredPermissions: defineModal(() =>
    import('./components/RequiredPermissionsModal').then((module) => module.RequiredPermissionsModal),
  ),

  adoptTag: defineModal(() => import('./components/AdoptTagModal').then((module) => module.AdoptTagModal)),
  linkedRoles: defineModal(() => import('./components/LinkedRolesModal').then((module) => module.LinkedRolesModal)),
  application: defineModal(() => import('./components/ApplicationModal').then((module) => module.ApplicationModal)),

  applicationDenied: defineModal(() =>
    import('./components/ApplicationDeniedModal').then((module) => module.ApplicationDeniedModal),
  ),

  rejectApplication: defineModal(() =>
    import('./components/RejectApplicationModal').then((module) => module.RejectApplicationModal),
  ),

  pendingApplications: defineModal(() =>
    import('./components/PendingApplicationsModal').then((module) => module.PendingApplicationsModal),
  ),

  editApplication: defineModal(() =>
    import('./components/EditApplicationModal').then((module) => module.EditApplicationModal),
  ),

  serverRules: defineModal(() => import('./components/ServerRulesModal').then((module) => module.ServerRulesModal)),

  verificationLevel: defineModal(() =>
    import('./components/VerificationLevelModal').then((module) => module.VerificationLevelModal),
  ),

  discoveryRules: defineModal(() =>
    import('./components/DiscoveryRulesModal').then((module) => module.DiscoveryRulesModal),
  ),
};
