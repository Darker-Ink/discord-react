import { confirmations } from '@discord-react/settings';
import { openModal, type ConfirmModalProps, type ModalRenderProps, type OpenModalOptions } from 'discord-mana';
import { ConfirmDialog } from '@/features/modals/components/ConfirmDialog';
import type { ModalOpener, OpenArgs } from './types';

export type ConfirmationSetting = keyof typeof confirmations.settings;

export interface ConfirmContent extends Omit<ConfirmModalProps, keyof ModalRenderProps | 'checkboxProps'> {
  /** Adds "Don't ask again", which turns this setting off. */
  setting?: ConfirmationSetting;

  /** What it says instead of "Don't ask again". */
  settingLabel?: string;
}

/**
 * A question with two buttons. What it says and does comes from the props it's opened with.
 *
 * With a `setting` that's off, `open` confirms right away without showing anything.
 */
export const defineConfirm = <Props extends object = object>(
  getContent: (props: Props) => ConfirmContent,
  defaultOptions?: OpenModalOptions,
): ModalOpener<Props> => ({
  open: async (...[props, options]: OpenArgs<Props>) => {
    const content = getContent((props ?? {}) as Props);

    if (content.setting && !confirmations.get(content.setting)) {
      await content.onConfirm?.(() => {});

      return null;
    }

    return openModal((renderProps) => <ConfirmDialog {...content} {...renderProps} />, {
      ...defaultOptions,
      ...options,
    });
  },
});
