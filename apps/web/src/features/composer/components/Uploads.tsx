import { MessageUploads } from 'discord-mana';
import { useUploads } from '@/features/composer/hooks/useUploads';
import { modifyUpload, toggleSpoiler } from '@/features/composer/lib/uploads';
import { client } from '@/shared/lib/client';

/** The files that go with the next message, above its text. */
export const Uploads = ({ channelId }: { channelId: string }) => (
  <MessageUploads
    uploads={useUploads(channelId)}
    onToggleSpoiler={(uploadId) => toggleSpoiler(channelId, uploadId)}
    onModify={(uploadId) => modifyUpload(channelId, uploadId)}
    onRemove={(uploadId) => client.uploads.remove(channelId, uploadId)}
    onClear={() => client.uploads.clear(channelId)}
  />
);
