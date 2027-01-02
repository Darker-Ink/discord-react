import { getText } from '@discord/i18n';
import type { Setting, SettingsGroup } from '@discord/settings';
import { category, custom, select, slider, toggle } from '@/features/settings/lib/nodes/define';
import type { SettingsNode } from '@/features/settings/lib/nodes/types';
import { createTypedSetting } from './createTypedSetting';

const createSetting = (group: SettingsGroup, name: string, setting: Setting): SettingsNode | null => {
  if (setting.type === 'data') {
    return null;
  }

  const input = {
    key: `${group.id}/${name}`,
    title: setting.label,
    description: setting.description,
  };

  switch (setting.type) {
    case 'toggle':
      return toggle({
        ...input,
        useValue: () => group.use(name) as boolean,
        setValue: (value) => group.set(name, value),
      });

    case 'select':
      return select({
        ...input,
        useValue: () => group.use(name) as string,
        setValue: (value) => group.set(name, value),

        useOptions: () =>
          setting.options.map(({ value, label, image }) => ({
            id: value,
            value,
            label: getText(label),
            leading: image ? { type: 'image', src: image } : undefined,
          })),
      });

    case 'slider':
      return slider({
        ...input,
        min: setting.min,
        max: setting.max,
        useValue: () => group.use(name) as number,
        onChange: (value) => group.set(name, value),
        formatValue: (value) => `${Math.round(value)}${setting.unit ?? ''}`,
      });

    default:
      return custom({ ...input, Component: createTypedSetting(group, name, setting) });
  }
};

/** The settings that a feature or a plugin made with `defineSettings`. */
export const createGroupCategory = (group: SettingsGroup) => {
  const shown = Object.entries(group.settings).filter(([, setting]) => !setting.hidden);

  return category({
    key: `group/${group.id}`,
    title: group.title,
    description: group.description,
    items: shown.flatMap(([name, setting]) => createSetting(group, name, setting) ?? []),
  });
};
