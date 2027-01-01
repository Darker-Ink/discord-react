import { intl, t } from '@discord/i18n';
import { TileMessage } from './TileMessage';

/** In the app, while the call is in its own window. */
export const PoppedOutMessage = ({ width }: { width: number }) => (
  <TileMessage width={width} title={intl.string(t.POPOUT_PLAYER_OPENED)} />
);
