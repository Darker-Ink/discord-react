import { intl, t } from '@discord/i18n';
import { Menu, MenuGroup, MenuItem } from 'discord-mana';
import type { VerificationField } from '@/features/guilds/lib/verificationForm';
import { openNewQuestion } from '@/features/server-settings/pages/access/lib/editQuestion';
import { QUESTION_TYPES, type QuestionType } from '@/features/server-settings/pages/access/lib/questionTypes';
import { AddRow } from '@/shared/components/AddRow';
import { useContextMenu } from '@/shared/hooks/useContextMenu';

interface AddQuestionProps {
  /** An application has the rules only once. */
  hasRules: boolean;

  onAdd: (question: VerificationField) => void;
}

export const AddQuestion = ({ hasRules, onAdd }: AddQuestionProps) => {
  const types = (Object.keys(QUESTION_TYPES) as QuestionType[]).filter((type) => type !== 'TERMS' || !hasRules);

  const { openContextMenu, contextMenu } = useContextMenu(
    ({ onClose }) => (
      <Menu navId="add-questions" aria-label={intl.string(t.USER_ACTIONS_MENU_LABEL)} onClose={onClose}>
        <MenuGroup>
          {types.map((type) => (
            <MenuItem
              key={type}
              id={type}
              label={intl.string(QUESTION_TYPES[type].label)}
              leadingAccessory={{ type: 'icon', icon: QUESTION_TYPES[type].icon }}
              action={() => openNewQuestion(type, onAdd)}
            />
          ))}
        </MenuGroup>
      </Menu>
    ),
    { placement: 'top' },
  );

  return (
    <>
      <AddRow text={intl.string(t.MEMBER_VERIFICATION_ADD_QUESTION)} onClick={openContextMenu} />
      {contextMenu}
    </>
  );
};
