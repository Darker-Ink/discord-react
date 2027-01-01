import type { VoiceCodec } from '@core/voice/gateway/payloads';

export type MediaKind = 'audio' | 'video';

/** One `m=` section: a place for one sound or video in each direction. */
export interface OfferSection {
  kind: MediaKind;
  mid: string;
  direction: RTCRtpTransceiverDirection;

  /** It isn't used anymore. */
  isStopped: boolean;

  /** The ones that this side sends with, when it does. The second is for what's sent again. */
  ssrcs: number[];
}

export interface HeaderExtension {
  id: number;
  uri: string;
}

export interface Offer {
  sections: OfferSection[];
  codecs: VoiceCodec[];
  extensions: HeaderExtension[];
}

/** What Discord's voice servers take, the preferred first. */
const CODECS: Record<MediaKind, string[]> = { audio: ['opus'], video: ['H264', 'VP8'] };

const PRIORITY_STEP = 1000;

export const readLines = (sdp: string) => sdp.split(/\r?\n/).filter((line) => line !== '');

const findPayloadType = (lines: string[], codec: string) => {
  const line = lines.find((text) => new RegExp(`^a=rtpmap:\\d+ ${codec}/`, 'i').test(text));

  return line === undefined ? null : Number.parseInt(line.slice('a=rtpmap:'.length), 10);
};

/** Packets that are sent again have a payload type of their own, which says what they belong to. */
const findRepeatType = (lines: string[], payloadType: number) => {
  const line = lines.find((text) => new RegExp(`^a=fmtp:\\d+ apt=${payloadType}(;|$)`).test(text));

  return line === undefined ? null : Number.parseInt(line.slice('a=fmtp:'.length), 10);
};

const readCodecs = (lines: string[], kind: MediaKind) => {
  return CODECS[kind].flatMap((name, index): VoiceCodec[] => {
    const payloadType = findPayloadType(lines, name);

    if (payloadType === null) {
      return [];
    }

    return [
      {
        name,
        type: kind,
        priority: (index + 1) * PRIORITY_STEP,
        payload_type: payloadType,
        rtx_payload_type: kind === 'video' ? findRepeatType(lines, payloadType) : null,
      },
    ];
  });
};

const readSection = (lines: string[]): OfferSection => {
  const ssrcs = lines.flatMap((line) => /^a=ssrc:(\d+) cname:/.exec(line)?.[1] ?? []).map(Number);

  return {
    kind: lines[0].startsWith('m=audio') ? 'audio' : 'video',
    mid: lines.find((line) => line.startsWith('a=mid:'))?.slice('a=mid:'.length) ?? '',
    direction: (lines.find((line) => /^a=(sendrecv|sendonly|recvonly|inactive)$/.test(line))?.slice(2) ??
      'sendrecv') as RTCRtpTransceiverDirection,
    isStopped: /^m=\w+ 0 /.test(lines[0]) && !lines.includes('a=bundle-only'),
    ssrcs: [...new Set(ssrcs)],
  };
};

const readExtensions = (lines: string[]) => {
  const extensions = lines.flatMap((line): HeaderExtension[] => {
    const match = /^a=extmap:(\d+)\S* (\S+)/.exec(line);

    return match ? [{ id: Number(match[1]), uri: match[2] }] : [];
  });

  return [...new Map(extensions.map((extension) => [extension.uri, extension])).values()];
};

/** What the browser says that it can send and receive. */
export const readOffer = (sdp: string): Offer => {
  const lines = readLines(sdp);
  const starts = lines.flatMap((line, index) => (line.startsWith('m=') ? [index] : []));
  const groups = starts.map((start, index) => lines.slice(start, starts[index + 1]));

  return {
    sections: groups.map(readSection),

    codecs: (['audio', 'video'] as const).flatMap((kind) => {
      return readCodecs(groups.find(([first]) => first.startsWith(`m=${kind}`)) ?? [], kind);
    }),

    extensions: readExtensions(lines),
  };
};

/** The parts of an offer that a voice server looks at. It doesn't take a whole one. */
export const shortenOffer = (sdp: string, codecs: VoiceCodec[]) => {
  const repeatType = codecs.find(({ name }) => name === 'VP8')?.rtx_payload_type ?? 0;
  const wanted = new RegExp(`^a=ice|a=extmap|a=fingerprint|opus|VP8|${repeatType} rtx`, 'i');

  return [...new Set(readLines(sdp).filter((line) => wanted.test(line)))].join('\n');
};
