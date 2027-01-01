import { getText, type TextSource } from '@discord-react/intl';
import type {
  AccordionInput,
  AccordionNode,
  ButtonInput,
  ButtonNode,
  CardInput,
  CardNode,
  CategoryInput,
  CategoryNode,
  CustomInput,
  CustomNode,
  FieldSetInput,
  FieldSetNode,
  GroupInput,
  InfoNode,
  LinkInput,
  LinkNode,
  ListInput,
  ListNode,
  MultiSelectInput,
  MultiSelectNode,
  NestedPageInput,
  NestedPageNode,
  NodeInput,
  PageInput,
  PageNode,
  RadioInput,
  RadioNode,
  RelatedNode,
  RootNode,
  RowInput,
  SectionInput,
  SectionNode,
  SelectInput,
  SelectNode,
  SettingsNode,
  SliderInput,
  SliderNode,
  SplitNode,
  ToggleInput,
  ToggleNode,
} from './types';

const showNothing = () => undefined;

const isAlwaysShown = () => true;

const createTextHook = (source: TextSource | undefined) => (source ? () => getText(source) : showNothing);

/** Fills in what was left out, so that whoever shows a setting can always call its hooks. */
const defineNode = <Node extends SettingsNode>(kind: Node['kind'], input: NodeInput): Node => {
  const { title, useTitle, description, useDescription, ...rest } = input;

  return {
    useIsShown: isAlwaysShown,
    ...rest,
    kind,
    hasTitle: Boolean(title ?? useTitle),
    useTitle: useTitle ?? createTextHook(title),
    useDescription: useDescription ?? createTextHook(description),
  } as unknown as Node;
};

/** A switch. Use `accountSetting` or `deviceSetting` for where its value is kept. */
export const toggle = (input: ToggleInput) => defineNode<ToggleNode>('toggle', input);

export const slider = (input: SliderInput) => defineNode<SliderNode>('slider', input);

export const radio = <Value extends string | number>(input: RadioInput<Value>) => {
  return defineNode<RadioNode>('radio', input);
};

export const select = <Value extends string | number>(input: SelectInput<Value>) => {
  return defineNode<SelectNode>('select', input);
};

export const multiSelect = <Value extends string | number>(input: MultiSelectInput<Value>) => {
  return defineNode<MultiSelectNode>('multiSelect', input);
};

/** A row with a title and a button. */
export const button = (input: ButtonInput) => defineNode<ButtonNode>('button', input);

/** A row that only says something. */
export const info = (input: RowInput) => defineNode<InfoNode>('info', input);

/** A row that goes to another setting. */
export const link = (input: LinkInput) => defineNode<LinkNode>('link', input);

/** Anything else. */
export const custom = (input: CustomInput) => defineNode<CustomNode>('custom', input);

/** Settings under a small title. */
export const fieldSet = (input: FieldSetInput) => defineNode<FieldSetNode>('fieldSet', input);

/** Settings in a box. */
export const card = (input: CardInput) => defineNode<CardNode>('card', input);

/** Settings with lines between them. */
export const list = (input: ListInput) => defineNode<ListNode>('list', input);

/** Links under "Related Settings". */
export const related = (input: GroupInput) => defineNode<RelatedNode>('related', input);

/** Two settings next to each other. */
export const split = (input: GroupInput) => defineNode<SplitNode>('split', input);

/** Settings that are closed at first. */
export const accordion = (input: AccordionInput): AccordionNode => ({
  ...defineNode<AccordionNode>('accordion', input),
  closedTitle: input.title,
});

export const category = (input: CategoryInput) => defineNode<CategoryNode>('category', input);

export const page = (input: PageInput) => defineNode<PageNode>('page', input);

/** A row that opens a page of its own, which isn't in the sidebar. */
export const nestedPage = (input: NestedPageInput) => defineNode<NestedPageNode>('nestedPage', input);

/** Pages that are together in the sidebar. */
export const section = (input: SectionInput) => defineNode<SectionNode>('section', input);

export const root = (items: SettingsNode[]) => defineNode<RootNode>('root', { key: 'root', items } as GroupInput);
