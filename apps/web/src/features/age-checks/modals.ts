import { defineModal } from '@/features/modals';

/** Only one of them is open at a time. */
const GATE_OPTIONS = { modalKey: 'age-gate' };

export const ageCheckModals = {
  birthday: defineModal(
    () => import('./components/BirthdayModal').then((module) => module.BirthdayModal),
    GATE_OPTIONS,
  ),

  noAccess: defineModal(
    () => import('./components/NoAccessModal').then((module) => module.NoAccessModal),
    GATE_OPTIONS,
  ),

  /** The ways to show how old the user is. */
  ageCheck: defineModal(() => import('./components/AgeCheckModal').then((module) => module.AgeCheckModal)),
};
