import type { ModalRenderProps, OpenModalOptions } from 'discord-mana';

/** Props to pass when opening a modal. Unlike `Omit`, it keeps unions apart. */
export type PropsToOpen<Props> = Props extends unknown ? Omit<Props, keyof ModalRenderProps> : never;

/** Modals without required props can be opened with nothing. */
export type OpenArgs<Props> = object extends Props
  ? [props?: Props, options?: OpenModalOptions]
  : [props: Props, options?: OpenModalOptions];

export interface ModalOpener<Props> {
  /** Gives the key for `closeModal`, or null when there was nothing to show. */
  open: (...args: OpenArgs<Props>) => Promise<string | null>;
}
