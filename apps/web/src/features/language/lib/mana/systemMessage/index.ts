import type { SystemMessageI18n } from 'discord-mana';
import { createChannelText } from './channel';
import { createJoinText } from './joins';
import { createPeopleText } from './people';
import { createServerText } from './server';
import { createServerSpaceText } from './serverSpace';

export const createSystemMessageText = (): SystemMessageI18n => ({
  ...createPeopleText(),
  ...createChannelText(),
  ...createJoinText(),
  ...createServerText(),
  ...createServerSpaceText(),
});
