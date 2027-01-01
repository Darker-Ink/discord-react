import { intl, t } from '@discord/i18n';
import { Button } from 'discord-mana';
import { joinGuild } from '@/features/expression-sources/lib/openGuild';

interface JoinButtonProps {
  guildId: string;
  onClose: () => void;
}

export const JoinButton = ({ guildId, onClose }: JoinButtonProps) => {
  const join = () => {
    onClose();
    void joinGuild(guildId);
  };

  return <Button size="sm" fullWidth text={intl.string(t.NUF_JOIN_SERVER_BUTTON)} onClick={join} />;
};
