import { intl, t } from '@discord-react/intl';
import { DownloadIcon, Menu, MenuCheckboxItem, MenuGroup, MenuItem, MoreHorizontalIcon, Popout } from 'discord-mana';
import { useRef } from 'react';
import { isMarkdown } from '@/features/text-files/lib/describe';
import { downloadTextFile } from '@/features/text-files/lib/downloadTextFile';
import type { TextFileView } from '@/features/text-files/lib/types';
import { ControlButton } from './ControlButton';

interface OptionsMenuProps {
  url: string;
  fileName: string;
  view: TextFileView;
  onViewChange: (changes: Partial<TextFileView>) => void;
}

export const OptionsMenu = ({ url, fileName, view, onViewChange }: OptionsMenuProps) => {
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
              checked={view.isWrapped}
              action={() => onViewChange({ isWrapped: !view.isWrapped })}
            />

            {isMarkdown(view.language) && (
              <MenuCheckboxItem
                id="formatted"
                label={intl.string(t.PREVIEW_RENDER_MARKDOWN)}
                checked={view.isFormatted}
                action={() => onViewChange({ isFormatted: !view.isFormatted })}
              />
            )}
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
