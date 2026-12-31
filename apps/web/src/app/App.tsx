import { Redirect, Route, Switch } from 'wouter';
import { StartScreen } from '@/features/start';
import { ThemeEditor } from '@/features/themes';
import { Providers } from './Providers';

export const App = () => (
  <Providers>
    <Switch>
      <Route path="/" component={StartScreen} />
      <Redirect to="/" replace />
    </Switch>

    <ThemeEditor />
  </Providers>
);
