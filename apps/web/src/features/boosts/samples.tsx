import { PowerupSku, type BoostSlot, type PowerupListing } from '@discord/core';
import { openModal } from 'discord-mana';
import { sampleGuild, sampleUsers, type ModalSamples } from '@/features/modal-gallery';
import { client } from '@/shared/lib/client';
import packs from './assets/badge-packs.png';
import { BoostsScreen } from './components/screen/BoostsScreen';
import { openPowerup } from './lib/openPowerup';
import { boostModals } from './modals';
import styles from './boostSamples.module.css';

const createListing = (
  skuId: string,
  type: 'level' | 'perk',
  summary: string,
  cost: number,
  rest: { description?: string; needs?: string; slots?: number[]; features?: string[] } = {},
): PowerupListing => ({
  id: skuId,
  summary,
  description: rest.description,
  powerup_metadata: { category_type: type, static_image_url: packs },

  sku: {
    id: skuId,
    dependent_sku_id: rest.needs,

    powerup_metadata: {
      boost_price: cost,

      guild_features: rest.slots && {
        additional_emoji_slots: rest.slots[0],
        additional_sticker_slots: rest.slots[1],
        additional_sound_slots: rest.slots[2],
        features: rest.features ?? [],
      },
    },
  },
});

const LISTINGS = [
  createListing(PowerupSku.Level1, 'level', 'Level 1', 2, {
    slots: [50, 10, 16],
    features: ['VIDEO_QUALITY_1080_60FPS', 'AUDIO_BITRATE_128_KBPS', 'INVITE_SPLASH', 'ANIMATED_ICON'],
  }),
  createListing(PowerupSku.Level2, 'level', 'Level 2', 5, {
    needs: PowerupSku.Level1,
    slots: [50, 15, 12],
    features: ['AUDIO_BITRATE_256_KBPS', 'ROLE_ICONS', 'MAX_FILE_SIZE_50_MB', 'BANNER'],
  }),
  createListing(PowerupSku.Level3, 'level', 'Level 3', 7, {
    needs: PowerupSku.Level2,
    slots: [100, 30, 12],
    features: ['ANIMATED_BANNER', 'AUDIO_BITRATE_384_KBPS', 'VANITY_URL', 'MAX_FILE_SIZE_100_MB'],
  }),
  createListing(PowerupSku.ServerTag, 'perk', 'Server Tag', 3, {
    description: 'Let your members represent your server everywhere on Discord.',
  }),
  createListing(PowerupSku.RoleStyles, 'perk', 'Enhanced Role Styles', 3, {
    description: 'Make certain roles stand out with animated, vibrant gradients.',
  }),
  createListing(PowerupSku.VanityUrl, 'perk', 'Custom Invite Link', 5, {
    description: 'Make it easy to find and join your server.',
  }),
  createListing(PowerupSku.PetBadges, 'perk', 'Pet Pack', 3, {
    description: 'Pet Pack',
    needs: PowerupSku.ServerTag,
  }),
  createListing(PowerupSku.FlexBadges, 'perk', 'Flex Pack', 5, {
    description: 'Flex Pack',
    needs: PowerupSku.ServerTag,
  }),
];

const createSlot = (id: string, changes: Partial<BoostSlot> = {}): BoostSlot => ({
  id,
  subscription_id: '900',
  premium_guild_subscription: null,
  canceled: false,
  cooldown_ends_at: null,
  ...changes,
});

const SLOTS = [
  createSlot('901'),
  createSlot('902'),
  createSlot('903', {
    premium_guild_subscription: { id: '950', guild_id: sampleGuild.id, user_id: sampleUsers.me.id },
  }),
];

const guildId = sampleGuild.id;

/** Opens something about a perk or level. */
const withPowerup = async (skuId: string, open: (powerup: Parameters<typeof openPowerup>[1]) => unknown) => {
  const [catalog] = await Promise.all([
    client.boosts.loadCatalog(guildId),
    client.boosts.loadEntitlements(guildId, { force: true }),
  ]);

  const powerup = catalog?.find((other) => other.skuId === skuId);

  return powerup && open(powerup);
};

const show = (skuId: string) => () => withPowerup(skuId, (powerup) => openPowerup(guildId, powerup));

const disable = (skuId: string) => () => {
  return withPowerup(skuId, (powerup) => boostModals.disablePowerup.open({ guildId, powerup }));
};

const enabled = (skuId: string) => () => {
  return withPowerup(skuId, (powerup) => boostModals.powerupEnabled.open({ guildId, powerup }));
};

const getGuild = () => client.stores.guilds.getState().guilds[guildId];

export const samples: ModalSamples = {
  title: 'Server boosts',

  answers: [
    ['GET', /\/store\/published-listings\/skus$/, () => LISTINGS],
    ['GET', /\/powerups$/, () => []],
    ['GET', /\/premium\/subscriptions$/, () => []],
    ['GET', /\/subscription-slots$/, () => SLOTS],
  ],

  modals: {
    'Server Boosts page': () =>
      openModal(() => (
        <div className={styles.screen}>
          <BoostsScreen guildId={guildId} />
        </div>
      )),

    'Boost level 1': show(PowerupSku.Level1),
    'Boost level 3': show(PowerupSku.Level3),
    'Perk with a tag': show(PowerupSku.ServerTag),
    'Perk with role styles': show(PowerupSku.RoleStyles),
    'Perk with a link': show(PowerupSku.VanityUrl),
    'Badge packs': () => withPowerup(PowerupSku.PetBadges, () => boostModals.badgePacks.open({ guildId })),
    'Level enabled': enabled(PowerupSku.Level1),
    'Perk enabled': enabled(PowerupSku.ServerTag),
    'Disable a level': disable(PowerupSku.Level1),
    'Disable a perk': disable(PowerupSku.RoleStyles),

    'Use boosts': async () => {
      await client.boosts.loadSlots({ force: true });
      void boostModals.applyBoosts.open({ guild: getGuild() });
    },

    'Use one boost': () => boostModals.applyBoosts.open({ guild: getGuild(), slots: [SLOTS[0]] }),
    'Pick a server for a boost': () => boostModals.applyBoosts.open({ slots: [SLOTS[0]] }),
    'Move a boost': () => boostModals.applyBoosts.open({ slots: [SLOTS[2]] }),
  },
};
