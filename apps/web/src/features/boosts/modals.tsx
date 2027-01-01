import { defineModal } from '@/features/modals';

export const boostModals = {
  level: defineModal(() => import('./components/modals/LevelModal').then((module) => module.LevelModal)),
  perk: defineModal(() => import('./components/modals/PerkModal').then((module) => module.PerkModal)),
  badgePacks: defineModal(() => import('./components/modals/BadgePacksModal').then((module) => module.BadgePacksModal)),

  powerupEnabled: defineModal(() =>
    import('./components/modals/PowerupEnabledModal').then((module) => module.PowerupEnabledModal),
  ),

  disablePowerup: defineModal(() =>
    import('./components/modals/DisablePowerupModal').then((module) => module.DisablePowerupModal),
  ),

  pickBoostedServer: defineModal(() =>
    import('./components/apply/PickBoostedServerModal').then((module) => module.PickBoostedServerModal),
  ),

  applyBoosts: defineModal(() =>
    import('./components/apply/ApplyBoostsModal').then((module) => module.ApplyBoostsModal),
  ),
};
