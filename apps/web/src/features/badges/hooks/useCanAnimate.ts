import { AccessibilityPreferencesContext } from 'discord-mana';
import { useContext } from 'react';

export const useCanAnimate = () => !useContext(AccessibilityPreferencesContext).reducedMotion.enabled;
