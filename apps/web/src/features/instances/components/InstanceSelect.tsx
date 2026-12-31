import { Select } from 'discord-mana';
import { client } from '@/shared/lib/client';
import { useInstances } from '../hooks/useInstances';

export const InstanceSelect = () => {
  const { current, instances } = useInstances();
  return (
    <Select
      label="Server"
      description="Where this client logs in."
      helperText={current.endpoints.api}
      selectionMode="single"
      fullWidth
      options={instances.map(({ id, name }) => ({ id, value: id, label: name }))}
      value={current.id}
      onSelectionChange={(id) => {
        if (typeof id === 'string') client.dispatch('INSTANCE_SELECT', { id });
      }}
    />
  );
};
