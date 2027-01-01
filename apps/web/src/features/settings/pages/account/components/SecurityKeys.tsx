import { Spinner, Stack } from 'discord-mana';
import { useEffect } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { SecurityKeyRow } from './SecurityKeyRow';

export const SecurityKeys = () => {
  const keys = useClientStore('account', ({ securityKeys }) => securityKeys.value);

  useEffect(() => {
    void client.account.loadSecurityKeys();
  }, []);

  if (!keys) {
    return <Spinner />;
  }

  return (
    <Stack direction="vertical" gap="sm" as="ul">
      {keys.map((securityKey) => (
        <SecurityKeyRow key={securityKey.id} securityKey={securityKey} />
      ))}
    </Stack>
  );
};
