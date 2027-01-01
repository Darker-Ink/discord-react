import { defineMessages } from '@discord/intl';

export const meta = { translationsPath: './onboarding' };

export default defineMessages({
  FINISH: 'Finish',
  MEMBER_VERIFICATION_MUST_READ_RULES: 'You must finish reading the rules to join.',
  MEMBER_VERIFICATION_READ_AGREE_RULES: 'By clicking "Finish", you have read and agreed to the Server Rules.',
  ONBOARDING_COVER_PRIVACY_POLICY:
    "Your responses will be treated in accordance with Discord's [Privacy Policy]({privacyLink})",
  ONBOARDING_COVER_WELCOME_SUBTITLE: "Let's customize your experience",
  ONBOARDING_ERROR_PAGE_HEADER: 'Welcome!',
  ONBOARDING_ERROR_PAGE_TEXT_REFRESH: 'You must complete onboarding to view this community.',
  ONBOARDING_HELP_TEXT_ADD_CHANNELS:
    'You will be added to {count, plural, =1 {$[{channel1}](itemHook).} =2 {$[{channel1}](itemHook) and $[{channel2}](itemHook).} other {$[{channel1}](itemHook), $[{channel2}](itemHook), and {extraCount, plural, one {# other} other {# others}}.}}',
  ONBOARDING_HELP_TEXT_ADD_ROLES:
    'You will receive the {count, plural, =1 {$[{role1}](itemHook) role.} =2 {$[{role1}](itemHook) and $[{role2}](itemHook) roles.} other {$[{role1}](itemHook), $[{role2}](itemHook), and {extraCount, plural, one {# other role} other {# other roles}}.}}',
  ONBOARDING_HELP_TEXT_ADD_ROLES_ALSO:
    'You will also receive the {count, plural, =1 {$[{role1}](itemHook) role.} =2 {$[{role1}](itemHook) and $[{role2}](itemHook) roles.} other {$[{role1}](itemHook), $[{role2}](itemHook), and {extraCount, plural, one {# other role} other {# other roles}}.}}',
  ONBOARDING_OPTION_ROLE_COUNTS: '**+{memberCount}** people in common',
  ONBOARDING_PROMPT_REQUIRED_LABEL: 'Required',
  ONBOARDING_QUESTION_COUNT: 'Question {currentQuestion, number} of {questionCount, number}',
  ONBOARDING_REQUIRED_QUESTION: 'This is a required question.',
  ONBOARDING_RULES_STEP: 'One last step!',
  ONBOARDING_RULES_TITLE: 'Read & Agree to Server Rules',
  START_ONBOARDING: 'Start Onboarding',
  WELCOME_CTA_TITLE_MOBILE: 'Welcome to {guildName}',
});
