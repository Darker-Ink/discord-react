import { intl, t } from '@discord/i18n';
import { Button } from 'discord-mana';
import { joinServer } from '@/features/discovery/lib/enterServer';

interface JoinButtonProps {
  guildId: string;
  onClose: () => void;
}

export const JoinButton = ({ guildId, onClose }: JoinButtonProps) => {
  const join = () => {
    onClose();
    void joinServer(guildId);
  };

  return <Button size="sm" fullWidth text={intl.string(t.NUF_JOIN_SERVER_BUTTON)} onClick={join} />;
};
