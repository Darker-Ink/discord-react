import type { SoundMeter, SoundPlayer, VoiceBrowser } from '@core/voice/browser';

/** In decibels. A microphone that's off is quieter, one in a quiet room isn't. */
const SPEAKING_LEVEL = -80;

const METER_INTERVAL = 50;

/** So the short breaks within a sentence don't count. */
const SILENT_CHECKS = 3;

export interface OutputSettings {
  /** From 0 to 1. */
  volume: number;

  isMuted: boolean;
}

interface OutputsOptions {
  browser: VoiceBrowser;
  getSettings: (userId: string) => OutputSettings;
  getDevice: () => string | null;
  onSpeaking: (userId: string, isSpeaking: boolean) => void;
  onBlocked: () => void;
}

interface Output {
  player: SoundPlayer;
  meter: SoundMeter;
  silentChecks: number;
}

/** Plays everyone's voice, each at their own volume, and finds out who speaks. */
export const createOutputs = ({ browser, getSettings, getDevice, onSpeaking, onBlocked }: OutputsOptions) => {
  const outputs = new Map<string, Output>();
  let timer: ReturnType<typeof setInterval> | undefined;

  const apply = (userId: string, { player }: Output) => {
    const { volume, isMuted } = getSettings(userId);

    player.setVolume(volume);
    player.setMuted(isMuted);
    player.setDevice(getDevice());
  };

  const checkSpeaking = () => {
    for (const [userId, output] of outputs) {
      const wasSpeaking = output.silentChecks < SILENT_CHECKS;

      output.silentChecks = output.meter.getLevel() > SPEAKING_LEVEL ? 0 : output.silentChecks + 1;

      const isSpeaking = output.silentChecks < SILENT_CHECKS;

      if (isSpeaking !== wasSpeaking) {
        onSpeaking(userId, isSpeaking);
      }
    }
  };

  const remove = (userId: string) => {
    const output = outputs.get(userId);

    if (!output) {
      return;
    }

    outputs.delete(userId);
    output.player.destroy();
    output.meter.destroy();

    if (output.silentChecks < SILENT_CHECKS) {
      onSpeaking(userId, false);
    }

    if (outputs.size === 0) {
      clearInterval(timer);
      timer = undefined;
    }
  };

  return {
    /** Takes the place of the sound that they had before. */
    add: (userId: string, track: MediaStreamTrack) => {
      remove(userId);

      const output: Output = {
        player: browser.createPlayer(track, onBlocked),
        meter: browser.createMeter(track),
        silentChecks: SILENT_CHECKS,
      };

      outputs.set(userId, output);
      apply(userId, output);
      timer ??= setInterval(checkSpeaking, METER_INTERVAL);
    },

    remove,
    update: () => outputs.forEach((output, userId) => apply(userId, output)),

    /** The browser allows sound now. */
    play: () => outputs.forEach(({ player }) => player.play()),

    destroy: () => [...outputs.keys()].forEach(remove),
  };
};
