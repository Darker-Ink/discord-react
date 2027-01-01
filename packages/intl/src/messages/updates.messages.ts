import { defineMessages } from '@discord/intl';

export const meta = { translationsPath: './updates' };

export default defineMessages({
  UPDATE_AVAILABLE: 'Downloading Update',
  UPDATE_DOWNLOADED: 'Update Ready!',
  UPDATE_DURING_CALL_BODY:
    "Updating Discord while in a voice channel will cause you to leave briefly. You're probably going to update anyway but, you know, just warning you.",
  UPDATE_DURING_CALL_CONTINUE: 'Update anyway!',
  UPDATE_DURING_CALL_TITLE: 'Briefly leave voice?',
});
