import { lazy } from 'react';
import { Redirect, Route, Switch } from 'wouter';
import { StartScreen } from '@/features/start';
import { ThemeEditor } from '@/features/themes';
import { Providers } from './Providers';

/** Left out of production builds. */
const ModalGallery = import.meta.env.DEV
  ? lazy(() => import('@/features/modal-gallery').then((module) => ({ default: module.ModalGallery })))
  : null;

export const App = () => (
  <Providers>
    <Switch>
      <Route path="/" component={StartScreen} />
      {ModalGallery && <Route path="/dev/modals" component={ModalGallery} />}
      <Redirect to="/" replace />
    </Switch>

    <ThemeEditor />
  </Providers>
);
