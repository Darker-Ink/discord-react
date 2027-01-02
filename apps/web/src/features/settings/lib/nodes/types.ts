import type { TextSource } from '@discord/i18n';
import type {
  BadgeType,
  ButtonVariant,
  IconColor,
  IconProps,
  InlineNoticeProps,
  ListboxOption,
  RadioGroupOption,
} from 'discord-mana';
import type { ComponentType, ReactNode } from 'react';
import type { UnsavedChanges } from '@/shared/components/UnsavedChanges';

export type SettingIcon = ComponentType<IconProps<'color'>>;

/** The square with an icon at the start of a row. */
export interface IconDecoration {
  icon: SettingIcon;
  color?: IconColor;
  backgroundColor?: IconColor;
}

export type NoticeContent = Pick<InlineNoticeProps, 'type' | 'title' | 'message' | 'action' | 'onDismiss' | 'role'>;

/** Called when a setting shows. What it returns runs when it's gone. */
export type ShowHandler = () => void | (() => void);

/**
 * What a setting can say about itself.
 *
 * Each text is either fixed (`title`) or a hook for when it depends on something (`useTitle`). The functions whose names
 * start with "use" can use other hooks, and run in the component that shows the setting.
 */
export interface NodeInput {
  /** Unique in the whole window. They're the names that Discord uses, where it has the same setting. */
  key: string;

  title?: TextSource;
  useTitle?: () => ReactNode;

  description?: TextSource;
  useDescription?: () => ReactNode;

  /** More words to find it with. Without these and a title, it's only found together with what it's in. */
  getSearchTerms?: () => string[];

  /** Leave it out when it's always there. */
  useIsShown?: () => boolean;

  onShow?: ShowHandler;
}

export interface ControlInput extends NodeInput {
  useBadge?: () => BadgeType | undefined;
  useIsDisabled?: () => boolean;
}

export interface ValueInput<Value> extends ControlInput {
  useValue: () => Value;
  setValue: (value: Value) => void;
}

export interface ToggleInput extends ValueInput<boolean> {
  hasIcon?: boolean;

  /** Why it can't be changed. Only shows while it's disabled. */
  useDisabledNotice?: () => Pick<NoticeContent, 'type' | 'message'> | undefined;
}

export interface RadioInput<Value extends string | number> extends ValueInput<Value> {
  useOptions: () => RadioGroupOption<Value>[];
  useHelperText?: () => ReactNode;
}

interface SelectInputBase {
  useOptions: () => ListboxOption[];
  clearable?: boolean;
}

export interface SelectInput<Value extends string | number> extends ValueInput<Value>, SelectInputBase {}

export interface MultiSelectInput<Value extends string | number> extends ValueInput<Value[]>, SelectInputBase {
  wrapTags?: boolean;
}

export interface SliderInput extends ControlInput {
  min: number;
  max: number;

  /** What it's at, also when something else changes it. */
  useValue: () => number;

  /** After letting go. */
  setValue?: (value: number) => void;

  /** While dragging. */
  onChange?: (value: number) => void;

  /** Percent of the way when it's left out. */
  formatValue?: (value: number) => string;

  marks?: number[];
  formatMark?: (value: number) => string | undefined;
  snapsToMarks?: boolean;
  useDefaultMark?: () => number | undefined;
  useHelperText?: () => ReactNode;
}

export interface RowInput extends NodeInput {
  useLeadingIcon?: () => IconDecoration | undefined;
  useTrailing?: () => ReactNode;
}

export interface ButtonInput extends RowInput {
  useLabel: () => string;
  useAriaLabel?: () => string | undefined;
  useVariant?: () => ButtonVariant;
  useIsDisabled?: () => boolean;
  useIsLoading?: () => boolean;

  /** The button loads until a promise is done. */
  onClick: () => unknown;
}

export interface LinkInput extends NodeInput {
  /** The setting it goes to. Without a title it has the one of its page. */
  to: string;

  useTrailing?: () => ReactNode;
}

export interface CustomInput extends NodeInput {
  Component: ComponentType;
}

export interface GroupInput extends NodeInput {
  items: SettingsNode[];
}

export interface FieldSetInput extends GroupInput {
  isCompact?: boolean;
  isTitleHidden?: boolean;
}

export interface CardInput extends GroupInput {
  /** The key of the item that's the header. */
  header: string;
}

