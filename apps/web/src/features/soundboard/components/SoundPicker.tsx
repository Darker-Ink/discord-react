import { getUserSetting, searchSounds, type Channel, type SoundboardSound } from '@discord/core';
import { intl, t } from '@discord/i18n';
import {
  Clickable,
  createExpressionPickerStore,
  Emoji,
  ExpressionGuildIcon,
  ExpressionPickerInspector,
  ExpressionPickerList,
  SearchBar,
  Spinner,
  useActiveCategoryOnScroll,
  VoiceNormalIcon,
  VoiceXIcon,
  type ExpressionPickerListHandle,
} from 'discord-mana';
import { useEffect, useRef, useState, useSyncExternalStore, type MouseEvent } from 'react';
import { useSoundLock } from '@/features/soundboard/hooks/useSoundLock';
import { useSoundSections } from '@/features/soundboard/hooks/useSoundSections';
import { toItems, type SoundItem, type SoundSection } from '@/features/soundboard/lib/soundSections';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useGuild } from '@/shared/hooks/useEntities';
import { useSounds } from '@/features/soundboard/hooks/useSounds';
import { client } from '@/shared/lib/client';
import { AddSoundButton } from './AddSoundButton';
import { SoundButton } from './SoundButton';
import { SoundCategories } from './SoundCategories';
import styles from './SoundPicker.module.css';
import { SoundSectionHeading } from './SoundSectionHeading';

const COLUMNS = 3;

/** In pixels, with the space under it. */
const ROW_HEIGHT = 48;
const HEADING_HEIGHT = 32;

/** The next section counts as open shortly before it's at the top. */
const SCROLL_OFFSET = 20;

const toRows = (items: SoundItem[]) => {
  return Array.from({ length: Math.ceil(items.length / COLUMNS) }, (_, row) =>
    items.slice(row * COLUMNS, (row + 1) * COLUMNS),
  );
};

/** Names the sound under the mouse. The sounds found may be from any server. */
const Inspector = ({ sound, isFavorite }: { sound: SoundboardSound; isFavorite: boolean }) => {
  const guild = useGuild(sound.guild_id);

  return (
    <ExpressionPickerInspector
      graphicPrimary={
        (sound.emoji_id || sound.emoji_name) && (
          <Emoji className={styles.emoji} emojiId={sound.emoji_id} emojiName={sound.emoji_name} />
        )
      }
      graphicSecondary={guild && <ExpressionGuildIcon guild={{ ...guild, emojis: [] }} />}
      titlePrimary={sound.name}
      titleSecondary={guild?.name}
      favoriteLabel={isFavorite ? intl.string(t.SOUNDBOARD_QUICK_ACCESS_PICKER_FAVORITE_TOOLTIP) : undefined}
    />
  );
};

interface SoundPickerProps {
  /** Where the sounds play. Null to choose one from everywhere. */
  channel: Channel | null;

  /** Called in place of playing the sound. */
  onSelect?: (sound: SoundboardSound) => void;

  /** Opens how loud the sounds are. */
  onOpenVolume: (event: MouseEvent<HTMLElement>) => void;
}

