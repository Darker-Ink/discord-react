import type { InlineNoticeType } from 'discord-mana';

/** What the server sends for `GET /reporting/menu/<name>`: the steps of a report, linked by their ids. */
export interface ReportMenu {
  name: string;
  variant: string;
  version: string;
  language: string | null;
  root_node_id: number;
  success_node_id: number;
  fail_node_id: number;
  nodes: Record<string, ReportNode>;
}

export interface ReportNode {
  id: number;
  key: string;
  header?: string | null;
  subheader?: string | null;
  info?: string | null;

  /** The text of each choice and the step it leads to. */
  children: [text: string, nodeId: number][];

  elements: ReportElement[];
  button: ReportButton | null;

  /** Reports as soon as the step is shown, before the person is done with it. */
  is_auto_submit?: boolean;
}

export type ReportButton = { type: 'next'; target: number } | { type: 'submit' | 'done' | 'cancel'; target: null };

interface ElementBase {
  name: string;

  /** Has to be filled in, and goes with the report. */
  should_submit_data?: boolean;
}

interface Choice {
  id?: string;
  value: string;
  label: string;
}

export interface TextElement extends ElementBase {
  type: 'text';
  data: { header?: string | null; body?: string | null; is_localized: boolean };
}

export interface CheckboxElement extends ElementBase {
  type: 'checkbox';
  data: [value: string, label: string, description?: string | null, checkedByDefault?: boolean][];
  require_all_options?: boolean;
}

export interface ChoiceElement extends ElementBase {
  type: 'radio_group' | 'dropdown' | 'country_select';
  data: { title?: string; options: Choice[] };
}

export interface FreeTextElement extends ElementBase {
  type: 'free_text';

  data: {
    title?: string | null;
    subtitle?: string | null;
    description?: string | null;
    placeholder?: string;
    rows?: number;
    character_limit?: number;
    pattern?: string;
  };
}

export interface NoticeElement extends ElementBase {
  type: 'inline_notice';

  data: {
    body: string;
    notice_type: InlineNoticeType;
    visible_when?: { element_name?: string; element_type?: string; value: string } | null;
  };
}

export interface InfoRowsElement extends ElementBase {
  type: 'info_rows';

  data: {
    header: string;
    rows: { icon: string; title: string; description: string }[];
    footer: string;
    is_localized: boolean;
  };
}

export interface HotlineElement extends ElementBase {
  type: 'text_line_resource';
  data: { title: string; body: string; sms: string; is_localized: boolean };
}

export interface LinkElement extends ElementBase {
  type: 'external_link';

  data: {
    url: string;
    link_text: string;
    link_description?: string | null;
    is_header_hidden?: boolean;
    is_localized: boolean;
  };
}

/** These only say that something should be shown. What's in it depends on what's reported. */
export interface PlainElement extends ElementBase {
  type:
    | 'success'
    | 'skip'
    | 'breadcrumbs'
    | 'message_preview'
    | 'user_preview'
    | 'guild_preview'
    | 'channel_preview'
    | 'guild_scheduled_event_preview'
    | 'app_preview'
    | 'ignore_users'
    | 'block_users'
    | 'mute_users'
    | 'delete_message'
    | 'leave_guild';

  data?: unknown;
}

export type ReportElement =
  | TextElement
  | CheckboxElement
  | ChoiceElement
  | FreeTextElement
  | NoticeElement
  | InfoRowsElement
  | HotlineElement
  | LinkElement
  | PlainElement;

export const findElement = <Type extends ReportElement['type']>(node: ReportNode, type: Type) => {
  return node.elements.find((element): element is Extract<ReportElement, { type: Type }> => element.type === type);
};

export const isChoiceElement = (element: ReportElement): element is ChoiceElement => {
  return ['radio_group', 'dropdown', 'country_select'].includes(element.type);
};

/** In the order they come up, so that the slides move the right way. */
export const getOrderedNodes = ({ nodes, root_node_id, success_node_id, fail_node_id }: ReportMenu) => {
  const edges = [root_node_id, success_node_id, fail_node_id];
  const steps = Object.values(nodes).filter(({ id }) => !edges.includes(id));

  const isLast = ({ button }: ReportNode) => button?.type === 'submit';
  const ordered = [nodes[root_node_id], ...steps.filter((node) => !isLast(node)), ...steps.filter(isLast)];

  return [...new Set([...ordered, nodes[success_node_id], nodes[fail_node_id]])].filter(Boolean);
};
