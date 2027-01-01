import { ExpressionLimits } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { UserError } from '@/features/modals';

export const SOUND_EXTENSIONS = ['mp3', 'wav', 'ogg', 'opus', 'mp4'];

/** In seconds. */
export const MAX_SOUND_LENGTH = 5;

/** What Discord takes as is. */
const UPLOAD_TYPES = ['audio/mpeg', 'audio/mp3', 'audio/ogg'];

/** Five seconds in one channel at this rate stay under the size limit. */
const SAMPLE_RATE = 44_100;

const WAV_HEADER_SIZE = 44;

/** A part of a sound, in seconds. */
export interface SoundSelection {
  start: number;
  end: number;
}

export const decodeAudio = async (file: Blob) => {
  try {
    return await new OfflineAudioContext(1, 1, SAMPLE_RATE).decodeAudioData(await file.arrayBuffer());
  } catch {
    throw new UserError(intl.string(t.SOUNDBOARD_ERROR_UNPLAYABLE_FILE));
  }
};

/** How loud every bar of a waveform is on average. */
const getLoudness = (audio: AudioBuffer, bars: number, { start, end }: SoundSelection) => {
  const samples = audio.getChannelData(0).subarray(start * audio.sampleRate, end * audio.sampleRate);
  const samplesPerBar = Math.floor(samples.length / bars);

  return Array.from({ length: bars }, (_, bar) => {
    const part = samples.subarray(bar * samplesPerBar, (bar + 1) * samplesPerBar);

    return part.reduce((sum, sample) => sum + Math.abs(sample), 0) / samplesPerBar;
  });
};

/** The height of every bar of a waveform, compared to the highest. */
export const getWaveform = (audio: AudioBuffer, bars: number, part: SoundSelection) => {
  const loudness = getLoudness(audio, bars, part);
  const loudest = Math.max(...loudness) || 1;

  return loudness.map((bar) => bar / loudest);
};

const LOUDNESS_LIMIT = 0.3;

const LOUDNESS_BARS = 150;

/** Loud sounds can't be set to their full volume. */
export const getMaxVolume = (audio: AudioBuffer) => {
  const loudness = getLoudness(audio, LOUDNESS_BARS, { start: 0, end: audio.duration });
  const nearLoudest = loudness.sort((first, second) => first - second)[Math.floor(0.95 * loudness.length)];

  return nearLoudest ? Math.min(LOUDNESS_LIMIT / nearLoudest, 1) : 1;
};

const mixChannels = (audio: AudioBuffer, first: number, last: number) => {
  const channels = Array.from({ length: audio.numberOfChannels }, (_, index) => audio.getChannelData(index));

  return Float32Array.from({ length: last - first }, (_, index) => {
    return channels.reduce((sum, channel) => sum + channel[first + index], 0) / channels.length;
  });
};

const writeText = (view: DataView, offset: number, text: string) => {
  [...text].forEach((letter, index) => view.setUint8(offset + index, letter.charCodeAt(0)));
};

/** A WAV file with one channel of 16-bit samples. */
const encodeWav = (samples: Float32Array, sampleRate: number) => {
  const dataSize = samples.length * 2;
  const view = new DataView(new ArrayBuffer(WAV_HEADER_SIZE + dataSize));

  writeText(view, 0, 'RIFF');
  view.setUint32(4, WAV_HEADER_SIZE - 8 + dataSize, true);
  writeText(view, 8, 'WAVEfmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeText(view, 36, 'data');
  view.setUint32(40, dataSize, true);

  samples.forEach((sample, index) => {
    view.setInt16(WAV_HEADER_SIZE + index * 2, Math.max(-1, Math.min(sample, 1)) * 0x7fff, true);
  });

  return new Blob([view], { type: 'audio/wav' });
};

/** The selected part. A file that's fine as it is stays the same. */
export const cutSound = (file: File, audio: AudioBuffer, { start, end }: SoundSelection): Blob => {
  const isWhole = start <= 0 && end >= audio.duration;

  if (isWhole && file.size <= ExpressionLimits.SoundFile && UPLOAD_TYPES.includes(file.type)) {
    return file;
  }

  const toSample = (seconds: number) => Math.min(Math.round(seconds * audio.sampleRate), audio.length);

  return encodeWav(mixChannels(audio, toSample(start), toSample(end)), audio.sampleRate);
};
