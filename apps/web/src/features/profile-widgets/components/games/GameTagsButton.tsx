import { GAME_TAGS, toggleGameTag } from '@discord/core';
import { intl, t } from '@discord/i18n';
import {
  Clickable,
  Menu,
  MenuCheckboxItem,
  MenuGroup,
  MenuRadioItem,
  Popout,
  Text,
  useUserProfileI18n,
} from 'discord-mana';
import { useRef } from 'react';
import styles from './GameTagsButton.module.css';

interface GameTagsButtonProps {
  tags: string[];
  onChange: (tags: string[]) => void;
}

/** Opens a menu with everything that the user can say about a game. */
export const GameTagsButton = ({ tags, onChange }: GameTagsButtonProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const { GAME_TAG_NAMES: names } = useUserProfileI18n();
  const label = intl.string(t.WIDGET_ADD_TAGS);
  const toggle = (tag: string) => onChange(toggleGameTag(tags, tag));

  const renderCheckbox = (tag: string) => (
    <MenuCheckboxItem key={tag} id={tag} label={names[tag]} checked={tags.includes(tag)} action={() => toggle(tag)} />
  );

  const skillLevels: readonly string[] = GAME_TAGS.skillLevel;
  const skillLevel = tags.find((tag) => skillLevels.includes(tag));

  return (
    <div ref={ref}>
      <Popout
        targetElementRef={ref}
        position="right"
        align="top"
        renderPopout={({ closePopout }) => (
          <Menu navId="game-tags" aria-label={label} className={styles.menu} onClose={closePopout} onSelect={undefined}>
            <MenuGroup label={intl.string(t.WIDGETS_TAG_LABEL_SKILL_LEVEL)}>
              <MenuRadioItem
                id="no-skill-level"
                group="skill-level"
                label={intl.string(t.NONE)}
                checked={skillLevel === undefined}
                action={() => skillLevel && toggle(skillLevel)}
              />

              {skillLevels.map((tag) => (
                <MenuRadioItem
                  key={tag}
                  id={tag}
                  group="skill-level"
                  label={names[tag]}
                  checked={tag === skillLevel}
                  action={() => tag !== skillLevel && toggle(tag)}
                />
              ))}
            </MenuGroup>

            <MenuGroup label={intl.string(t.WIDGETS_TAG_LABEL_RATING)}>
              {GAME_TAGS.rating.map(renderCheckbox)}
            </MenuGroup>

            <MenuGroup label={intl.string(t.WIDGETS_TAG_LABEL_LOOKING_FOR)}>
              {GAME_TAGS.lookingFor.map(renderCheckbox)}
            </MenuGroup>
          </Menu>
        )}
      >
        {(triggerProps) => (
          <Clickable {...triggerProps} className={styles.button} aria-label={label}>
            <Text variant="footnote/medium" color="none">
              {intl.string(t.WIDGET_PLUS_TAGS)}
            </Text>
          </Clickable>
        )}
      </Popout>
    </div>
  );
};
