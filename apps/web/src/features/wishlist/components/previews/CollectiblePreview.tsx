import { CollectibleType, type WishlistCollectible } from '@discord/core';
import type { APINameplateData, APIProfileFrame, APIProfileUser, ProfileEffectConfig } from 'discord-mana';
import { DecorationPreview } from './DecorationPreview';
import { EffectPreview } from './EffectPreview';
import { FramePreview } from './FramePreview';
import { NameplateListPreview } from './NameplateListPreview';
import styles from './CollectiblePreview.module.css';

interface CollectiblePreviewProps {
  collectible: WishlistCollectible;
  owner: APIProfileUser;
  isHighlighted: boolean;
}

/** One decoration, effect, nameplate or frame. */
export const CollectiblePreview = ({ collectible, owner, isHighlighted }: CollectiblePreviewProps) => {
  const value: unknown = collectible;

  switch (collectible.type) {
    case CollectibleType.AvatarDecoration:
      return <DecorationPreview decoration={collectible} owner={owner} isHighlighted={isHighlighted} />;

    case CollectibleType.ProfileEffect:
      return (
        <div className={styles.effect}>
          <EffectPreview effect={value as ProfileEffectConfig} isHighlighted={isHighlighted} />
        </div>
      );

    case CollectibleType.Nameplate:
      return <NameplateListPreview nameplate={value as APINameplateData} owner={owner} isHighlighted={isHighlighted} />;

    case CollectibleType.ProfileFrame:
      return <FramePreview frame={value as APIProfileFrame} />;

    default:
      return null;
  }
};
