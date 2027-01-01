import type { ReportMenu, ReportNode } from './reportMenu';

const createNode = (id: number, key: string, node: Partial<ReportNode>): ReportNode => ({
  id,
  key,
  children: [],
  elements: [],
  button: null,
  ...node,
});

const nodes = [
  createNode(1, 'ROOT', {
    header: 'What did this person do?',
    subheader: 'Pick what fits best. **Nobody** is told who reported them.',
    children: [
      ['Posted spam', 2],
      ['Was mean to someone', 3],
      ['Something else', 4],
    ],
    elements: [
      {
        type: 'external_link',
        name: 'rules',
        data: { url: 'https://example.com', link_text: 'What happens to a report', is_localized: true },
      },
    ],
  }),
  createNode(2, 'SPAM', {
    header: 'What kind of spam?',
    elements: [
      {
        type: 'checkbox',
        name: 'spam_kinds',
        should_submit_data: true,
        data: [
          ['links', 'Suspicious links', 'Fake gifts, scams and the like'],
          ['repeats', 'The same message over and over'],
        ],
      },
    ],
    button: { type: 'next', target: 5 },
  }),
  createNode(3, 'MEAN', {
    header: 'Who was it about?',
    elements: [
      {
        type: 'radio_group',
        name: 'target',
        should_submit_data: true,
        data: {
          title: 'It was about',
          options: [
            { value: 'me', label: 'Me' },
            { value: 'other', label: 'Someone else' },
          ],
        },
      },
      {
        type: 'inline_notice',
        name: 'support',
        data: {
          body: 'Sorry that happened to you.',
          notice_type: 'info',
          visible_when: { element_name: 'target', value: 'me' },
        },
      },
    ],
    button: { type: 'next', target: 5 },
  }),
  createNode(4, 'OTHER', {
    header: 'Tell us more',
    elements: [
      {
        type: 'country_select',
        name: 'country',
        should_submit_data: true,
        data: {
          title: 'Where do you live?',
          options: [
            { value: 'DE', label: 'Germany' },
            { value: 'AT', label: 'Austria' },
            { value: 'FR', label: 'France' },
            { value: 'NL', label: 'Netherlands' },
            { value: 'BE', label: 'Belgium' },
          ],
        },
      },
    ],
    button: { type: 'next', target: 5 },
  }),
  createNode(5, 'REPORT_SUBMIT', {
    header: 'Report summary',
    subheader: 'Check your report before you send it.',
    elements: [
      { type: 'message_preview', name: 'message_preview' },
      { type: 'user_preview', name: 'user_preview' },
      { type: 'breadcrumbs', name: 'breadcrumbs' },
    ],
    button: { type: 'submit', target: null },
  }),
  createNode(6, 'SUCCESS', {
    header: 'Report sent',
    subheader: 'Thanks for looking out for everyone.',
    elements: [
      { type: 'success', name: 'success' },
      { type: 'ignore_users', name: 'ignore_users' },
      { type: 'block_users', name: 'block_users' },
      { type: 'delete_message', name: 'delete_message' },
    ],
    button: { type: 'done', target: null },
  }),
  createNode(7, 'FAIL', { header: 'Something went wrong', button: { type: 'done', target: null } }),
];

/** Made up. The real ones come from Discord. */
export const sampleReportMenu: ReportMenu = {
  name: 'message',
  variant: '1',
  version: '1.0',
  language: 'en',
  root_node_id: 1,
  success_node_id: 6,
  fail_node_id: 7,
  nodes: Object.fromEntries(nodes.map((node) => [node.id, node])),
};

/** The same menu, opened at another step. */
export const startSampleAt = (nodeId: number): ReportMenu => ({ ...sampleReportMenu, root_node_id: nodeId });
