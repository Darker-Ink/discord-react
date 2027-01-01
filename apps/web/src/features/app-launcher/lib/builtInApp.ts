import { intl, t } from '@discord/i18n';
import { BuiltInSectionId } from 'discord-mana';
import type { LauncherApp } from './types';

export const isBuiltIn = ({ id }: Pick<LauncherApp, 'id'>) => id === BuiltInSectionId.BUILT_IN;

/** Discord's own commands, in the language of the moment. */
export const getBuiltInApp = (): LauncherApp => ({
  id: BuiltInSectionId.BUILT_IN,
  name: intl.string(t.APP_LAUNCHER_BUILT_IN_SECTION_NAME),
  description: intl.string(t.APP_LAUNCHER_BUILT_IN_SECTION_DESCRIPTION),
  icon: null,
});
