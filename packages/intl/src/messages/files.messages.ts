import { defineMessages } from '@discord/intl';

export const meta = { translationsPath: './files' };

export default defineMessages({
  PREVIEW_BYTES_LEFT: '({formattedBytes} left)',
  PREVIEW_CHANGE_LANGUAGE: 'Change language',
  PREVIEW_CONTROLS_LABEL: 'Plaintext file preview controls',
  PREVIEW_LINES_LEFT: '({lines, plural, one {# line} other {# lines}} left)',
  PREVIEW_MODAL_LABEL: 'Plaintext file previews',
  PREVIEW_NUM_LINES: '{lines, plural, one {# line} other {# lines}}',
  PREVIEW_NUM_LINES_AT_LEAST: 'More than {lines, plural, one {# line} other {# lines}}',
  PREVIEW_RENDER_MARKDOWN: 'Render Markdown',
  PREVIEW_SEARCH_LANGUAGE_PLACEHOLDER: 'Search languages',
  PREVIEW_WHOLE_FILE: 'View whole file',
  PREVIEW_WRAP: 'Wrap Text',
});
