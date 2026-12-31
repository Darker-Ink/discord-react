import {
  findElement,
  isChoiceElement,
  type FreeTextElement,
  type NoticeElement,
  type ReportElement,
  type ReportNode,
} from './reportMenu';

export interface ReportAnswers {
  /** The labels of the checked boxes by their values. */
  checked: Record<string, string>;

  /** Everything else, by the name of its element. */
  values: Record<string, string>;
}

/** One step that's done. */
export interface ReportStep {
  nodeId: number;

  /** The text of the choice that was made there, if it had any. */
  choice?: string;

  answers: ReportAnswers;
}

export const getInitialAnswers = (node: ReportNode): ReportAnswers => {
  const boxes = findElement(node, 'checkbox')?.data ?? [];
  const checked = boxes.filter(([, , , checkedByDefault]) => checkedByDefault).map(([value, label]) => [value, label]);

  return { checked: Object.fromEntries(checked), values: {} };
};

export const isValidText = ({ data: { pattern } }: FreeTextElement, text: string) => {
  return !pattern || new RegExp(pattern).test(text);
};

const isFilledIn = (element: ReportElement, { checked, values }: ReportAnswers) => {
  const isOptional = !element.should_submit_data;

  if (element.type === 'checkbox') {
    const hasAll = !element.require_all_options || element.data.every(([value]) => value in checked);

    return hasAll && (isOptional || Object.keys(checked).length > 0);
  }

  const value = values[element.name] ?? '';

  if (element.type === 'free_text') {
    return value === '' ? isOptional : isValidText(element, value);
  }

  return !isChoiceElement(element) || isOptional || value !== '';
};

/** Whether everything that has to be filled in is. */
export const isComplete = (node: ReportNode, answers: ReportAnswers) => {
  return node.elements.every((element) => isFilledIn(element, answers));
};

/** Some notices belong to one answer. */
export const isNoticeVisible = (node: ReportNode, notice: NoticeElement, { values }: ReportAnswers) => {
  const condition = notice.data.visible_when;

  if (!condition) {
    return true;
  }

  const element = node.elements.find(({ name, type }) => {
    return condition.element_name ? name === condition.element_name : type === condition.element_type;
  });

  return element !== undefined && values[element.name] === condition.value;
};
