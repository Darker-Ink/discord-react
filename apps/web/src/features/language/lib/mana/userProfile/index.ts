import type { UserProfileI18n } from 'discord-mana';
import { createActionsText } from './actions';
import { createActivityText } from './activity';
import { createProfileText } from './profile';
import { createWidgetsText } from './widgets';

export const createUserProfileText = (): UserProfileI18n => ({
  ...createProfileText(),
  ...createActionsText(),
  ...createActivityText(),
  ...createWidgetsText(),
});
