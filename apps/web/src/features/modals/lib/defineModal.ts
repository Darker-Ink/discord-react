import { createElement, type ComponentType } from 'react';
import { openModalLazy, type ModalContextKey, type ModalRenderProps, type OpenModalOptions } from 'discord-mana';
import type { ModalOpener, PropsToOpen } from './types';

/**
 * A modal that's downloaded when it's first opened.
 *
 * `defineModal(() => import('./components/CreateChannelModal').then((module) => module.CreateChannelModal))`
 */
export const defineModal = <Props extends ModalRenderProps>(
  load: () => Promise<ComponentType<Props>>,
  defaultOptions?: OpenModalOptions & { contextKey?: ModalContextKey },
): ModalOpener<PropsToOpen<Props>> => ({
  open: (...[props, options]) =>
    openModalLazy(
      async () => {
        const Component = await load();

        const render = (renderProps: ModalRenderProps) => {
          return createElement(Component, { ...props, ...renderProps } as unknown as Props);
        };

        return render;
      },
      { ...defaultOptions, ...options },
    ),
});
