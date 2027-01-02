import { t } from '@discord/i18n';
import { Text } from 'discord-mana';
import failedPicture from '@/features/two-way-link/assets/link-failed.webp';
import type { PlatformLink } from '@/features/two-way-link/lib/types';
import { LinkSlide } from './LinkSlide';
import { PageButton } from './PageButton';

interface FailedSlideProps {
  link: PlatformLink;
  errorCode: number | undefined;
  onRetry: () => void;
  onClose: () => void;
}

export const FailedSlide = ({ link, errorCode, onRetry, onClose }: FailedSlideProps) => {
  const { title, body } = link.getFailed(errorCode);

  return (
    <LinkSlide
      picture={{ src: failedPicture, width: 254, height: 127 }}
      title={title}
      onClose={onClose}
      footer={<PageButton message={t.TRY_AGAIN_IN_BROWSER} onClick={onRetry} />}
    >
      <Text tag="p" variant="body-md/normal" color="text-default">
        {body}
      </Text>
    </LinkSlide>
  );
};
