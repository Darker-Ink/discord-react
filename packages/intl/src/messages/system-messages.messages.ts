import { defineMessages } from '@discord/intl';

export const meta = { translationsPath: './system-messages' };

export default defineMessages({
  CHECK_IT_OUT: 'Check it out',
  EDIT_GDM: 'Edit Group',
  GUILD_ACTIVITY_ALERTS_ENABLED_NOTIFICATION: 'Activity alerts are now enabled in {guildName}',
  GUILD_APP_INTERACTION_BLOCKED_NOTIFICATION: 'App interaction blocked in {guildName}',
  GUILD_AUTOMOD_USERNAME: 'AutoMod',
  GUILD_INCIDENT_ACTIONS_DISABLED_NOTIFICATION: '{username} disabled security actions for {guildName}',
  GUILD_INCIDENT_ACTIONS_ENABLED_NOTIFICATION: '{username} enabled security actions for {guildName} until {time}',
  GUILD_JOIN_REQUEST_APPROVED_SYSTEM_MESSAGE:
    "$[{username}'s](usernameHook) application to [{guildName}](guildNameClick) was approved! Welcome!",
  GUILD_JOIN_REQUEST_APPROVED_SYSTEM_MESSAGE_ANONYMOUS: 'This application was approved! Welcome!',
  GUILD_JOIN_REQUEST_REJECTED_SYSTEM_MESSAGE:
    "$[{username}'s](usernameHook) application to [{guildName}](guildNameClick) was rejected.",
  GUILD_JOIN_REQUEST_REJECTED_SYSTEM_MESSAGE_ANONYMOUS: 'This application was rejected.',
  GUILD_JOIN_REQUEST_WITHDRAWN_SYSTEM_MESSAGE:
    "$[{username}'s](usernameHook) application to [{guildName}](guildNameClick) has been withdrawn.",
  GUILD_JOIN_REQUEST_WITHDRAWN_SYSTEM_MESSAGE_ANONYMOUS: 'This application has been withdrawn.',
  GUILD_PRODUCT_PURCHASE_THANK_YOU_CARD_TEXT: 'Thank you,\n$[{username}](usernameHook)',
  GUILD_RAID_REPORT_SYSTEM_MESSAGE: '$[{username}](usernameHook) reported a raid in {guildName}.',
  GUILD_REPORT_FALSE_ALARM_SYSTEM_MESSAGE_SHORT: '$[{username}](usernameHook) resolved an Activity Alert.',
  GUILD_SERVER_LOCKDOWN_DISABLED_SYSTEM_MESSAGE: '$[{username}](usernameHook) disabled security actions.',
  GUILD_SERVER_LOCKDOWN_ENABLED_SYSTEM_MESSAGE_SHORT:
    '$[{username}](usernameHook) enabled security actions until {time}.',
  GUILD_SERVER_RAID_ALERT_NOTIFICATION: 'Unusual activity detected in {guildName}',
  GUILD_SPACE_MESSAGE_MUSIC_TOP_ARTIST: '{artistName} is the new top artist!',
  GUILD_SPACE_MESSAGE_MUSIC_TOP_ARTIST_GENERIC: 'There’s a new top artist in Popular Music.',
  GUILD_SPACE_MESSAGE_MUSIC_TOP_LISTENER: '$[{username}](usernameHook) is the new top listener!',
  GUILD_SPACE_MESSAGE_MUSIC_TOP_LISTENER_GENERIC: 'There’s a new top listener in Popular Music.',
  GUILD_SPACE_MESSAGE_MUSIC_TOP_SONG: '{trackTitle} is the new top song!',
  GUILD_SPACE_MESSAGE_MUSIC_TOP_SONG_GENERIC: 'There’s a new top song in Popular Music.',
  GUILD_SPACE_MESSAGE_WHITEBOARD_BUSY:
    '{displayCount, select, 1 {$[{username}](usernameHook)} other {$[{username}](usernameHook), $[{username2}](username2Hook),}} and {additionalCount, plural, one {# other person} other {# others}} are using the whiteboard.',
  GUILD_SPACE_MESSAGE_WHITEBOARD_BUSY_GENERIC: 'The whiteboard is active.',
  LEADERBOARD_SYSTEM_MESSAGE_CTA: 'See the leaderboard',
  LEADERBOARD_SYSTEM_MESSAGE_ENDED_GAME_DAYS:
    '$[{username}](usernameHook) won this week’s competition with {value, plural, one {# game day} other {# game days}} and {gameTime} of game time.',
  LEADERBOARD_SYSTEM_MESSAGE_ENDED_GAME_TIME:
    '$[{username}](usernameHook) won this week’s competition with {gameTime} of game time.',
  LEADERBOARD_SYSTEM_MESSAGE_ENDED_UNIQUE_GAMES:
    '$[{username}](usernameHook) won this week’s competition with {value, plural, one {# unique game} other {# unique games}} and {gameTime} of game time.',
  LEADERBOARD_SYSTEM_MESSAGE_NEW_LEADER_GAME_DAYS:
    '$[{username}](usernameHook) took 1st Place from $[{previousUsername}](previousUsernameHook) on the leaderboard with {value, plural, one {# game day} other {# game days}} and {gameTime} of game time.',
  LEADERBOARD_SYSTEM_MESSAGE_NEW_LEADER_GAME_TIME:
    '$[{username}](usernameHook) took 1st Place from $[{previousUsername}](previousUsernameHook) on the leaderboard with {gameTime} of game time.',
  LEADERBOARD_SYSTEM_MESSAGE_NEW_LEADER_UNIQUE_GAMES:
    '$[{username}](usernameHook) took 1st Place from $[{previousUsername}](previousUsernameHook) on the leaderboard with {value, plural, one {# unique game} other {# unique games}} and {gameTime} of game time.',
  LEADERBOARD_SYSTEM_MESSAGE_STARTED_GAME_DAYS:
    'A new leaderboard begins! Who will be this week’s winner with the most game days? So far $[{username}](usernameHook) is in the lead.',
  LEADERBOARD_SYSTEM_MESSAGE_STARTED_GAME_TIME:
    'A new leaderboard begins! Who will be this week’s winner with the most game time? So far $[{username}](usernameHook) is in the lead.',
  LEADERBOARD_SYSTEM_MESSAGE_STARTED_UNIQUE_GAMES:
    'A new leaderboard begins! Who will be this week’s winner with the most unique games played? So far $[{username}](usernameHook) is in the lead.',
  LEADERBOARD_WIDGET_DURATION: '{hours}h {minutes}m',
  LEADERBOARD_WIDGET_DURATION_MINUTES: '{minutes}m',
  LIVE: 'Live',
  POLL_RESULT_MESSAGE_HEADER: "$[{username}](usernameHook)'s poll [{title}]({titleOnClick}) has closed.",
  POLL_RESULT_NO_VOTERS: 'There was no winner',
  POLL_RESULT_TIED: 'The results were tied',
  POLL_RESULT_VIEW_POLL: 'View Poll',
  POLL_RESULT_WINNING: 'Winning answer',
  PREMIUM_GUILD_TIER_1: 'Level 1',
  PREMIUM_GUILD_TIER_2: 'Level 2',
  PREMIUM_GUILD_TIER_3: 'Level 3',
  PRIVATE_CHANNEL_INTEGRATION_ADDED:
    '$[{username}](usernameHook) added the $[{otherUsername}](otherUsernameHook) app. See our [help center]({helpCenterLink}) for more info.',
  PRIVATE_CHANNEL_INTEGRATION_ADDED_DELETED_APPLICATION:
    '$[{username}](usernameHook) added a deleted application. See our [help center]({helpCenterLink}) for more info.',
  PRIVATE_CHANNEL_INTEGRATION_REMOVED:
    '$[{username}](usernameHook) removed the $[{otherUsername}](otherUsernameHook) app. See our [help center]({helpCenterLink}) for more info.',
  PRIVATE_CHANNEL_INTEGRATION_REMOVED_DELETED_APPLICATION:
    '$[{username}](usernameHook) removed a deleted application. See our [help center]({helpCenterLink}) for more info.',
  REPORT_TO_MOD_ACTION_SYSTEM_MESSAGE_BAN_USER: '$[{actorName}](actorHook) banned $[{targetName}](targetHook)',
  REPORT_TO_MOD_ACTION_SYSTEM_MESSAGE_CLOSED_REPORT: '$[{actorName}](actorHook) resolved this flag',
  REPORT_TO_MOD_ACTION_SYSTEM_MESSAGE_DELETED_MESSAGE: '$[{actorName}](actorHook) deleted the message',
  REPORT_TO_MOD_ACTION_SYSTEM_MESSAGE_KICK_USER: '$[{actorName}](actorHook) kicked $[{targetName}](targetHook)',
  REPORT_TO_MOD_ACTION_SYSTEM_MESSAGE_TIMEOUT_USER: '$[{actorName}](actorHook) timed out $[{targetName}](targetHook)',
  ROLE_SUBSCRIPTION_JOIN_CTA_LABEL1: 'Welcome them aboard!',
  ROLE_SUBSCRIPTION_JOIN_CTA_LABEL2: 'Wave to say hi!',
  ROLE_SUBSCRIPTION_RENEW_CTA_LABEL1: 'Say congrats!',
  ROLE_SUBSCRIPTION_RENEW_CTA_LABEL2: 'Give them a high five!',
  ROLE_SUBSCRIPTION_WELCOME_CARD_ARIA_LABEL:
    'A special access badge containing {username}\'s avatar. Next to it reads, "Welcome, {username}!"',
  ROLE_SUBSCRIPTION_WELCOME_CARD_TEXT: 'Welcome,\n$[{username}](usernameHook)',
  SYSTEM_MESSAGE_APPLICATION_SUBSCRIPTION_PURCHASE:
    '$[{username}](usernameHook) upgraded {applicationName} to premium for this server! 🎉',
  SYSTEM_MESSAGE_APPLICATION_SUBSCRIPTION_PURCHASE_FROM_DELETED_APPLICATION:
    '$[{username}](usernameHook) upgraded a deleted application to premium for this server! 🎉',
  SYSTEM_MESSAGE_CALL_MISSED_HOOK: 'You missed a call from $[{username}](usernameHook).',
  SYSTEM_MESSAGE_CALL_MISSED_WITH_DURATION_HOOK:
    'You missed a call from $[{username}](usernameHook) that lasted {callDuration}.',
  SYSTEM_MESSAGE_CALL_STARTED_HOOK: '$[{username}](usernameHook) started a call.',
  SYSTEM_MESSAGE_CALL_STARTED_WITH_DURATION_HOOK:
    '$[{username}](usernameHook) started a call that lasted {callDuration}.',
  SYSTEM_MESSAGE_CHANNEL_FOLLOW_ADD_HOOK:
    '$[{username}](usernameHook) has added **$[{webhookName}](webhookNameHook)** to this channel. Its most important updates will show up here.',
  SYSTEM_MESSAGE_CHANNEL_ICON_CHANGE_HOOK: '$[{username}](usernameHook) changed the group icon.',
  SYSTEM_MESSAGE_CHANNEL_ICON_CHANGE_HOOK_EDITABLE:
    '$[{username}](usernameHook) changed the group icon. [{editGroupButton}](onEditGroup)',
  SYSTEM_MESSAGE_CHANNEL_LINKED_TO_LOBBY_NEW:
    '$[{username}](usernameHook) has linked this channel to $[{applicationName}](applicationNameHook). Messages are now syncing. [Learn More]({helpdeskArticle})',
  SYSTEM_MESSAGE_CHANNEL_NAME_CHANGE2: '$[{username}](usernameHook) changed the channel name: **{channelName}**',
  SYSTEM_MESSAGE_CHANNEL_NAME_CHANGE_HOOK_EDITABLE:
    '$[{username}](usernameHook) changed the group name: **{channelName}**. [{editGroupButton}](onEditGroup)',
  SYSTEM_MESSAGE_CHANNEL_NAME_REMOVED_HOOK_EDITABLE:
    '$[{username}](usernameHook) removed the custom group name. [{editGroupButton}](onEditGroup)',
  SYSTEM_MESSAGE_FORUM_POST_TITLE_CHANGE2: '$[{username}](usernameHook) changed the post title: **{channelName}**',
  SYSTEM_MESSAGE_FRIEND_REQUEST_ACCEPTED_ACCEPTER_HOOK: "You accepted $[{username}](usernameHook)'s friend request.",
  SYSTEM_MESSAGE_FRIEND_REQUEST_ACCEPTED_ACCEPTER_HOOK_WITH_NOTE:
    "You accepted $[{username}](usernameHook)'s friend request. They said: **{note}**",
  SYSTEM_MESSAGE_FRIEND_REQUEST_ACCEPTED_REQUESTER_HOOK: '$[{username}](usernameHook) accepted your friend request.',
  SYSTEM_MESSAGE_FRIEND_REQUEST_ACCEPTED_REQUESTER_HOOK_WITH_NOTE:
    '$[{username}](usernameHook) accepted your friend request. You said: **{note}**',
  SYSTEM_MESSAGE_GUILD_APP_ADDED_BY_USER_HOOK:
    '$[{username}](usernameHook) has added $[{appName}](appNameHook) to the server.',
  SYSTEM_MESSAGE_GUILD_APP_ADDED_HOOK: '$[{appName}](appNameHook) was added to the server.',
  SYSTEM_MESSAGE_GUILD_DISCOVERY_DISQUALIFIED:
    '[{guildName}](onClickGuild) has been removed from Server Discovery because it no longer passes all the requirements. Check [Server Settings](onClick) for more details.',
  SYSTEM_MESSAGE_GUILD_DISCOVERY_GRACE_PERIOD_FINAL_WARNING:
    '[{guildName}](onClickGuild) has failed Discovery activity requirements for 3 weeks in a row. If it fails for 1 more week, it will be removed from Discovery.',
  SYSTEM_MESSAGE_GUILD_DISCOVERY_GRACE_PERIOD_INITIAL_WARNING:
    '[{guildName}](onClickGuild) has failed Discovery activity requirements for 1 week. If it fails for 4 weeks in a row, it will be automatically removed from Discovery.',
  SYSTEM_MESSAGE_GUILD_DISCOVERY_REQUALIFIED:
    'This server is eligible for Server Discovery again and has been automatically relisted!',
  SYSTEM_MESSAGE_GUILD_MEMBER_JOIN_001_HOOK: '$[{username}](usernameHook) joined the party.',
  SYSTEM_MESSAGE_GUILD_MEMBER_JOIN_002_HOOK: '$[{username}](usernameHook) is here.',
  SYSTEM_MESSAGE_GUILD_MEMBER_JOIN_003_HOOK: 'Welcome, $[{username}](usernameHook). We hope you brought pizza.',
  SYSTEM_MESSAGE_GUILD_MEMBER_JOIN_004_HOOK: 'A wild $[{username}](usernameHook) appeared.',
  SYSTEM_MESSAGE_GUILD_MEMBER_JOIN_005_HOOK: '$[{username}](usernameHook) just landed.',
  SYSTEM_MESSAGE_GUILD_MEMBER_JOIN_006_HOOK: '$[{username}](usernameHook) just slid into the server.',
  SYSTEM_MESSAGE_GUILD_MEMBER_JOIN_007_HOOK: '$[{username}](usernameHook) just showed up!',
  SYSTEM_MESSAGE_GUILD_MEMBER_JOIN_008_HOOK: 'Welcome $[{username}](usernameHook). Say hi!',
  SYSTEM_MESSAGE_GUILD_MEMBER_JOIN_009_HOOK: '$[{username}](usernameHook) hopped into the server.',
  SYSTEM_MESSAGE_GUILD_MEMBER_JOIN_010_HOOK: 'Everyone welcome $[{username}](usernameHook)!',
  SYSTEM_MESSAGE_GUILD_MEMBER_JOIN_011_HOOK: "Glad you're here, $[{username}](usernameHook).",
  SYSTEM_MESSAGE_GUILD_MEMBER_JOIN_012_HOOK: 'Good to see you, $[{username}](usernameHook).',
  SYSTEM_MESSAGE_GUILD_MEMBER_JOIN_013_HOOK: 'Yay you made it, $[{username}](usernameHook)!',
  SYSTEM_MESSAGE_GUILD_MEMBER_SUBSCRIBED_ACHIEVED_TIER_HOOK:
    '$[{username}](usernameHook) just boosted the server! {guildName} has achieved **{newTierName}!**',
  SYSTEM_MESSAGE_GUILD_MEMBER_SUBSCRIBED_HOOK: '$[{username}](usernameHook) just boosted the server!',
  SYSTEM_MESSAGE_GUILD_MEMBER_SUBSCRIBED_MANY_ACHIEVED_TIER_HOOK:
    '$[{username}](usernameHook) just boosted the server **{numSubscriptions}** times! {guildName} has achieved **{newTierName}!**',
  SYSTEM_MESSAGE_GUILD_MEMBER_SUBSCRIBED_MANY_HOOK:
    '$[{username}](usernameHook) just boosted the server **{numSubscriptions}** times!',
  SYSTEM_MESSAGE_GUILD_PRODUCT_PURCHASE:
    '$[{username}](usernameHook) has purchased [{productName}](handleProductListingClick)!',
  SYSTEM_MESSAGE_GUILD_STREAM_ACTIVE:
    '$[{username}](usernameHook) is live! Now streaming {activityName}. [Join Stream](onJoinStream)',
  SYSTEM_MESSAGE_GUILD_STREAM_ENDED: '$[{username}](usernameHook) was live for {duration} in {channelName}',
  SYSTEM_MESSAGE_INVITE_NOTIFICATION:
    'Wondering who to invite? Start by inviting anyone who can help you build the server!',
  SYSTEM_MESSAGE_JOIN_CALL: 'Join the call',
  SYSTEM_MESSAGE_PINNED_MESSAGE:
    '$[{username}](usernameHook) pinned a message to this channel. See all [pinned messages](pinsActionOnClick).',
  SYSTEM_MESSAGE_PINNED_MESSAGE_NO_CTA_FORMATTED_HOOK: '$[{username}](usernameHook) pinned a message to this channel.',
  SYSTEM_MESSAGE_PINNED_MESSAGE_WITH_MESSAGE:
    '$[{username}](usernameHook) pinned [a message](messageOnClick) to this channel. See all [pinned messages](pinsActionOnClick).',
  SYSTEM_MESSAGE_RECIPIENT_ADD_HOOK:
    '$[{username}](usernameHook) added $[{otherUsername}](otherUsernameHook) to the group.',
  SYSTEM_MESSAGE_RECIPIENT_REMOVE_HOOK:
    '$[{username}](usernameHook) removed $[{otherUsername}](otherUsernameHook) from the group.',
  SYSTEM_MESSAGE_RECIPIENT_REMOVE_SELF_HOOK: '$[{username}](usernameHook) left the group.',
  SYSTEM_MESSAGE_ROLE_SUBSCRIPTION_JOIN:
    '$[{username}](usernameHook) joined **{tierName}** as a subscriber of [{guildName}](handleGuildNameClick)!',
  SYSTEM_MESSAGE_ROLE_SUBSCRIPTION_JOIN_WITH_DURATION:
    '$[{username}](usernameHook) joined **{tierName}** and has been a subscriber of [{guildName}](handleGuildNameClick) for {months, plural, one {# month} other {# months}}!',
  SYSTEM_MESSAGE_ROLE_SUBSCRIPTION_RENEW:
    '$[{username}](usernameHook) renewed **{tierName}** in their [{guildName}](handleGuildNameClick) membership!',
  SYSTEM_MESSAGE_ROLE_SUBSCRIPTION_RENEW_WITH_DURATION:
    '$[{username}](usernameHook) renewed **{tierName}** and has been a subscriber of [{guildName}](handleGuildNameClick) for {months, plural, one {# month} other {# months}}!',
  SYSTEM_MESSAGE_STAGE_END_HOOK: '$[{username}](usernameHook) ended **{topic}**',
  SYSTEM_MESSAGE_STAGE_RAISE_HAND_HOOK: '$[{username}](usernameHook) requested to speak.',
  SYSTEM_MESSAGE_STAGE_SPEAKER_HOOK: '$[{username}](usernameHook) is now a speaker.',
  SYSTEM_MESSAGE_STAGE_START_HOOK: '$[{username}](usernameHook) started **{topic}**',
  SYSTEM_MESSAGE_STAGE_TOPIC_HOOK: '$[{username}](usernameHook) changed the Stage topic: **{topic}**',
  SYSTEM_MESSAGE_THREAD_CREATED:
    '$[{actorName}](actorHook) started a thread: **[{threadName}](threadOnClick)**. See all [threads](viewThreadsOnClick).',
  SYSTEM_MESSAGE_THREAD_MEMBER_ADD: '$[{actorName}](actorHook) added $[{targetName}](targetHook) to the thread.',
  SYSTEM_MESSAGE_THREAD_MEMBER_REMOVE: '$[{actorName}](actorHook) removed $[{targetName}](targetHook) from the thread.',
  SYSTEM_MESSAGE_THREAD_NAME_CHANGE2: '$[{username}](usernameHook) changed the thread name: **{channelName}**',
  THREAD_STARTER_MESSAGE_NOT_LOADED: "Sorry, we couldn't load the first message in this thread",
  UNKNOWN_USER_MENTION_PLACEHOLDER: 'unknown-user',
  VOICE_SESSION_ENDED_SYSTEM_MESSAGE:
    '{userCount, select, 1 {$[{username}](usernameHook)} 2 {$[{username}](usernameHook) and $[{username2}](username2Hook)} 3 {$[{username}](usernameHook), $[{username2}](username2Hook), and $[{username3}](username3Hook)} other {$[{username}](usernameHook), $[{username2}](username2Hook), and $[{otherCount} others](othersHook)}} {userCount, plural, one {was} other {were}} hanging out for {duration}.',
  VOICE_SESSION_STARTED_SYSTEM_MESSAGE: '$[{username}](usernameHook) started $[a voice hangout](channelHook).',
  WELCOME_CTA_LABEL: 'Wave to say hi!',
});
