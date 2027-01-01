import { intl, t } from '@discord-react/intl';
import { DownloadIcon, Menu, MenuCheckboxItem, MenuGroup, MenuItem, MoreHorizontalIcon, Popout } from 'discord-mana';
import { useRef } from 'react';
import { downloadTextFile } from '@/features/text-files/lib/downloadTextFile';
import { ControlButton } from './ControlButton';

interface OptionsMenuProps {
  url: string;
  fileName: string;
  isWrapped: boolean;
  onWrappedChange: (isWrapped: boolean) => void;
}

export const OptionsMenu = ({ url, fileName, isWrapped, onWrappedChange }: OptionsMenuProps) => {
  const ref = useRef<SVGSVGElement>(null);

  return (
    <Popout
      targetElementRef={ref}
      position="top"
      align="left"
      renderPopout={({ closePopout }) => (
        <Menu navId="text-file-options" aria-label={intl.string(t.MORE_OPTIONS)} onClose={closePopout}>
          <MenuGroup>
            <MenuItem
              id="download"
              label={intl.string(t.DOWNLOAD)}
              icon={DownloadIcon}
              action={() => {
                void downloadTextFile(url, fileName);
                closePopout();
              }}
            />

            <MenuCheckboxItem
              id="wrap"
              label={intl.string(t.PREVIEW_WRAP)}
              checked={isWrapped}
              action={() => onWrappedChange(!isWrapped)}
            />
          </MenuGroup>
        </Menu>
      )}
    >
      {(props) => (
        <ControlButton {...props} label={intl.string(t.MORE)}>
          <MoreHorizontalIcon ref={ref} size="sm" color="currentColor" />
        </ControlButton>
      )}
    </Popout>
  );
};
