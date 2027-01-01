import type { RefAttributes } from 'react';
import {
  Button,
  Disclosure as AriaDisclosure,
  DisclosurePanel as AriaDisclosurePanel,
  type ButtonProps,
  type DisclosurePanelProps,
  type DisclosureProps,
} from 'react-aria-components';

export type { DisclosurePanelProps, DisclosureProps } from 'react-aria-components';

export type DisclosureTriggerProps = Omit<ButtonProps, 'slot'>;

/** Something that opens and closes. Unstyled: the height of the panel is in `--disclosure-panel-height`. */
export const Disclosure = (props: DisclosureProps & RefAttributes<HTMLDivElement>) => <AriaDisclosure {...props} />;

Disclosure.displayName = 'Disclosure';

export const DisclosureTrigger = (props: DisclosureTriggerProps) => <Button {...props} slot="trigger" />;

DisclosureTrigger.displayName = 'DisclosureTrigger';

export const DisclosurePanel = (props: DisclosurePanelProps) => <AriaDisclosurePanel {...props} />;

DisclosurePanel.displayName = 'DisclosurePanel';
