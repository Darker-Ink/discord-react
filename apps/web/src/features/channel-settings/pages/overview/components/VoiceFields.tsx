import { ChannelType, getBitrateLimit, MIN_BITRATE, VideoQuality } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { RadioGroup, Slider } from 'discord-mana';
import { useOverview } from '@/features/channel-settings/pages/overview/hooks/useOverview';
import { RegionField } from './RegionField';

const KILO = 1000;

/** More than this is too much for some connections. */
const SAFE_BITRATE = 64 * KILO;

const MAX_USERS = 99;
const MAX_STAGE_USERS = 10_000;

const formatBitrate = (bitrate: number) => `${Math.round(bitrate / KILO)}kbps`;

const formatUserLimit = (limit: number) => {
  const count = Math.round(limit);

  return count === 0 ? intl.string(t.NO_USER_LIMIT) : intl.formatToPlainString(t.NUM_USERS, { num: count });
};

/** What only channels to talk in have. */
export const VoiceFields = () => {
  const { channel, guild, values, errors, canManage, change } = useOverview();
  const isStage = channel.type === ChannelType.GuildStageVoice;
  const maxBitrate = getBitrateLimit(guild, channel);
  const maxUsers = isStage ? MAX_STAGE_USERS : MAX_USERS;

  return (
    <>
      <Slider
        label={intl.string(t.FORM_LABEL_BITRATE)}
        errorMessage={errors.bitrate}
        helperText={
          maxBitrate > SAFE_BITRATE ? intl.format(t.FORM_HELP_BITRATE, { bitrate: SAFE_BITRATE / KILO }) : undefined
        }
        value={Math.min(values.bitrate, maxBitrate)}
        onChange={(bitrate) => change({ bitrate: Math.round(bitrate / KILO) * KILO })}
        formatValue={formatBitrate}
        marks={[...new Set([MIN_BITRATE, SAFE_BITRATE, maxBitrate])]}
        minValue={MIN_BITRATE}
        maxValue={maxBitrate}
        step={KILO}
        disabled={!canManage}
      />

      <RadioGroup
        label={intl.string(t.FORM_LABEL_VIDEO_QUALITY)}
        helperText={intl.format(t.FORM_HELP_VIDEO_QUALITY_MODE, {})}
        options={[
          { value: VideoQuality.Auto as number, name: intl.string(t.VIDEO_QUALITY_MODE_AUTO) },
          { value: VideoQuality.Full as number, name: intl.string(t.VIDEO_QUALITY_MODE_FULL) },
        ]}
        value={values.videoQuality}
        onChange={(videoQuality) => change({ videoQuality })}
        disabled={!canManage}
      />

      <Slider
        label={intl.string(t.FORM_LABEL_USER_LIMIT)}
        errorMessage={errors.user_limit}
        helperText={intl.format(isStage ? t.FORM_HELP_USER_LIMIT_STAGE : t.FORM_HELP_USER_LIMIT, {})}
        value={Math.min(values.userLimit, maxUsers)}
        onChange={(userLimit) => change({ userLimit: Math.round(userLimit) })}
        formatValue={formatUserLimit}
        marks={[
          { value: 0, label: '∞' },
          { value: maxUsers, label: String(maxUsers) },
        ]}
        minValue={0}
        maxValue={maxUsers}
        disabled={!canManage}
      />

      {!isStage && <RegionField />}
    </>
  );
};
