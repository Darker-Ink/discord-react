import { HelpArticle, type SpellingResult, type TextEdit } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { chatBox, spelling } from '@discord/settings';
import { Menu, MenuCheckboxItem, MenuGroup, MenuItem } from 'discord-mana';
import { correctWord, isPlainField, recheck } from '@/features/page-menus/lib/fields';
import { findLearnedWord, forgetWord, learnWord } from '@/features/page-menus/lib/spelling';
import { helpArticle } from '@/shared/lib/helpArticle';

const KEY = window.desktop?.platform === 'darwin' ? '⌘' : 'Ctrl+';

interface FieldMenuProps {
  field: HTMLElement;

  /** Where messages are written. */
  isComposer: boolean;

  selection: string;
  result: SpellingResult;
  onClose: () => void;
}

/** What the user can do with the text in a field, and with the word that was right-clicked. */
export const FieldMenu = ({ field, isComposer, selection, result: { word, corrections }, onClose }: FieldMenuProps) => {
  const isChecked = spelling.use('isChecked');
  const hasSendButton = chatBox.use('hasSendButton');
  const learnedWord = word ? undefined : findLearnedWord(selection || (isPlainField(field) ? field.value : ''));

  const close = () => {
    onClose();
    field.focus();
  };

  // The field needs its focus back first.
  const edit = (name: TextEdit) => () => {
    close();
    setTimeout(() => window.desktop?.text.edit(name));
  };

  const learn = () => {
    learnWord(word);
    recheck(field);
  };

  const forget = (learned: string) => () => {
    forgetWord(learned);
    recheck(field);
  };

  const toggleSpelling = () => {
    spelling.set('isChecked', !isChecked);
    recheck(field);
  };

  return (
    <Menu
      navId="textarea-context"
      aria-label={intl.string(t.TEXTAREA_ACTIONS_MENU_LABEL)}
      onClose={close}
      onSelect={undefined}
    >
      {isComposer && (
        <MenuCheckboxItem
          id="submit-button"
          label={intl.string(t.TEXTAREA_ACTIONS_SUBMIT_BUTTON)}
          checked={hasSendButton}
          action={() => chatBox.set('hasSendButton', !hasSendButton)}
        />
      )}

      <MenuGroup>
        {isChecked &&
          corrections.map((correction) => (
            <MenuItem
              key={correction}
              id={`correction-${correction}`}
              label={correction}
              action={() => correctWord(field, word, correction)}
            />
          ))}
      </MenuGroup>

      <MenuGroup>
        {isChecked && word && (
          <MenuItem id="add-to-dictionary" label={intl.string(t.ADD_TO_DICTIONARY)} action={learn} />
        )}

        {learnedWord && (
          <MenuItem
            id="remove-from-dictionary"
            label={intl.string(t.REMOVE_FROM_DICTIONARY)}
            action={forget(learnedWord)}
          />
        )}

        <MenuCheckboxItem
          id="spellcheck"
          label={intl.string(t.SPELLCHECK)}
          checked={isChecked}
          action={toggleSpelling}
        />

        {isChecked && (
          <MenuItem
            id="languages"
            label={intl.string(t.LANGUAGES)}
            action={() => window.open(helpArticle(HelpArticle.SpellCheck), '_blank', 'noopener')}
          />
        )}
      </MenuGroup>

      <MenuGroup>
        {selection && <MenuItem id="cut" label={intl.string(t.CUT)} shortcut={`${KEY}X`} action={edit('cut')} />}
        {selection && <MenuItem id="copy" label={intl.string(t.COPY)} shortcut={`${KEY}C`} action={edit('copy')} />}
        <MenuItem id="paste" label={intl.string(t.PASTE)} shortcut={`${KEY}V`} action={edit('paste')} />
      </MenuGroup>
    </Menu>
  );
};
