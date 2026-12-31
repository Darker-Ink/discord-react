import { Stack, Text } from 'discord-mana';
import { HelpLink } from '@/shared/components/ExternalLink';

const ANNOUNCEMENT_CHANNELS_ARTICLE = '360032008192';

interface AnnouncementNoteProps {
  /** The first announcement channel makes the server's profile visible to everyone. */
  makesProfilePublic?: boolean;
}

export const AnnouncementNote = ({ makesProfilePublic }: AnnouncementNoteProps) => (
  <Stack gap={20}>
    <Text variant="body-sm/normal">
      Users can Follow this channel in their own servers. Posts you "Publish" from this channel will appear in those
      servers. <HelpLink article={ANNOUNCEMENT_CHANNELS_ARTICLE}>Learn more.</HelpLink>
    </Text>

    {makesProfilePublic && (
      <Text variant="body-sm/normal">
        By creating an announcement channel, your server profile will be visible to others outside your server members.
        You can control Profile privacy in Server Settings &gt; Profile.
      </Text>
    )}
  </Stack>
);
