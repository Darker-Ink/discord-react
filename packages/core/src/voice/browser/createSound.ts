import type { SoundGain, SoundMeter, SoundPlayer } from './types';

/** Of the frequencies that a meter looks at. Small is quick enough to follow someone who speaks. */
const METER_SIZE = 512;

/** The lowest frequencies are mostly noise, like the hum of a fan. */
const FIRST_FREQUENCY = 4;

const METER_SMOOTHING = 0.1;

/** Chrome only. TypeScript has it, but Safari doesn't. */
export const canChooseOutput = () =>
  typeof HTMLMediaElement !== 'undefined' && 'setSinkId' in HTMLMediaElement.prototype;

/** Sound in and out. One context is enough for all of it, and browsers don't allow many. */
export const createSound = () => {
  let context: AudioContext | null = null;

  const getContext = () => (context ??= new AudioContext());

  return {
    createMeter: (track: MediaStreamTrack): SoundMeter => {
      const source = getContext().createMediaStreamSource(new MediaStream([track]));
      const analyser = getContext().createAnalyser();
      const frequencies = new Float32Array(METER_SIZE / 2);
      const samples = new Float32Array(METER_SIZE);

      analyser.fftSize = METER_SIZE;
      analyser.smoothingTimeConstant = METER_SMOOTHING;
      source.connect(analyser);

      return {
        getPeak: () => {
          analyser.getFloatFrequencyData(frequencies);

          return frequencies.subarray(FIRST_FREQUENCY).reduce((peak, value) => Math.max(peak, value), -Infinity);
        },

        getLevel: () => {
          analyser.getFloatTimeDomainData(samples);

          return 10 * Math.log10(samples.reduce((sum, sample) => sum + sample * sample, 0) / samples.length);
        },

        destroy: () => source.disconnect(),
      };
    },

    createGain: (track: MediaStreamTrack): SoundGain => {
      const source = getContext().createMediaStreamSource(new MediaStream([track]));
      const gain = getContext().createGain();
      const output = getContext().createMediaStreamDestination();

      source.connect(gain).connect(output);

      return {
        track: output.stream.getAudioTracks()[0],

        setVolume: (volume) => {
          gain.gain.value = volume;
        },

        destroy: () => {
          source.disconnect();
          gain.disconnect();
        },
      };
    },

    createPlayer: (track: MediaStreamTrack, onBlocked: () => void): SoundPlayer => {
      const audio = new Audio();

      const play = () => {
        audio.play().catch(({ name }: Error) => {
          // Anything else is from a player that was stopped or replaced.
          if (name === 'NotAllowedError') {
            onBlocked();
          }
        });
      };

      audio.srcObject = new MediaStream([track]);
      play();

      return {
        play,

        setVolume: (volume) => {
          audio.volume = volume;
        },

        setMuted: (isMuted) => {
          audio.muted = isMuted;
        },

        setDevice: (deviceId) => {
          if (canChooseOutput() && audio.sinkId !== (deviceId ?? '')) {
            // It may be unplugged by now. Then the sound stays where it is.
            audio.setSinkId(deviceId ?? '').catch(() => undefined);
          }
        },

        destroy: () => {
          audio.pause();
          audio.srcObject = null;
        },
      };
    },

    allowSound: async () => {
      await context?.resume();
    },
  };
};
