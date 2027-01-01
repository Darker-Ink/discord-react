import type { OnboardingOption } from '@discord/core';
import { Emoji, SearchableSelect, type ListboxOption } from 'discord-mana';
import { useMemo } from 'react';

interface AnswerSelectProps {
  options: { option: OnboardingOption; isNew: boolean }[];
  answers: string[];
  onPick: (optionId: string, isPicked: boolean) => void;
}

const createOption = ({ option, isNew }: AnswerSelectProps['options'][number]): ListboxOption<string> => {
  const { id, title, emoji } = option;

  return {
    id,
    value: id,
    label: title,
    ...((emoji?.id ?? emoji?.name) && {
      leading: <Emoji emojiId={emoji?.id} emojiName={emoji?.name ?? ''} animated={emoji?.animated} />,
    }),
    ...(isNew && { trailing: { type: 'badge', badgeType: 'new' } }),
  };
};

/** For questions with many answers. */
export const AnswerSelect = ({ options, answers, onPick }: AnswerSelectProps) => {
  const items = useMemo(() => options.map(createOption), [options]);

  const change = (ids: string[]) => {
    const added = ids.find((id) => !answers.includes(id));

    if (added) {
      onPick(added, true);
    } else {
      answers.filter((id) => !ids.includes(id)).forEach((id) => onPick(id, false));
    }
  };

  return (
    <SearchableSelect
      selectionMode="multiple"
      wrapTags
      hideTagIcons
      options={items}
      value={answers}
      onSelectionChange={change}
    />
  );
};
