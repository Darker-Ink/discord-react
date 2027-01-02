import { MessageUploads, type MessageUploadsHandle } from 'discord-mana';
import type { Ref } from 'react';
import { useUploads } from '@/features/composer/hooks/useUploads';
import { focusEditor } from '@/features/composer/lib/openEditors';
import { modifyUpload, toggleSpoiler } from '@/features/composer/lib/uploads';
import { client } from '@/shared/lib/client';

interface UploadsProps {
  channelId: string;
  ref?: Ref<MessageUploadsHandle>;
}

/** The files that go with the next message, above its text. */
export const Uploads = ({ channelId, ref }: UploadsProps) => (
  <MessageUploads
    ref={ref}
    uploads={useUploads(channelId)}
    onToggleSpoiler={(uploadId) => toggleSpoiler(channelId, uploadId)}
    onModify={(uploadId) => modifyUpload(channelId, uploadId)}
    onRemove={(uploadId) => {
      client.uploads.remove(channelId, uploadId);
      focusEditor(channelId);
    }}
    onClear={() => client.uploads.clear(channelId)}
  />
);
