import { intl, t } from '@discord-react/intl';
import { EnvelopeIcon } from 'discord-mana';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { MESSAGE_REQUESTS_PATH } from '@/shared/lib/routes';
import { PageRow } from './PageRow';

export const MessageRequestsRow = (props: { isSelected: boolean; height: number }) => {
  const count = useClientStore('privateChannels', ({ requestIds }) => requestIds.length);

  return (
    <PageRow
      {...props}
      href={MESSAGE_REQUESTS_PATH}
      icon={EnvelopeIcon}
      name={intl.string(t.MESSAGE_REQUESTS)}
      count={count}
    />
  );
};
