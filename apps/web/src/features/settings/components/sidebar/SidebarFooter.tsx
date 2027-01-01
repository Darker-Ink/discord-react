import { intl, t } from '@discord-react/intl';
import { clsx } from 'clsx';
import { Anchor, Menu, MenuGroup, MenuItem, Popout, Text } from 'discord-mana';
import { useRef } from 'react';
import { notBuiltYet } from '@/shared/lib/notBuiltYet';
import { VersionInfo } from './VersionInfo';
import styles from './SidebarFooter.module.css';

const PRIVACY_URL = 'https://discord.com/privacy';
const TERMS_URL = 'https://discord.com/terms';
const ACKNOWLEDGEMENTS_URL = 'https://discord.com/acknowledgements';
const SUPPORT_URL = 'https://support.discord.com';

const openPage = (url: string) => window.open(url, '_blank', 'noreferrer');

interface MoreMenuProps {
  onClose: () => void;
}

const MoreMenu = ({ onClose }: MoreMenuProps) => (
  <Menu
    navId="settings-footer-more-menu"
    aria-label={intl.string(t.TOPICAL_NAVIGATION_MORE_OPTIONS_LABEL)}
    onClose={onClose}
  >
    <MenuGroup>
      <MenuItem id="changelog" label={intl.string(t.WHATS_NEW)} action={notBuiltYet} />

      <MenuItem
        id="acknowledgements"
        label={intl.string(t.ACKNOWLEDGEMENTS)}
        action={() => openPage(ACKNOWLEDGEMENTS_URL)}
      />

      <MenuItem id="support" label={intl.string(t.SUPPORT)} action={() => openPage(SUPPORT_URL)} />
    </MenuGroup>
  </Menu>
);

const Bullet = () => (
  <span aria-hidden className={styles.bullet}>
    •
  </span>
);

export const SidebarFooter = () => {
  const moreRef = useRef<HTMLAnchorElement>(null);

  return (
    <div>
      <VersionInfo />

      <div className={styles.links}>
        <Anchor href={PRIVACY_URL}>
          <Text tag="span" variant="footnote/normal" color="currentColor">
            {intl.string(t.PRIVACY_POLICY_RAW)}
          </Text>
        </Anchor>

        <Bullet />

        <Anchor href={TERMS_URL}>
          <Text tag="span" variant="footnote/normal" color="currentColor">
            {intl.string(t.TERMS_OF_SERVICE_RAW)}
          </Text>
        </Anchor>

        <Bullet />

        <Popout
          targetElementRef={moreRef}
          position="top"
          align="center"
          spacing={0}
          animation={Popout.Animation.NONE}
          renderPopout={({ closePopout }) => <MoreMenu onClose={closePopout} />}
        >
          {(popoutProps, { isShown }) => (
            <Anchor
              {...popoutProps}
              ref={moreRef}
              useDefaultUnderlineStyles={false}
              className={clsx(styles.more, isShown && styles.moreOpen)}
            >
              <Text tag="span" variant="footnote/normal" color="currentColor">
                {intl.string(t.MORE)}
              </Text>
            </Anchor>
          )}
        </Popout>
      </div>
    </div>
  );
};
