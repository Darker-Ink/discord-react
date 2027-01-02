import { intl, t } from '@discord/i18n';
import { Text } from 'discord-mana';
import type { PlatformLink } from '@/features/two-way-link/lib/types';
import { LinkSlide } from './LinkSlide';
import { PageButton } from './PageButton';

interface SignInSlideProps {
  link: PlatformLink;

  /** The platform's page is open already. */
  isWaiting?: boolean;

  onOpenPage: () => void;
  onClose: () => void;
}

export const SignInSlide = ({ link, isWaiting = false, onOpenPage, onClose }: SignInSlideProps) => {
  const { picture, title, body } = isWaiting ? link.getWaiting() : link.getSignIn();
  const address = isWaiting ? undefined : link.getSignIn().address;

  return (
    <LinkSlide
      step={1}
      picture={picture}
      title={title}
      onClose={onClose}
      footer={
        <PageButton
          variant={isWaiting ? 'secondary' : 'primary'}
          message={isWaiting ? t.RETRY_IN_BROWSER : t.CONTINUE_TO_BROWSER}
          onClick={onOpenPage}
        />
      }
    >
      <Text tag="p" variant="body-md/normal" color="text-default">
        {body}
      </Text>

      {address && (
        <Text tag="p" variant="body-sm/normal" color="text-default">
          {intl.format(t.CONSOLE_REDIRECT_NOTICE, { redirectUrl: address })}
        </Text>
      )}
    </LinkSlide>
  );
};
