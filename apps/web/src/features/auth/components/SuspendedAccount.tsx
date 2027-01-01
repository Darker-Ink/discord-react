/* eslint-disable text/no-hardcoded-text -- Discord does not have this state. Whether it stays is still open. */
import { intl, t } from '@discord-react/intl';
import { Anchor, Button, Stack } from 'discord-mana';
import { AuthBox } from './AuthBox';
import { AuthHeader } from './AuthHeader';

const LOGIN_URL = 'https://discord.com/login';

export const SuspendedAccount = ({ onCancel }: { onCancel: () => void }) => (
  <AuthBox>
    <Stack gap={20}>
      <AuthHeader
        title="Account Suspended"
        description={
          <>
            Discord suspended this account. Log in on <Anchor href={LOGIN_URL}>discord.com</Anchor> to see why, and to
            ask for a review.
          </>
        }
      />

      <Button text={intl.string(t._RETURN_TO_LOGIN)} fullWidth onClick={onCancel} />
    </Stack>
  </AuthBox>
);
