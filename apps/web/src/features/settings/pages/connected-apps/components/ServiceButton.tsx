import { connectService } from '@/features/account';
import { useShownPlatform } from '@/features/settings/pages/connected-apps/hooks/useShownPlatform';
import { ConnectButton } from './ConnectButton';

interface ServiceButtonProps {
  type: string;
}

export const ServiceButton = ({ type }: ServiceButtonProps) => {
  const { name, icon } = useShownPlatform(type);

  return <ConnectButton name={name} icon={icon} onClick={() => void connectService(type)} />;
};
