import { MaxCount, MaxLength } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { TextInput } from 'discord-mana';
import { useState, type KeyboardEvent } from 'react';
import { useDiscoveryStatus } from '@/features/server-settings/pages/access/hooks/useDiscoveryStatus';

interface TagsFieldProps {
  tags: string[];
  onChange: (tags: string[]) => void;
}

const ADD_KEYS = ['Enter', 'Tab', ','];

/** Makes a tag of what's typed, with enter, tab or a comma. */
export const TagsField = ({ tags, onChange }: TagsFieldProps) => {
  const isRequired = useDiscoveryStatus() === 'ready';
  const [text, setText] = useState('');
  const [isRefused, setIsRefused] = useState(false);

  const change = (changed: string[]) => {
    setIsRefused(false);
    onChange(changed);
  };

  const addTag = () => {
    const tag = text.trim();

    if (!tag) {
      return;
    }

    if (tags.length >= MaxCount.DiscoveryTags) {
      setIsRefused(true);

      return;
    }

    if (!tags.includes(tag)) {
      change([...tags, tag]);
    }

    setText('');
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Backspace' && text === '' && tags.length > 0) {
      event.preventDefault();
      change(tags.slice(0, -1));
    } else if (ADD_KEYS.includes(event.key) && (text.trim() || event.key !== 'Tab')) {
      event.preventDefault();
      event.stopPropagation();
      addTag();
    }
  };

  return (
    <TextInput
      required={isRequired}
      label={intl.string(t.SERVER_DISCOVERY_TAGS)}
      description={intl.string(t.SERVER_DISCOVERY_TAGS_INPUT_SUBLABEL)}
      placeholder={tags.length === 0 ? intl.string(t.SERVER_DISCOVERY_TAGS_INPUT_PLACEHOLDER) : undefined}
      error={isRefused ? intl.string(t.SERVER_DISCOVERY_REACHED_MAX_TAGS) : undefined}
      maxLength={MaxLength.DiscoveryTag}
      value={text}
      leading={{
        type: 'tags',
        label: intl.string(t.SERVER_DISCOVERY_TAGS),
        items: tags.map((tag) => ({ id: tag, label: tag })),
        onRemove: (removed) => change(tags.filter((tag) => !new Set(removed).has(tag))),
      }}
      onKeyDown={handleKeyDown}
      onChange={setText}
      onBlur={addTag}
    />
  );
};
