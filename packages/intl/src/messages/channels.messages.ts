import { defineMessages } from '@discord/intl';

export const meta = { translationsPath: './channels' };

export default defineMessages({
  ACTIONS: 'Actions',
  ALL_ACTIVE_THREADS: 'All Active Threads',
  CANNOT_DELETE_CHANNEL: 'Cannot Delete Channel',
  CATEGORY: 'Category',
  CATEGORY_NAME: 'Category Name',
  CATEGORY_NAME_PLACEHOLDER: 'New Category',
  CHANNELS_UNAVAILABLE_BODY:
    "You find yourself in a strange place. You don't have access to any text channels, or there are none in this server.",
  CHANNELS_UNAVAILABLE_TITLE: 'No Text Channels',
  CHANNEL_LINKED_LOBBY_CHANNEL_TOPIC_NOTICE:
    'This channel is linked to **{applicationName}** $[•](separatorHook) [Learn more]({helpdeskArticle})',
  CHANNEL_NAME_PLACEHOLDER: 'new-channel',
  CHANNEL_PERMISSIONS_ADD_MODERATOR_TITLE: 'Add Stage moderators',
  CHANNEL_PERMISSIONS_PRIVATE_CATEGORY_DESCRIPTION:
    'By making a category private, only select members and roles will be able to view this category. Linked channels in this category will automatically match to this setting.',
  CHANNEL_PERMISSIONS_PRIVATE_CHANNEL_DESCRIPTION_NEW:
    'Only selected members and roles will be able to view this channel.',
  CHANNEL_TYPE: 'Channel Type',
  CLONE_CHANNEL_HELP: 'A new channel will be created with the same permissions, user limit and bitrate as **{name}**.',
  CONFIRM_CHANNEL_DRAG_TITLE: 'Sync permissions?',
  CREATE_CATEGORY: 'Create Category',
  CREATE_CHANNEL_MODAL_CATEGORY_PLACEHOLDER: 'Select a category',
  CREATE_MEDIA_CHANNEL_DESCRIPTION: 'Share videos, photos, and files with your members.',
  CREATE_NEWS_CHANNEL_DESCRIPTION: 'Important updates for people in and out of the server',
  CREATE_STAGE_CHANNEL_DESCRIPTION: 'Host events, panels, and Q&As for an audience',
  CREATE_TEXT_CHANNEL_DESCRIPTION: 'Send messages, images, GIFs, emoji, opinions, and puns',
  CREATE_VOICE_CHANNEL_DESCRIPTION: 'Hang out together with voice, video, and screen share',
  DELETE_CHANNEL_BODY: 'Are you sure you want to delete **{channelName}**? This cannot be undone.',
  DELETE_DEFAULT_CHANNEL_BODY: 'Deleting this channel will make your server incompatible with Community Onboarding.',
  DELETE_FAVORITES_CATEGORY_BODY:
    'Are you sure you want to delete **{channelName}** from Favorites? Conversations under this category will be uncategorized.',
  DELETE_FAVORITES_CATEGORY_CONFIRM: 'Remove Category',
  DELETE_FAVORITES_CHANNEL_BODY:
    'Are you sure you want to remove **{channelName}** from Favorites? You can add **{channelName}** back into Favorites at any time.',
  DELETE_FAVORITES_CHANNEL_CONFIRM: 'Remove Channel',
  DELETE_FAVORITES_CHANNEL_TITLE: 'Remove from Favorites',
  DELETE_FORUM_POST_CONFIRM_BODY:
    'Are you sure you want to delete **{postName}**? All message replies will also be deleted. This cannot be undone.',
  DELETE_FORUM_POST_OP_CONFIRM_BODY: 'Are you sure you want to delete **{postName}**? This cannot be undone.',
  DELETE_FORUM_POST_OP_WITH_REPLIES_CONFIRM_BODY:
    'Are you sure you want to delete your message? Since other members have replied to your post, only your original message will be deleted. This cannot be undone.',
  DELETE_UPDATES_CHANNEL_BODY:
    'Community Servers are required to have a Community Updates channel where Discord can send important community server updates.',
  DESIGNATE_OTHER_CHANNEL_GUIDE_RESOURCE:
    'You must remove or replace the Resource in [Server Settings > Community > Onboarding](onClick) before this channel can be deleted.',
  DESIGNATE_OTHER_CHANNEL_GUIDE_TODO:
    'You must remove or replace the To Do in [Server Settings > Community > Onboarding](onClick) before this channel can be deleted.',
  DESIGNATE_OTHER_CHANNEL_WITH_REASON:
    '{reason} You must designate another inside [Server Settings > Community > Overview](onClick) before this channel can be deleted.',
  FAVORITES_GUILD_ADD_TO_FAVORITES_DEFAULT_CATEGORY: 'Favorites',
  FAVORITES_GUILD_AUTO_ADD_JOINED_THREADS: 'Auto-add joined threads',
  FAVORITES_GUILD_AUTO_ADD_THREADS_NEVER: 'Never',
  FAVORITES_GUILD_AUTO_ADD_THREADS_OWN_CATEGORY: 'To their own category',
  FAVORITES_GUILD_AUTO_ADD_THREADS_OWN_CATEGORY_DESCRIPTION: 'All go to Auto-Added Threads',
  FAVORITES_GUILD_AUTO_ADD_THREADS_PER_SERVER_CATEGORY: 'To per-server category',
  FAVORITES_GUILD_AUTO_ADD_THREADS_PER_SERVER_CATEGORY_DESCRIPTION: 'Each server gets a category with its name',
  FAVORITES_GUILD_CLEANUP_ALL: 'All favorited threads',
  FAVORITES_GUILD_CLEANUP_AUTO_ADDED: 'Categories used for auto-add',
  FAVORITES_GUILD_PRUNE_ARCHIVED_OR_DAYS_OPTION:
    '{days, plural, one {When archived or after # day without activity} other {When archived or after # days without activity}}',
  FAVORITES_GUILD_PRUNE_NEVER: 'Never',
  FAVORITES_GUILD_PRUNE_SCOPE: 'Remove from',
  FAVORITES_GUILD_PRUNE_TIMING: 'Remove read threads',
  FAVORITES_GUILD_PRUNE_TIMING_DESCRIPTION: 'Threads with unread messages are never removed.',
  FAVORITES_GUILD_PRUNE_WHEN_ARCHIVED: 'When archived',
  FAVORITES_GUILD_REMOVE_FROM_FAVORITES: 'Remove from Favorites',
  FAVORITES_GUILD_THREAD_SETTINGS: 'Thread Settings',
  FAVORITES_GUILD_THREAD_SETTINGS_ERROR: 'We couldn’t update your Favorites. Please try again.',
  FAVORITES_RENAME_CATEGORY: 'Rename Category',
  FAVORITES_SET_NICKNAME_DESCRIPTION: 'This name will only appear in your favorites.',
  FAVORITE_ADDED: 'Added to Favorites!',
  FOLLOW: 'Follow',
  FOLLOW_MODAL_BODY:
    'Select where you want these updates to go. You can remove this at any time in Server Settings > Integrations > Channels Followed.',
  FOLLOW_MODAL_FAIL: 'Failed to follow the channel, please try again.',
  FOLLOW_MODAL_HINT: 'Only servers and channels you have webhook permissions in are shown.',
  FOLLOW_MODAL_HINT_NO_PERMS:
    "Uh oh, you don't have webhook permissions in any server you're in. Ask your server admin to give you the permission or ask them to come follow themselves!",
  FOLLOW_MODAL_TITLE: "Add this channel's updates to your server!",
  FOLLOW_MODAL_TOO_MANY_WEBHOOKS:
    'The selected channel has too many webhooks. Please remove a webhook or select another channel.',
  FOLLOW_MODAL_WARNING: 'Note: This is an age-restricted channel.',
  FOLLOW_SUCCESS_MODAL_BODY:
    'The most important updates from this channel will now show up directly in your server. Enjoy!',
  FOLLOW_SUCCESS_MODAL_HEADER_01: "What a nice addition to your server. Lookin' real spiffy in here.",
  FOLLOW_SUCCESS_MODAL_HEADER_02: "What a nice addition to your server. Lookin' real good in here.",
  FOLLOW_SUCCESS_MODAL_HEADER_03: "What a nice addition to your server. Lookin' real dapper in here.",
  FOLLOW_SUCCESS_MODAL_HEADER_04: "What a nice addition to your server. Lookin' real swanky in here.",
  FOLLOW_SUCCESS_MODAL_HEADER_05: "What a nice addition to your server. Lookin' real snazzy in here.",
  FOLLOW_SUCCESS_MODAL_HEADER_06: "What a nice addition to your server. Lookin' real dandy in here.",
  FOLLOW_SUCCESS_MODAL_HEADER_07: "What a nice addition to your server. Lookin' real cozy in here.",
  FOLLOW_SUCCESS_MODAL_HEADER_08: "What a nice addition to your server. Lookin' real nifty in here.",
  FOLLOW_SUCCESS_MODAL_HEADER_09: "What a nice addition to your server. Lookin' real neato in here",
  FOLLOW_SUCCESS_MODAL_HEADER_10: "What a nice addition to your server. Lookin' real lively in here.",
  FORM_HELP_NEWS:
    'Users can Follow this channel in their own servers. Posts you "Publish" from this channel will appear in those servers. [Learn more.]({documentationLink})',
  FORM_LABEL_CHANNEL_NAME: 'Channel Name',
  FORM_LABEL_CHANNEL_TOPIC: 'Channel Topic',
  FORM_LABEL_SELECT_CHANNEL: 'Select channel',
  FORM_LABEL_SEND_TO: 'Send to',
  FORUM_ADD_MEDIA_TO_ORIGINAL_POST_ADD: 'Add to Post',
  FORUM_ADD_MEDIA_TO_ORIGINAL_POST_DESCRIPTION_V2: 'This will add a thumbnail to your post in the list view.',
  FORUM_ADD_MEDIA_TO_ORIGINAL_POST_DONT_ADD: "Don't Add",
  FORUM_ADD_MEDIA_TO_ORIGINAL_POST_TITLE_V2: 'Add media to the original post?',
  FORUM_CHANNEL_DESCRIPTION: 'Create a space for organized discussions',
  FORUM_CHANNEL_NAME_NOTE:
    'Setting a clear title and specific purpose on your forum helps your members engage more! $[See Examples](forumUpsellHook)',
  FORUM_CHANNEL_NAME_PLACEHOLDER: 'forum-discussion',
  FORUM_CHANNEL_ONBOARDING_DEFAULT_REACTION_MODAL_DESCRIPTION:
    'Pick a default emoji that your members will use to react to a post from this channel.',
  FORUM_CHANNEL_ONBOARDING_DEFAULT_REACTION_MODAL_ERROR: 'Failed to save default reaction',
  FORUM_CHANNEL_ONBOARDING_DEFAULT_REACTION_MODAL_TITLE: 'Choose a default reaction',
  FORUM_CHANNEL_ONBOARDING_PERMISSION_MODAL_LET_EVERYONE_POST: 'Let @everyone post',
  FORUM_CHANNEL_ONBOARDING_PERMISSION_MODAL_ROLE_INPUT_PLACEHOLDER: 'Enter @role...',
  FORUM_CHANNEL_ONBOARDING_PERMISSION_MODAL_TITLE: 'Who can create a post?',
  FORUM_CHANNEL_ONBOARDING_PERMISSION_MODEL_DESCRIPTION_2:
    'Forums that **let all members post** have more success keeping their servers active and engaging members.',
  FORUM_CHANNEL_ONBOARDING_PERMISSION_MODEL_ERROR: 'Failed to save permission change.',
  FORUM_CHANNEL_TYPE: 'Forum',
  FORUM_MODERATED_TAG_CHECKBOX: 'Only allow moderators to apply tag',
  FORUM_POST_NON_MODERATED_TAG_REQUIRED: 'There are no tags available that can be set by non-moderators',
  FORUM_POST_TAG_UPDATE_EMOJI_FAILED: 'Please select a different emoji and try again',
  FORUM_TAG_CREATE: 'Create Tag',
  FORUM_TAG_CREATE_DESCRIPTION:
    'Create a tag to help people organize their posts into subcategories. Maximum 20 characters.',
  FORUM_TAG_CREATE_PLACEHOLDER: 'Relationships, Advice, Art, Gear, Health, Recipes',
  FORUM_TAG_EDIT: 'Edit Tag',
  FORUM_TAG_EDIT_ERROR: 'Failed to save tag edit',
  FORUM_TAG_EDIT_RESET_LABEL: "reset tag's emoji and name",
  FORUM_TAG_REMOVE: 'Remove Tag',
  FORUM_TAG_REMOVE_ERROR: 'Failed to remove tag',
  FORUM_UPSELL_DEMO_1_ALT_TEXT:
    'Mock-up of a Guitar Advice channel, with forum tags like Technique, Instrument Care, and Newbie.',
  FORUM_UPSELL_DEMO_1_MESSAGE_CONTENT_1:
    'I accidentally broke the thinnest “E” string on my acoustic guitar. How do I find the right replacement?',
  FORUM_UPSELL_DEMO_1_MESSAGE_CONTENT_2:
    'Quick answer: The brand of strings might be listed online if you search the specific guitar model!',
  FORUM_UPSELL_DEMO_1_MESSAGE_CONTENT_3:
    "don't think you can buy packs of just 1 string, but make sure to check if the rest of the strings still look good to you. if so, don't change it. the high E string is usually the first one to break!",
  FORUM_UPSELL_DEMO_1_POST_TITLE_1: 'Any acoustic guitar recommendations for a beginner?',
  FORUM_UPSELL_DEMO_1_POST_TITLE_2: 'My strings broke! How do I know which brand my guitar uses?',
  FORUM_UPSELL_DEMO_1_POST_TITLE_3: 'Advice for learning where different notes are on the fretboard?',
  FORUM_UPSELL_DEMO_1_POST_TITLE_4: 'Help with learning guitar solo, can’t get 12th fret of b to sound right',
  FORUM_UPSELL_DEMO_1_TAG_NAME_1: '🤔 Technique',
  FORUM_UPSELL_DEMO_1_TAG_NAME_2: '🎸 Instrument Care',
  FORUM_UPSELL_DEMO_1_TAG_NAME_3: '👋 Newbie',
  FORUM_UPSELL_DEMO_2_ALT_TEXT:
    'Mock-up of a Book Club channel, with forum tags like Book Club, Recommendations, and Writers.',
  FORUM_UPSELL_DEMO_2_MESSAGE_CONTENT_1:
    'I’ve been itching to read more books lately, but haven’t really found the motivation to start any books. I just miss the feeling of being completely absorbed in a book.',
  FORUM_UPSELL_DEMO_2_MESSAGE_CONTENT_2: 'Are there any particular genres you don’t like?',
  FORUM_UPSELL_DEMO_2_MESSAGE_CONTENT_3:
    'You can find some books in our pinned post. They are all books for the upcoming book club meetings (yes we have book club and it’s super interesting - join us!!)',
  FORUM_UPSELL_DEMO_2_POST_TITLE_1: 'Weekly Book Club Meetings: Next Book Poll',
  FORUM_UPSELL_DEMO_2_POST_TITLE_2: 'Looking for new Young Adult novel recs!',
  FORUM_UPSELL_DEMO_2_POST_TITLE_3: 'Any book recommendations? Literally any genre',
  FORUM_UPSELL_DEMO_2_POST_TITLE_4: 'Most underrated authors in the last decade?',
  FORUM_UPSELL_DEMO_2_TAG_NAME_1: '📚 Book Club',
  FORUM_UPSELL_DEMO_2_TAG_NAME_2: '🤔 Recommendations',
  FORUM_UPSELL_DEMO_2_TAG_NAME_3: '✏️ Writers',
  FORUM_UPSELL_DEMO_3_ALT_TEXT:
    'Mock-up of a Game Discussion channel, with forum tags like Events, Recommendations, and LFG.',
  FORUM_UPSELL_DEMO_3_MESSAGE_CONTENT_1:
    'Hello gamers! Do you like to click circles and smash keys like me? Do you have some cool scores to post? Post some scores here!!',
  FORUM_UPSELL_DEMO_3_MESSAGE_CONTENT_2: '👀 gonna lurk here and see how pro this group is before i share mine',
  FORUM_UPSELL_DEMO_3_MESSAGE_CONTENT_3: "wait where's your score??",
  FORUM_UPSELL_DEMO_3_POST_TITLE_1: 'Rhythm game score posting!',
  FORUM_UPSELL_DEMO_3_POST_TITLE_2: 'Game recs for couples? (something easy!)',
  FORUM_UPSELL_DEMO_3_POST_TITLE_3: 'Hosting a charity gaming tournament!',
  FORUM_UPSELL_DEMO_3_POST_TITLE_4: 'Hidden gems of VR games',
  FORUM_UPSELL_DEMO_3_TAG_NAME_1: '📆 Events',
  FORUM_UPSELL_DEMO_3_TAG_NAME_2: '🤔 Recommendations',
  FORUM_UPSELL_DEMO_3_TAG_NAME_3: '🎮 LFG',
  FORUM_UPSELL_DEMO_TAG_NAME_1: '🎸 Guitar Advice',
  FORUM_UPSELL_DEMO_TAG_NAME_2: '📚 Book Club',
  FORUM_UPSELL_DEMO_TAG_NAME_3: '🎮 Game Discussion',
  FORUM_UPSELL_MODAL_BODY:
    'An organized way for your members to start their own topics and have conversations that don’t get buried. Forums are great for discussion, advice, LFG, buy/sell listings, Q&A, feedback, and more. Check out our examples:',
  FORUM_UPSELL_MODAL_HEADER: 'Forum Channels: a space for organized discussion',
  GUILD_EVENT_CHANNEL_DELETE_GUILD_EVENTS:
    'There {count, plural, one {is **#** Event} other {are **#** Events}} associated with this channel. Deleting this channel will also delete the {count, plural, one {Event} other {Events}}.',
  GUILD_PROFILE_ANNOUNCEMENT_CHANNEL_DISCLAIMER:
    'By creating an announcement channel, your server profile will be visible to others outside your server members. You can control Profile privacy in Server Settings > Profile.',
  GUILD_ROLE_SUBSCRIPTIONS_DELETE_CHANNEL_BODY:
    'Are you sure you want to delete **{channelName}**? You have **{numGuildRoleSubscriptionMembers, plural, one {# subscriber} other {# subscribers}}** that will lose access to this channel. This cannot be undone.',
  GUILD_SETTINGS_DEPRIVATE_CHANNEL_COUNT: '{count, plural, one {# Private Channel} other {# Private Channels}}',
  GUILD_SETTINGS_DEPRIVATE_EXPLAINER_1:
    "Default Channels need $[View Channel permission for @everyone.](emphasisHook) Members can't be opted into channels they don't have access to.",
  GUILD_SETTINGS_DEPRIVATE_EXPLAINER_2:
    'Letting your members view top channels will $[help them understand your community.](emphasisHook)',
  GUILD_SETTINGS_DEPRIVATE_EXPLAINER_3:
    "Don't worry, new members still need to $[agree to the rules](emphasisHook) before chatting in your server.",
  GUILD_SETTINGS_DEPRIVATE_EXPLAINER_4:
    '$[@everyone](emphasisHook) role will be granted $[View Channel](brandHook) and $[Connect](brandHook) permissions.',
  GUILD_SETTINGS_DEPRIVATE_MODAL_HEADER: 'Allow @everyone',
  GUILD_SETTINGS_DEPRIVATE_SUBTITLE:
    'Select channels to allow everyone to either view this channel and/or connect to voice',
  GUILD_SETTINGS_DEPRIVATE_TITLE: 'Update Channel Permissions',
  GUILD_SETTINGS_ONBOARDING_ACTION_CHANNEL: 'Where should they do it?',
  GUILD_SETTINGS_ONBOARDING_ACTION_CHANNEL_EXPLAINER: 'Channels must be viewable by @everyone',
  GUILD_SETTINGS_ONBOARDING_ACTION_ICON: 'Upload a custom thumbnail',
  GUILD_SETTINGS_ONBOARDING_ACTION_ICON_EMOJI: 'Choose Emoji',
  GUILD_SETTINGS_ONBOARDING_ACTION_ICON_EXPLAINER: '72x72 minimum. 1:1 aspect ratio. PNG, JPG',
  GUILD_SETTINGS_ONBOARDING_ACTION_ICON_REMOVE: 'Remove Image',
  GUILD_SETTINGS_ONBOARDING_ACTION_ICON_UPLOAD: 'Upload Icon',
  GUILD_SETTINGS_ONBOARDING_ACTION_TALK: 'Member sends a message in the channel',
  GUILD_SETTINGS_ONBOARDING_ACTION_TALK_IN_FORUM: 'Member posts or responds in the forum',
  GUILD_SETTINGS_ONBOARDING_ACTION_TALK_IN_MEDIA_CHANNEL: 'Member posts or responds in the media channel',
  GUILD_SETTINGS_ONBOARDING_ACTION_TITLE: 'What should the new member do?',
  GUILD_SETTINGS_ONBOARDING_ACTION_TITLE_PLACEHOLDER: 'Ex: Post a photo of your pet',
  GUILD_SETTINGS_ONBOARDING_ACTION_TYPE: 'This task is complete when:',
  GUILD_SETTINGS_ONBOARDING_ACTION_VIEW: 'Member visits the channel',
  GUILD_SETTINGS_ONBOARDING_EDIT_TASK: 'Edit task',
  GUILD_SETTINGS_REVIEW_PERMISSIONS: 'Review Permissions',
  GUILD_SETTINGS_UPDATE_PERMISSIONS: 'Update Permissions',
  GUILD_SIDEBAR_PINNED_REORDER_CONFIRM: 'Unpin Channel',
  GUILD_SIDEBAR_PINNED_REORDER_DESCRIPTION:
    'Unpin this channel before reordering. Pinning is only for you, but channel order applies to everyone.',
  GUILD_SIDEBAR_PINNED_REORDER_DIALOG_TITLE: 'Trying to reorder a pinned channel?',
  GUILD_SIDEBAR_REORDER_CONFIRM: 'Take Me There',
  GUILD_SIDEBAR_REORDER_DESCRIPTION:
    'Turn on **Show All Channels** in your server menu. You can reorder channels when this view is enabled.',
  GUILD_SIDEBAR_REORDER_DIALOG_TITLE: 'Trying to reorder channels?',
  IN_CATEGORY: 'in {categoryName}',
  KEEP_PERMISSIONS: 'Keep Current Permissions',
  LINKED_LOBBY_LINKED_BY: 'Added by **{username}** on {linkedAtDate, date, medium}',
  LINKED_LOBBY_LINKED_ON: 'Added on {linkedAtDate, date, medium}',
  LINKED_LOBBY_LINKED_TO_APPLICATION: 'Linked to $[{applicationName}](applicationHook)',
  LINKED_LOBBY_LINKED_TO_CHAT_IN_APPLICATION:
    'Linked to $[{chatName}](chatHook) in $[{applicationName}](applicationHook)',
  LINKED_LOBBY_STOP_SYNCING_ALERT_BODY:
    'Are you sure you want to stop syncing messages with **{applicationName}**? You can set up a channel link again later.',
  LINKED_LOBBY_STOP_SYNCING_ALERT_TITLE: 'Remove Channel Link',
  LINKED_LOBBY_STOP_SYNCING_ALERT_TITLE_NO_PERMISSION: "You don't have permission to unlink this channel.",
  LINKED_LOBBY_STOP_SYNCING_ERROR:
    'Oops! Something went wrong while trying to unlink this channel. Please try again later.',
  LINKED_LOBBY_UNLINK_CHANNEL: 'Unlink Channel',
  LINKED_LOBBY_UNLINK_CHANNEL_BODY: 'Messages stop syncing right away, but the channel and its history stay.',
  MEDIA_CHANNEL_TYPE: 'Media',
  MESSAGE_ATTACHMENT_WITH_NAME: 'Message Attachment, {name}',
  MUTE_APP_NOTIFICATIONS: 'Mute Notifications',
  MUTE_APP_NOTIFICIATIONS_INFO: 'This will mute all message notifications from this App until you turn them back on.',
  NEWS_CHANNEL_TYPE: 'Announcement',
  NEW_MEMBER_ACTION_VALIDATION_ERROR_TITLE_REQUIRED: 'Actions must be at least {minLength} characters.',
  NEW_MEMBER_ACTION_VALIDATION_ERROR_TYPE_CHAT_INVALID_FOR_CHANNEL:
    'The selected channel does not have send message permissions for @everyone.',
  NEW_MEMBER_ACTION_VALIDATION_ERROR_TYPE_VIEW_INVALID_FOR_CHANNEL:
    'The selected channel does not have view channel permissions for @everyone.',
  NEW_MEMBER_TASK_EMOJI_SELECTED: 'Emoji Selected: {name}',
  NEW_MEMBER_TASK_IMAGE_SELECTED: 'Image Selected: {name}',
  NICKNAME: 'Nickname',
  PRIVATE_CATEGORY: 'Private Category',
  PRIVATE_CATEGORY_CREATION_PERMISSION_MISSING_HINT:
    '**View Channels** and **Connect** permissions required to create this private category.',
  PRIVATE_CHANNEL: 'Private Channel',
  PRIVATE_CHANNEL_ADD_MEMBERS_MODAL_NO_ROLES: "You haven't created any roles yet",
  PRIVATE_TEXT_CHANNEL_CREATION_PERMISSION_MISSING_HINT:
    '**View Channels** permission required to create this private channel.',
  PRIVATE_VOICE_CHANNEL_CREATION_PERMISSION_MISSING_HINT:
    '**View Channels** and **Connect** permissions required to create this private channel.',
  SELECT_ALL: 'Select All',
  SELECT_EMOJI: 'Select emoji',
  SEND_A_MESSAGE: 'Send a Message',
  STAGE_VOICE_CHANNEL_TYPE: 'Stage',
  SYNC_PERMISSIONS: 'Sync Permissions',
  SYNC_PERMISSIONS_EXPLANATION: 'Would you like to sync **{channelName}** permissions with **{categoryName}**?',
  TEXT_CHANNEL_TYPE: 'Text',
  TUTORIAL_CLOSE: 'Got it!',
  UNABLE_TO_JOIN_CHANNEL_FULL_MODAL_BODY: 'Sorry, this channel has the max number of people!',
  UNABLE_TO_JOIN_CHANNEL_FULL_MODAL_HEADER: 'Channel is full',
  UNMUTE_APP_NOTIFICATIONS: 'Unmute Notifications',
  UNMUTE_APP_NOTIFICIATIONS_INFO: 'This will unmute all message notifications from this App.',
  VOICE_CHANNEL_STATUS: 'Status',
  VOICE_CHANNEL_STATUS_MODAL_PREFILL_CHANNEL: 'Status for {channelName}',
  VOICE_CHANNEL_STATUS_MODAL_SET_STATUS: 'Set Status',
  VOICE_CHANNEL_STATUS_MODAL_SUBTITLE: "Let others know what you're up to in the voice channel!",
  VOICE_CHANNEL_STATUS_MODAL_TITLE: 'What are we chatting about?',
  VOICE_CHANNEL_TYPE: 'Voice',
  WELCOME_CHANNEL_DELETE_CONFIRM_BODY: 'Are you sure you want to remove **{channelName}** from recommended channels?',
  WELCOME_CHANNEL_DELETE_CONFIRM_BODY_GENERIC:
    'Are you sure you want to remove this channel from recommended channels?',
  WELCOME_CHANNEL_DELETE_CONFIRM_TITLE: 'Remove Recommended Channel',
});
