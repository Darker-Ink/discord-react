import { Redirect, Route, Switch } from 'wouter';
import { StartScreen } from '@/features/start';
import { Providers } from './Providers';

export const App = () => (
  <Providers>
    <Switch>
      <Route path="/" component={StartScreen} />
      <Redirect to="/" replace />
    </Switch>
  </Providers>
);
