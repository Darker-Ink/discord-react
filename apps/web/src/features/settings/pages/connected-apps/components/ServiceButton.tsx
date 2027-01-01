import { connectService } from '@/features/account';
import { useShownPlatform } from '@/features/settings/pages/connected-apps/hooks/useShownPlatform';
import { ConnectButton } from './ConnectButton';

interface ServiceButtonProps {
  type: string;
  isPlain?: boolean;
  onConnect?: () => void;
}

export const ServiceButton = ({ type, isPlain, onConnect }: ServiceButtonProps) => {
  const { name, icon } = useShownPlatform(type);

  const connect = () => {
    void connectService(type);
    onConnect?.();
  };

  return <ConnectButton name={name} icon={icon} isPlain={isPlain} onClick={connect} />;
};
