import { t } from '@discord-react/intl';
import { AccessibilityIcon } from 'discord-mana';
import { page } from '@/features/settings/lib/nodes/define';
import { AccessibilityPreview } from './components/AccessibilityPreview';
import { audioCategory } from './lib/audio';
import { colorCategory } from './lib/color';
import { densityCategory } from './lib/density';
import { motionCategory } from './lib/motion';
import { textCategory } from './lib/text';

export const accessibilityPage = page({
  key: 'accessibility_panel',
  title: t.ACCESSIBILITY,
  icon: AccessibilityIcon,
  header: { Component: AccessibilityPreview, isSticky: true },
  items: [textCategory, densityCategory, colorCategory, motionCategory, audioCategory],
});
