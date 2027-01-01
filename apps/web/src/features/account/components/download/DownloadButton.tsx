import { useRef } from 'react';
import { intl, t } from '@discord/i18n';
import { Button, ChevronLargeDownIcon, ChevronLargeUpIcon, Menu, MenuItem, Popout } from 'discord-mana';
import type { Platform } from '@/features/account/lib/downloads';

const open = (url: string) => window.open(url, '_blank', 'noopener');

export const DownloadButton = ({ downloads }: Pick<Platform, 'downloads'>) => {
  const ref = useRef<HTMLButtonElement>(null);
  const [first, ...others] = downloads;

  if (others.length === 0) {
    return <Button text={intl.string(t.DOWNLOAD)} size="sm" fullWidth role="link" onClick={() => open(first.url)} />;
  }

  return (
    <Popout
      targetElementRef={ref}
      position="bottom"
      align="left"
      renderPopout={({ closePopout }) => (
        <Menu navId="download-app" aria-label={intl.string(t.OPTIONS)} onClose={closePopout}>
          {downloads.map((download) => (
            <MenuItem
              key={download.url}
              id={download.url}
              label={intl.string(download.name)}
              action={() => open(download.url)}
            />
          ))}
        </Menu>
      )}
    >
      {(props, { isShown }) => (
        <Button
          {...props}
          buttonRef={ref}
          text={intl.string(t.DOWNLOAD)}
          size="sm"
          fullWidth
          icon={isShown ? ChevronLargeUpIcon : ChevronLargeDownIcon}
          iconPosition="end"
        />
      )}
    </Popout>
  );
};
