import { intl, t } from '@discord-react/intl';
import {
  AngleBracketsIcon,
  Combobox,
  ComboboxInput,
  ComboboxListbox,
  Dialog,
  HIGHLIGHT_LANGUAGE_ALIASES,
  HIGHLIGHT_LANGUAGES,
  Popout,
  type PopoutProps,
} from 'discord-mana';
import { useRef } from 'react';
import { ControlButton } from './ControlButton';
import styles from './LanguagePicker.module.css';

const OPTIONS = [...new Set([...HIGHLIGHT_LANGUAGES, ...Object.keys(HIGHLIGHT_LANGUAGE_ALIASES)])].map((language) => ({
  id: language,
  value: language,
  label: language,
}));

interface LanguagePickerProps extends Pick<PopoutProps, 'align'> {
  value: string;
  onChange: (language: string) => void;
}

/** Changes which language the text is colored for. */
export const LanguagePicker = ({ value, align, onChange }: LanguagePickerProps) => {
  const ref = useRef<SVGSVGElement>(null);

  return (
    <Popout
      targetElementRef={ref}
      position="left"
      align={align}
      renderPopout={({ closePopout }) => (
        <Dialog aria-label={intl.string(t.PREVIEW_CHANGE_LANGUAGE)}>
          <div className={styles.picker}>
            <Combobox
              selectionMode="single"
              options={OPTIONS}
              value={value}
              onSelectionChange={(language) => {
                onChange(language ?? '');
                closePopout();
              }}
            >
              <ComboboxInput placeholder={intl.string(t.PREVIEW_SEARCH_LANGUAGE_PLACEHOLDER)} />
              <ComboboxListbox />
            </Combobox>
          </div>
        </Dialog>
      )}
    >
      {(props) => (
        <ControlButton {...props} label={intl.string(t.PREVIEW_CHANGE_LANGUAGE)}>
          <AngleBracketsIcon ref={ref} size="sm" color="currentColor" />
        </ControlButton>
      )}
    </Popout>
  );
};
