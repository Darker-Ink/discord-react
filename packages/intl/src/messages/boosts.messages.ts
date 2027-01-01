import { defineMessages } from '@discord/intl';

export const meta = { translationsPath: './boosts' };

export default defineMessages({
  BOOSTING_MARKETING_REDESIGN_EXPERIMENT_PERK_ANIMATED_GUILD_BANNER: 'Animated Server Banner',
  BOOSTING_MARKETING_REDESIGN_EXPERIMENT_PERK_ANIMATED_GUILD_ICON: 'Animated Server Icon',
  BOOSTING_MARKETING_REDESIGN_EXPERIMENT_PERK_AUDIO_QUALITY: 'Better Quality Audio',
  BOOSTING_MARKETING_REDESIGN_EXPERIMENT_PERK_CUSTOM_EMOJI: '{numEmojiSlots, number} Emoji Slots',
  BOOSTING_MARKETING_REDESIGN_EXPERIMENT_PERK_CUSTOM_SOUNDS:
    '{numSoundboardSlots, plural, one {# Soundboard Slot} other {# Soundboard Slots}}',
  BOOSTING_MARKETING_REDESIGN_EXPERIMENT_PERK_GUILD_BANNER: 'Server Banner',
  BOOSTING_MARKETING_REDESIGN_EXPERIMENT_PERK_GUILD_BANNER_ANIMATED: 'Animated Server Banner',
  BOOSTING_MARKETING_REDESIGN_EXPERIMENT_PERK_HIGHEST_AUDIO_QUALITY: 'Highest Quality Audio',
  BOOSTING_MARKETING_REDESIGN_EXPERIMENT_PERK_INVITE_SPLASH: 'Custom Server Invite Banner',
  BOOSTING_MARKETING_REDESIGN_EXPERIMENT_PERK_LARGER_FILE_UPLOADS: '{uploadSizeLimit} File Uploads',
  BOOSTING_MARKETING_REDESIGN_EXPERIMENT_PERK_ROLE_ICONS: 'Custom Role Icons',
  BOOSTING_MARKETING_REDESIGN_EXPERIMENT_PERK_STREAM_QUALITY: 'HD Streaming',
  BOOSTING_MARKETING_REDESIGN_EXPERIMENT_PERK_VANITY_URL: 'Custom Server Invite Link',
  FILE_UPLOAD_LIMIT_BOOSTED_GUILD_TIER_2: '50MB',
  FILE_UPLOAD_LIMIT_BOOSTED_GUILD_TIER_3: '100MB',
  GUILD_BOOSTING_USER_SETTINGS_ACTIVE_BOOSTS_DESCRIPTION:
    'These are your purchased Boosts, powering your favorite servers. [Learn more]({helpdeskArticle})',
  GUILD_BOOSTING_USER_SETTINGS_APPLIED_GUILD_BOOST_UNKNOWN_GUILD: 'Unknown Server',
  GUILD_BOOSTING_USER_SETTINGS_BOOST_ANY_SERVER: 'Boost any server',
  GUILD_BOOSTING_USER_SETTINGS_BOOST_COOLDOWN: 'Cooldown until {date}',
  GUILD_BOOSTING_USER_SETTINGS_DESCRIPTION:
    'Boosting a server unlocks perks for everyone in that server. You can manage your Boosts here (add, subtract, cancel — just beware the 7 day cooldown). [Learn more]({helpdeskArticle})',
  GUILD_BOOSTING_USER_SETTINGS_HEADING_UNAPPLIED_GUILD_BOOST_HEADING_V2:
    'Your {numUnappliedGuildBoostSlots, plural, one {Boost} other {Boosts}} {numUnappliedGuildBoostSlots, plural, one {is} other {are}} waiting!',
  GUILD_BOOSTING_USER_SETTINGS_HEADING_UNAPPLIED_GUILD_BOOST_SUBHEADING:
    'Just waiting here until you choose a server to give {numUnappliedGuildBoostSlots, plural, one {it} other {them}} to!',
  GUILD_BOOSTING_USER_SETTINGS_PERK_ANIMATED_GUILD_ICON: 'an animated server icon',
  GUILD_BOOSTING_USER_SETTINGS_PERK_AUDIO_QUALITY: '{bitrate}kbps audio quality',
  GUILD_BOOSTING_USER_SETTINGS_PERK_CUSTOM_ROLE_ICONS: 'custom role icons',
  GUILD_BOOSTING_USER_SETTINGS_PERK_EMOJI_SLOTS: '{numEmojiSlots} emoji slots',
  GUILD_BOOSTING_USER_SETTINGS_PERK_GUILD_BANNER: 'a server banner',
  GUILD_BOOSTING_USER_SETTINGS_PERK_GUILD_INVITE_BACKGROUND: 'a server invite background',
  GUILD_BOOSTING_USER_SETTINGS_PERK_SOUNDBOARD_SLOTS: '{numSoundboardSlots} soundboard slots',
  GUILD_BOOSTING_USER_SETTINGS_PERK_STICKER_SLOTS: '{numStickerSlots} sticker slots',
  GUILD_BOOSTING_USER_SETTINGS_PERK_STREAM_QUALITY: '{resolution} & {framerate}fps stream quality',
  GUILD_BOOSTING_USER_SETTINGS_PERK_TEMPLATE: 'This Boost helped unlock **{perk}** for everyone',
  GUILD_BOOSTING_USER_SETTINGS_PERK_UPLOAD_SIZE_LIMIT: '{filesize} upload size limit',
  GUILD_BOOSTING_USER_SETTINGS_PERK_VANITY_URL: 'a custom invite link',
  GUILD_BOOSTING_USER_SETTINGS_PERK_VIDEO_STAGE_SEATS: '{numVideoStageSeats} video stage seats',
  GUILD_BOOSTING_USER_SETTINGS_SUBTITLE_ACTIVE_BOOSTS: 'Active Boosts',
  GUILD_BOOSTING_USER_SETTINGS_UNAPPLIED_GUILD_BOOST_DESCRIPTION: 'Looks like this Boost could use a new home!',
  GUILD_SETTINGS_BOOST_PERKS: 'Boost Perks',
  GUILD_SETTINGS_GUILD_PREMIUM_PERK_TITLE_TIER_ANY_AUDIO_QUALITY: '{bitrate, number} kbps audio quality',
  GUILD_SUBSCRIPTION_PURCHASE_MODAL_ACTIVATED_CLOSE_BUTTON: 'Nice!',
  NAVIGATE_TO_GUILD: 'Go to server',
  POWERUP_COOLDOWN_WARNING:
    "This perk can't be disabled within {cooldownDays, plural, one {# day} other {# days}} of enabling.",
  POWERUP_GROUP_BADGE_PACKS_DESCRIPTION: 'Stand out with special, themed badge packs for your Server Tag.',
  POWERUP_GROUP_BADGE_PACKS_MODAL_DESCRIPTION: 'Make your Server Tag stand out with exclusive icons.',
  POWERUP_GROUP_BADGE_PACKS_MODAL_EDIT_BUTTON: 'Edit Server Tag',
  POWERUP_GROUP_BADGE_PACKS_MODAL_INFO: 'The Server Tag perk is required to unlock Badge Packs.',
  POWERUP_GROUP_BADGE_PACKS_TITLE: 'Server Tag Badge Packs',
  POWERUP_GROUP_BADGE_PACKS_VIEW_CTA: 'View Packs',
  POWERUP_GROUP_BADGE_PACKS_VIEW_CTA_TOOLTIP: 'You must activate the Server Tag perk first',
  POWERUP_PREVIEW_MODAL_UNBUNDLED_PERK_DESCRIPTION:
    'If you reach {level}, this perk is included and your boosts become available for other perks.',
  POWERUP_PREVIEW_MODAL_VANITY_URL_PERK_DISCLAIMER:
    'Configure this perk in the Server Settings. Custom URLs may be subject to limitations based on availability or content.',
  POWERUP_WARNING_DESCRIPTION_BADGE_PACKS_DISABLED:
    'If this perk is disabled, your Server Tag will be reset to a default badge.',
  POWERUP_WARNING_DESCRIPTION_LEVEL_VANITY_DISABLED:
    'If you choose to disable this perk, you will immediately lose access to your Custom Invite Link, but the URL will be reserved for you for 30 days.',
  POWERUP_WARNING_DESCRIPTION_LEVEL_VANITY_DISABLED_NOT_CONFIGURED:
    'If you choose to disable this perk, you will immediately lose access to your Custom Invite Link, but if you have set a custom URL, it will be reserved for you for 30 days.',
  POWERUP_WARNING_VANITY_URL_DISABLED:
    "Your Custom Invite Link will stop working immediately, but the URL will be reserved for you for 30 more days before it's released.",
  PREMIUM_GUILD_BOOST_ACTIVATED_DESCRIPTION:
    'You just Boosted {guildName} **{guildSubscriptionQuantity, plural, one {# time} other {# times}}**.',
  PREMIUM_GUILD_BOOST_ACTIVATED_TITLE: 'Boost Activated',
  PREMIUM_GUILD_BOOST_THIS_SERVER: 'Boost this server',
  PREMIUM_GUILD_BOOST_TRANSFERRED_DESCRIPTION: 'You just Boosted {guildName}.',
  PREMIUM_GUILD_BOOST_TRANSFERRED_TITLE: 'Boost Transferred',
  PREMIUM_GUILD_COOLDOWN_AVAILABLE_COUNTDOWN_DAYS:
    'Cooldown! Boost cannot be moved for {days, plural, one {# day} other {# days}}.',
  PREMIUM_GUILD_COOLDOWN_AVAILABLE_COUNTDOWN_HOURS:
    'Cooldown! Boost cannot be moved for {hours, plural, one {# hour} other {# hours}} and {minutes, plural, one {# minute} other {# minutes}}.',
  PREMIUM_GUILD_COOLDOWN_AVAILABLE_COUNTDOWN_MINUTES:
    'Cooldown! Boost cannot be moved for {minutes, plural, one {# minute} other {# minutes}}.',
  PREMIUM_GUILD_PERKS_MODAL_BUTTON_SUBSCRIBE_THIS_SERVER: 'Boost This Server',
  PREMIUM_GUILD_PERKS_MODAL_HEADER_SUBSCRIPTION_COUNT:
    '{subscriptions, plural, =0 {No Boosts} one {# Boost} other {# Boosts}}',
  PREMIUM_GUILD_SUBSCRIBE_CONFIRM_BLURB: 'Ready to Boost this server?',
  PREMIUM_GUILD_SUBSCRIBE_CONFIRM_CONFIRMATION: '{slotCount, plural, one {Boost} other {Boost # times}}',
  PREMIUM_GUILD_SUBSCRIBE_CONFIRM_COOLDOWN_WARNING:
    'Boosting this server will prevent transferring {slotCount, plural, one {this Boost} other {these Boosts}} to another server for {days, plural, one {# day} other {# days}}.',
  PREMIUM_GUILD_SUBSCRIBE_CONFIRM_TRANSFER_BLURB:
    'Are you sure you want to transfer {slotCount, plural, one {this Server Boost} other {these Server Boosts}}? {guildCount, plural, one {The current server} other {The current servers}} will lose progress if you continue.',
  PREMIUM_GUILD_SUBSCRIBE_CONFIRM_TRANSFER_FROM_GUILD: 'Current {guildCount, plural, one {server} other {servers}}',
  PREMIUM_GUILD_SUBSCRIBE_CONFIRM_TRANSFER_TO_GUILD: 'Move {slotCount, plural, one {boost} other {boosts}} to',
  PREMIUM_GUILD_SUBSCRIBE_SEARCH_GUILD_PLACEHOLDER: 'Search servers',
  PREMIUM_GUILD_SUBSCRIBE_SELECT_GUILD_HEADER: 'Select a Server',
  PREMIUM_GUILD_SUBSCRIBE_SELECT_GUILD_TRANSFER_HEADER: 'Select a server to transfer to',
  PREMIUM_GUILD_SUBSCRIBE_UNUSED_SLOTS_CANCEL: 'Cancel',
  PREMIUM_GUILD_SUBSCRIBE_UNUSED_SLOTS_COUNTER: 'Server Boost(s)',
  PREMIUM_GUILD_SUBSCRIBE_UNUSED_SLOTS_DESCRIPTION:
    'You have some unused Boosts. How many do you want to use for this server?',
  PREMIUM_GUILD_SUBSCRIBE_UNUSED_SLOTS_HEADER: 'Unused Boosts',
  PREMIUM_GUILD_SUBSCRIBE_UNUSED_SLOTS_NEXT: 'Next',
  PREMIUM_GUILD_SUBSCRIPTION: 'Boost',
  PREMIUM_GUILD_SUBSCRIPTION_APPLY_GUILD_NOT_FOUND: "Couldn't find any guilds by that name.",
  PREMIUM_GUILD_SUBSCRIPTION_DURATION_SHORTENED: 'Since {date, date, medium}',
  PREMIUM_GUILD_SUBSCRIPTION_TRANSFER_BUTTON: 'Transfer Boost',
  PREMIUM_GUILD_SUBSCRIPTION_TRANSFER_BUTTON_DISABLED_TOOLTIP: 'This Boost is on cooldown',
  PREMIUM_GUILD_SUBSCRIPTION_TRANSFER_HERE: 'Transfer here',
  RECENT_ACTIVITY: 'Recent Activity',
  SKILL_TREES_AND_MORE: '...and more!',
  SKILL_TREES_BOOST_AVAILABLE: 'Available',
  SKILL_TREES_BOOST_HEADER: 'Server Boosts',
  SKILL_TREES_BOOST_SPENT: 'Spent',
  SKILL_TREES_BOOST_TOTAL: 'Total',
  SKILL_TREES_CHANNEL_SIDBAR_HEADER: 'Server Boosts',
  SKILL_TREES_HOW_BOOSTS_WORK_MEMBER_DESCRIPTION_BOOSTER:
    'Continue Boosting this server to unlock new perks for everyone! [Learn More]({onClick})',
  SKILL_TREES_HOW_BOOSTS_WORK_MEMBER_DESCRIPTION_NON_BOOSTER:
    'Boosting will unlock new perks for you and everyone in this server! [Learn More]({onClick})',
  SKILL_TREES_HOW_BOOSTS_WORK_MEMBER_TITLE_BOOSTER: 'Unlock More Perks',
  SKILL_TREES_HOW_BOOSTS_WORK_MEMBER_TITLE_NON_BOOSTER: 'Become a Server Booster',
  SKILL_TREES_LEARN_MORE: '[Learn More]({helpDeskArticle})',
  SKILL_TREES_LEVEL_PERK_EMOJI: '{totalEmojis} Server Emoji Slots (+{additionalEmojis})',
  SKILL_TREES_LEVEL_PERK_SOUNDBOARD: '{totalSoundboards} Soundboard Slots (+{additionalSoundboards})',
  SKILL_TREES_LEVEL_PERK_STICKER: '{totalStickers} Custom Sticker Slots (+{additionalStickers})',
  SKILL_TREES_OVERVIEW_LEVELS_DESCRIPTION:
    'Your server will automatically “level up” once it has enough available Boosts.',
  SKILL_TREES_OVERVIEW_LEVELS_TITLE: 'Levels',
  SKILL_TREES_OVERVIEW_PERKS_DESCRIPTION_V2:
    'Individual perks that can be unlocked using available Boosts. No level required.',
  SKILL_TREES_OVERVIEW_PERKS_TITLE: 'Additional Perks',
  SKILL_TREES_PARTNER_SERVER_NOTICE_DESCRIPTION_V2:
    'Your server has the perks of every level, plus some additional ones. Any other perks still need to be purchased with boosts',
  SKILL_TREES_SIDEBAR_NOTICE: 'Notices',
  SKILL_TREES_SKILL_ACTIVATED_DESCRIPTION: 'In your server, go to Server Settings to start customizing {perkName}',
  SKILL_TREES_SKILL_ACTIVATED_TITLE: '{perkName} enabled!',
  SKILL_TREES_SKILL_ACTIVATE_DISABLED_REASON: 'You must activate {perk} first.',
  SKILL_TREES_SKILL_ACTIVATE_LEVEL: 'Enable',
  SKILL_TREES_SKILL_ACTIVATE_PERK: 'Enable',
  SKILL_TREES_SKILL_ACTIVATE_PERK_WITH_ICON: 'Enable $[dot](dotHook) $[boostIcon](boostIconHook) {boostCount}',
  SKILL_TREES_SKILL_ACTIVE: 'Enabled',
  SKILL_TREES_SKILL_CANNOT_DEACTIVATE_PERK: "Can't Disable",
  SKILL_TREES_SKILL_CANNOT_DEACTIVATE_PERK_DESCRIPTION: 'Included in {perkName}',
  SKILL_TREES_SKILL_CONFIGURE: 'Configure',
  SKILL_TREES_SKILL_DEACTIVATED_DESCRIPTION: 'Are you sure you want to disable {perk}?',
  SKILL_TREES_SKILL_DEACTIVATED_TITLE: 'Disable {perk}?',
  SKILL_TREES_SKILL_DEACTIVATE_DISABLED_REASON: 'You must deactivate {perk} first.',
  SKILL_TREES_SKILL_DEACTIVATE_LEVEL: 'Disable',
  SKILL_TREES_SKILL_DEACTIVATE_PERK: 'Disable Perk',
  SKILL_TREES_SKILL_DEACTIVATE_PERK_DESCRIPTION: 'Get {boostCount, plural, one {# Boost} other {# Boosts}} back.',
  SKILL_TREES_SKILL_DEACTIVATE_PERK_WITH_ICON: 'Disable Perk $[dot](dotHook) $[boostIcon](boostIconHook) {boostCount}',
  SKILL_TREES_SKILL_WARNING: 'Expires {dateString}',
  SKILL_TREES_SKILL_WARNING_DESCIRPTION_LEVEL_VANITY: 'You will lose your custom invite url immediately.',
  SKILL_TREES_SKILL_WARNING_DESCRIPTION_ALL_MEMBERS:
    'If you choose to disable this perk, {perk} will be removed from all members.',
  SKILL_TREES_SKILL_WARNING_DESCRIPTION_DEFAULT:
    'If you choose to disable this perk, {perk} will be removed from {memberCount, plural, one {# member} other {# members}}.',
  SKILL_TREES_SKILL_WARNING_TITLE: 'Warning',
  SKILL_TREES_WARNING_DESCRIPTION:
    'This server needs {boostCount, plural, one {# more Boost} other {# more Boosts}} to keep these perks: {perksString}',
  SKILL_TREES_WARNING_TITLE: 'You’re about to lose perks!',
  SYSTEM_MESSAGE_GUILD_MEMBER_ADDED_BOOST: 'gave 1 boost.',
  SYSTEM_MESSAGE_GUILD_MEMBER_BOOST_EXPIRED: '1 boost expired.',
  SYSTEM_MESSAGE_GUILD_MEMBER_BOOST_EXPIRING: 'boost expiring {date, date, M/d}.',
  TIMESTAMP_TODAY: 'Today',
  TIMESTAMP_YESTERDAY: 'Yesterday',
  USER_PROFILE_ENTRY_POINTS_VIEW_PERK: 'View Perk',
  USER_PROFILE_ENTRY_POINTS_VIEW_PERKS: 'View Perks',
  VANITY_URL: 'Custom Invite Link',
});
