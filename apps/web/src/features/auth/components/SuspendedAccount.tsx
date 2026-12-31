import { Anchor, Button } from 'discord-mana';
import { AuthBox } from './AuthBox';

const LOGIN_URL = 'https://discord.com/login';

export const SuspendedAccount = ({ onCancel }: { onCancel: () => void }) => (
  <AuthBox
    title="Account Suspended"
    description={
      <>
        Discord suspended this account. Log in on <Anchor href={LOGIN_URL}>discord.com</Anchor> to see why, and to ask
        for a review.
      </>
    }
  >
    <Button text="Return to Login" fullWidth onClick={onCancel} />
  </AuthBox>
);
