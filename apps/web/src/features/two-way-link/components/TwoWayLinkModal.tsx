import { ModalRoot, Slide, Slides, type ModalRenderProps } from 'discord-mana';
import { useTwoWayLink } from '@/features/two-way-link/hooks/useTwoWayLink';
import { platformLinks } from '@/features/two-way-link/lib/platformLinks';
import type { TwoWayPlatform } from '@/features/two-way-link/lib/types';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { ConsentSlide } from './ConsentSlide';
import { FailedSlide } from './FailedSlide';
import { IntroSlide } from './IntroSlide';
import { LinkedSlide } from './LinkedSlide';
import { SignInSlide } from './SignInSlide';
import styles from './TwoWayLinkModal.module.css';

const WIDTH = 408;

interface TwoWayLinkModalProps extends ModalRenderProps {
  platform: TwoWayPlatform;
}

/** Signs in to the platform in the browser, and then gives its app access to Discord. */
export const TwoWayLinkModal = ({ platform, transitionState, onClose }: TwoWayLinkModalProps) => {
  const link = platformLinks[platform];
  const { step, errorCode, showSignIn, openPage, finish } = useTwoWayLink(platform);

  const isReconnecting = useClientStore('account', ({ connections }) => {
    return connections?.find(({ type }) => type === platform)?.two_way_link === false;
  });

  return (
    <ModalRoot className={styles.modal} transitionState={transitionState}>
      <Slides activeSlide={step} width={WIDTH}>
        <Slide id="intro">
          <IntroSlide link={link} isReconnecting={isReconnecting} onNext={showSignIn} onClose={onClose} />
        </Slide>

        <Slide id="signIn">
          <SignInSlide link={link} onOpenPage={() => void openPage()} onClose={onClose} />
        </Slide>

        <Slide id="waiting">
          <SignInSlide link={link} isWaiting onOpenPage={() => void openPage()} onClose={onClose} />
        </Slide>

        <Slide id="consent">
          <ConsentSlide link={link} onAnswer={(result) => void finish(result)} onClose={onClose} />
        </Slide>

        <Slide id="failed">
          <FailedSlide link={link} errorCode={errorCode} onRetry={showSignIn} onClose={onClose} />
        </Slide>

        <Slide id="linked">
          <LinkedSlide link={link} onClose={onClose} />
        </Slide>
      </Slides>
    </ModalRoot>
  );
};
