import { defineMessages } from '@discord/intl';

export const meta = { translationsPath: './server-guide' };

export default defineMessages({
  EDIT_IMAGE: 'Edit Image',
  GUILD_HOME_RESOURCES: 'Resources',
  GUILD_ONBOARDING_NEW_MEMBER_PROGRESS_BAR_COUNTER: '$[{completed}](numberHook) of $[{total}](numberHook)',
  GUILD_ONBOARDING_NEW_MEMBER_PROGRESS_BAR_GET_STARTED: 'Get Started',
  GUILD_SETTINGS_ONBOARDING_RULES_ACTION: 'Read the rules',
  IN_CHANNEL: 'in {channelName}',
  MEMBER_ACTIONS_NEXT_STEP: 'Next: {step}',
  MEMBER_ACTION_CHAT: 'Send a message',
  MEMBER_ACTION_COMPLETE_MODAL_TEXT_WITH_COUNT: "You've explored {count} starter channels, great job!",
  ONBOARDING_ACTION_COMPLETED: 'completed',
  ONBOARDING_ACTION_LABEL: '{title}, {status}',
  ONBOARDING_ACTION_NOT_COMPLETED: 'not completed',
});