/** Every sound that the user knows, to play it for everyone in the call. */
export const SoundPicker = ({ channel, onSelect, onOpenVolume }: SoundPickerProps) => {
  const [store] = useState(createExpressionPickerStore);
  const listRef = useRef<ExpressionPickerListHandle>(null);
  const isScrollingRef = useRef(false);
  const { activeCategoryIndex, searchQuery } = useSyncExternalStore(store.subscribeAll, store.getState);
  const [hovered, setHovered] = useState<SoundboardSound | null>(null);
  const { sections, known, isLoading } = useSoundSections(channel);
  const { favoriteIds } = useSounds(channel);
  const getLock = useSoundLock(channel);

  const { collapsedKeys, volume } = useClientStore('userSettings', ({ settings }) => ({
    collapsedKeys: getUserSetting(settings, 'soundboardPickerCollapsedSections'),
    volume: getUserSetting(settings, 'soundboard').volume,
  }));

  const found = searchQuery === '' ? [] : searchSounds(known, searchQuery);

  const shown: SoundSection[] =
    searchQuery === '' ? sections : [{ key: 'search', type: 'search', items: toItems(found) }];

  const rowsBySection = shown.map(({ key, items }) => (collapsedKeys.includes(key) ? [] : toRows(items)));

  /** After a search it's the first one until the mouse is on another. */
  const inspected = hovered && found.includes(hovered) ? hovered : found.at(0);
  const VolumeIcon = volume === 0 ? VoiceXIcon : VoiceNormalIcon;

  const handleScroll = useActiveCategoryOnScroll({
    activeCategoryIndex,
    listRef,
    isScrolling: isScrollingRef,
    scrollOffset: SCROLL_OFFSET,
    onActiveCategoryIndexChange: store.setActiveCategoryIndex,
  });

  useEffect(() => listRef.current?.scrollTo(0), [searchQuery]);

  const toggleSection = (key: string) => {
    client.settings.set(
      'soundboardPickerCollapsedSections',
      collapsedKeys.includes(key) ? collapsedKeys.filter((other) => other !== key) : [...collapsedKeys, key],
    );
  };

  const getIsLocked = ({ items }: SoundSection) => {
    return !onSelect && items.every((item) => item.type === 'sound' && getLock(item.sound) === 'nitro');
  };

  if (isLoading) {
    return (
      <div className={`${styles.picker} ${styles.loading}`}>
        <Spinner />
      </div>
    );
  }

  return (
    <div className={styles.picker}>
      <div className={styles.header}>
        <div className={styles.search}>
          <SearchBar
            autoFocus
            query={searchQuery}
            placeholder={intl.string(t.SOUNDBOARD_SEARCH_PLACEHOLDER)}
            onChange={store.setSearchQuery}
            onClear={() => store.setSearchQuery('')}
          />
        </div>

        <Clickable
          className={styles.volume}
          aria-label={intl.string(t.USER_SETTINGS_INCOMING_SOUNDBOARD_VOLUME)}
          onClick={onOpenVolume}
        >
          <VolumeIcon size="md" color="currentColor" />
        </Clickable>
      </div>

      <SoundCategories sections={sections} store={store} listRef={listRef} getIsLocked={getIsLocked} />

      <div className={styles.list} onMouseLeave={() => setHovered(null)}>
        {searchQuery !== '' && found.length === 0 ? (
          <div className={styles.empty}>{intl.string(t.SOUNDBOARD_SEARCH_EMPTY_STATE_BODY)}</div>
        ) : (
          <ExpressionPickerList
            ref={listRef}
            stickyHeaders
            onScroll={handleScroll}
            rowCount={rowsBySection.flat().length}
            rowCountBySection={rowsBySection.map((rows) => rows.length)}
            rowHeight={ROW_HEIGHT}
            sectionHeaderHeight={HEADING_HEIGHT}
            renderSection={(index, children) => <div key={shown[index].key}>{children}</div>}
            renderSectionHeader={(index) => (
              <SoundSectionHeading
                key="heading"
                section={shown[index]}
                isCollapsed={collapsedKeys.includes(shown[index].key)}
                onToggle={() => toggleSection(shown[index].key)}
              />
            )}
            renderRow={(row, { sectionIndex, sectionRowIndex }) => (
              <div key={row} className={styles.row}>
                {rowsBySection[sectionIndex][sectionRowIndex].map((item) =>
                  item.type === 'add' ? (
                    <AddSoundButton key="add" guild={item.guild} />
                  ) : (
                    <SoundButton
                      key={item.sound.sound_id}
                      sound={item.sound}
                      channel={channel}
                      isDisabled={false}
                      isLocked={!onSelect && getLock(item.sound) !== null}
                      onSelect={onSelect}
                      isFavorite={favoriteIds.includes(item.sound.sound_id)}
                      onHover={() => setHovered(item.sound)}
                    />
                  ),
                )}
              </div>
            )}
          />
        )}
      </div>

      {inspected && (
        <div className={styles.inspector}>
          <Inspector sound={inspected} isFavorite={favoriteIds.includes(inspected.sound_id)} />
        </div>
      )}
    </div>
  );
};
