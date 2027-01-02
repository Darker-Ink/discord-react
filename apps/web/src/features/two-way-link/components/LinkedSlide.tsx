import { intl, t } from '@discord/i18n';
import { Button, Text } from 'discord-mana';
import type { PlatformLink } from '@/features/two-way-link/lib/types';
import { LinkSlide } from './LinkSlide';

interface LinkedSlideProps {
  link: PlatformLink;
  onClose: () => void;
}

export const LinkedSlide = ({ link, onClose }: LinkedSlideProps) => {
  const { picture, title, body, content } = link.getLinked();

  return (
    <LinkSlide
      picture={picture}
      title={title}
      onClose={onClose}
      footer={<Button text={intl.string(t.DONE)} onClick={onClose} />}
    >
      <Text tag="p" variant="body-md/normal" color="text-default">
        {body}
      </Text>

      {content}
    </LinkSlide>
  );
};
