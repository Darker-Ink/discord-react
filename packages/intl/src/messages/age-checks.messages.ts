import { defineMessages } from '@discord/intl';

export const meta = { translationsPath: './age-checks' };

export default defineMessages({
  AGE_ASSURANCE_CHOSE_ANOTHER_METHOD_LABEL: 'Choose another method',
  AGE_ASSURANCE_RELOAD_LABEL: 'Reload',
  AGE_GATE_AGE_VERIFIED_BODY: 'Thank you for verifying your age. This helps us to keep Discord safe.',
  AGE_GATE_CONFIRM_BUTTON: 'Confirm age',
  AGE_GATE_CONFIRM_GO_BACK: 'Go back',
  AGE_GATE_CONFIRM_HEADER:
    "You submitted that you're {age, plural, one {# year old} other {# years old}}. Is that correct?",
  AGE_GATE_EXISTING_HEADER: 'Help us keep Discord safe',
  AGE_GATE_GO_BACK: 'Go back',
  AGE_GATE_NSFW_BODY:
    'We use age groups to determine access to specific experiences. We will only ask you for this once. [Why do I need to provide my birthday?]({helpURL})',
  AGE_GATE_NSFW_DESCRIPTION: 'This channel contains adult content marked as age-restricted. Do you wish to proceed?',
  AGE_GATE_NSFW_SERVER_DESCRIPTION:
    'This server contains sensitive content marked as age-restricted. Do you wish to proceed?',
  AGE_GATE_NSFW_SERVER_UNDERAGE_BODY:
    'You must be over legal age in order to view age-restricted servers. Learn more about our [age verification process here]({helpURL}).',
  AGE_GATE_NSFW_SERVER_UNDERAGE_HEADER: 'You do not have access to this age-restricted server',
  AGE_GATE_NSFW_UNDERAGE_BODY:
    'You need to be 18 or older in order to view age-restricted channels on Discord. [View our help article]({helpURL}) on age verification.',
  AGE_GATE_NSFW_UNDERAGE_HEADER: "Sorry, you're not old enough to view this age-restricted channel",
  AGE_GATE_SUBMIT: 'Submit',
  AGE_GATE_UNDERAGE_BACK_TO_LOGIN: 'Back to Login',
  AGE_GATE_UNDERAGE_EXISTING_BODY_V2:
    '{underageMessage} You have **{days, plural, one {# day} other {# days}}** to verify your age before your account will be deleted.',
  AGE_GATE_UNDERAGE_EXISTING_HEADER: 'Discord is for ages 13 and up',
  AGE_GATE_YOUR_BIRTHDAY: 'Your birthday',
  AGE_VERIFICATION_A11Y_LABEL: 'Age verification',
  EXPRESSIVE_V2_GET_STARTED_DESCRIPTION_ALT:
    'If confirmed as an adult (18+), you will have access to age-restricted content and settings. Need help? See [how to confirm](handleOnHelpUrlHook).',
  EXPRESSIVE_V2_GET_STARTED_HEADER: 'Confirm your age group',
  GO_BACK: 'Go Back',
  METHODS_LOAD_ERROR: 'Something went wrong loading verification methods. Please try again.',
  METHOD_NO_LONGER_AVAILABLE: 'This method is no longer available.',
  NO_METHODS_AVAILABLE: 'No age verification methods available. Please check again shortly.',
  NO_METHODS_AVAILABLE_RELOAD_LABEL: 'Reload',
  NO_THANKS: 'No thanks',
  NSFW_ACCEPT: 'Continue',
  NSFW_GUILD_HEADER: 'Age-restricted server',
  NSFW_SERVER_TITLE: 'Age-Restricted Server',
  NSFW_TITLE: 'Age-Restricted Channel',
  TIGGER_PAWTECT_GENERIC_ERROR: 'Oops, something went wrong',
  TIGGER_PAWTECT_GUILD_CONFIRMATION_DESCRIPTION_SERVER_V2:
    'This server is marked as age-restricted. It may contain sensitive content. Do you want to confirm your age group to access this server?',
  TIGGER_PAWTECT_GUILD_CONFIRMATION_DESCRIPTION_V2:
    'This channel is marked as age-restricted because it contains adult content. Do you want to confirm your age group to access this channel?',
  TIGGER_PAWTECT_GUILD_CONFIRMATION_DESCRIPTION_VERIFIED_SERVER_V2:
    "This server contains sensitive content marked as age-restricted. We determined you're in the **teen** age group. If we made a mistake, you can update your age.",
  TIGGER_PAWTECT_GUILD_CONFIRMATION_DESCRIPTION_VERIFIED_V2:
    "This channel contains adult content marked as age-restricted. We determined you're in the **teen** age group. If we made a mistake, you can update your age.",
  TIGGER_PAWTECT_GUILD_CONFIRMATION_REVERIFY_V2: 'Update Age',
  TIGGER_PAWTECT_GUILD_CONFIRMATION_V2: 'Confirm Age',
  USER_SETTINGS_UPDATE_FAILURE:
    'Your username is invalid or contains invalid characters. You must update your username before you can change other user settings.',
});