export interface ListInput extends GroupInput {
  /** How many show before "Show more". */
  visibleCount?: number;

  useMoreTitle?: (isExpanded: boolean, count: number) => string;
  useMoreDescription?: () => ReactNode;
}

export interface AccordionInput extends Omit<GroupInput, 'title' | 'useTitle'> {
  title: TextSource;
  expandedTitle: TextSource;
}

export interface CategoryInput extends GroupInput {
  /** Its name in the sidebar when it has no title, or a longer one. */
  sidebarTitle?: TextSource;

  /** Buttons at the end of the title. */
  useTrailing?: () => ReactNode;

  /** Next to the description. */
  useDescriptionInfo?: () => ReactNode;

  useBadge?: () => ReactNode;

  /** Above the settings. */
  useNotice?: () => NoticeContent | undefined;

  /** For when there's more to a notice than text and a button. */
  useCustomNotice?: () => ReactNode;

  /** Stays when none of its settings show. */
  staysWhenEmpty?: boolean;
}

export interface PageInput extends GroupInput {
  icon?: SettingIcon;
  isDestructive?: boolean;
  unsavedChanges?: UnsavedChanges;

  /** Above the first category. */
  header?: { Component: ComponentType; isSticky?: boolean };

  /** Shows instead of the page, like a hint that streamer mode is on. */
  useReplacement?: () => ReactNode;

  /** In the sidebar, in place of the icon and the title. */
  SidebarContent?: ComponentType;

  /** Next to the title in the sidebar. */
  useSidebarBadge?: (isActive: boolean) => ReactNode;

  /** Settings to change from the right-click menu of the gear, as groups of menu items. */
  useMenu?: () => ReactNode[];

  /** For an item in the sidebar that isn't a page, like "Log Out". */
  onSelect?: () => void;
}

export interface NestedPageInput extends RowInput {
  page: PageNode;

  /** Something else on the page opens it, with `navigate`. */
  isRowHidden?: boolean;

  /** Words in the row, when they aren't the title of the page. */
  useDisplayTitle?: () => ReactNode;
}

export interface SectionInput extends GroupInput {
  /** Screen readers still get the title. */
  isTitleHidden?: boolean;

  /** Stays above the search. */
  isPinned?: boolean;
}

type Defaults = 'useTitle' | 'useDescription' | 'useIsShown';

type Node<Kind extends string, Input extends NodeInput> = Omit<Input, 'title' | 'description' | Defaults> &
  Required<Pick<NodeInput, Defaults>> & { kind: Kind; hasTitle: boolean };

export type ToggleNode = Node<'toggle', ToggleInput>;
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- The tree has settings with all kinds of values in it.
export type RadioNode = Node<'radio', RadioInput<any>>;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type SelectNode = Node<'select', SelectInput<any>>;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type MultiSelectNode = Node<'multiSelect', MultiSelectInput<any>>;
export type SliderNode = Node<'slider', SliderInput>;
export type InfoNode = Node<'info', RowInput>;
export type ButtonNode = Node<'button', ButtonInput>;
export type LinkNode = Node<'link', LinkInput>;
export type CustomNode = Node<'custom', CustomInput>;
export type NestedPageNode = Node<'nestedPage', NestedPageInput>;
export type FieldSetNode = Node<'fieldSet', FieldSetInput>;
export type CardNode = Node<'card', CardInput>;
export type ListNode = Node<'list', ListInput>;
export type RelatedNode = Node<'related', GroupInput>;
export type SplitNode = Node<'split', GroupInput>;
export type AccordionNode = Node<'accordion', AccordionInput> & { closedTitle: TextSource };
export type CategoryNode = Node<'category', CategoryInput>;
export type PageNode = Node<'page', PageInput>;
export type SectionNode = Node<'section', SectionInput>;
export type RootNode = Node<'root', GroupInput>;

export type GroupNode =
  | FieldSetNode
  | CardNode
  | ListNode
  | RelatedNode
  | SplitNode
  | AccordionNode
  | CategoryNode
  | PageNode
  | SectionNode
  | RootNode;

export type SettingsNode =
  | GroupNode
  | ToggleNode
  | RadioNode
  | SelectNode
  | MultiSelectNode
  | SliderNode
  | InfoNode
  | ButtonNode
  | LinkNode
  | CustomNode
  | NestedPageNode;

/** Shows a setting that's in another one. */
export type RenderNode = (node: SettingsNode) => ReactNode;
