import { createAnswer, isServerSdp, type RemoteStream } from '@core/voice/sdp/createAnswer';
import { readOffer, shortenOffer, type MediaKind, type Offer } from '@core/voice/sdp/readOffer';
import type { MediaOffer } from './types';

/** Places that are kept free for people who join, because more of them take another round. */
const SPARE = 10;

interface RemoteUser {
  audio: number;
  video: number;
}

interface NegotiatorOptions {
  peer: RTCPeerConnection;
  isFirefox: boolean;

  /** In bits per second. */
  audioBitrate: number;

  onTransceiver: (transceiver: RTCRtpTransceiver) => void;
  onOffer: (offer: MediaOffer) => void;

  /** What the user sends, 0 for nothing. */
  onLocalSsrcs: (ssrcs: { audio: number; video: number; repeat: number }) => void;

  onTrack: (userId: string, track: MediaStreamTrack) => void;
  onTrackEnd: (userId: string, kind: MediaKind) => void;
}

const KINDS = ['audio', 'video'] as const;

/**
 * Agrees with the browser on what's sent and received. The voice server sees only the first offer. What changes later is
 * answered here, from what the server said about everyone's streams.
 */
export const createNegotiator = ({
  peer,
  isFirefox,
  audioBitrate,
  onTransceiver,
  onOffer,
  onLocalSsrcs,
  onTrack,
  onTrackEnd,
}: NegotiatorOptions) => {
  const users = new Map<string, RemoteUser>();

  /** What's received in each section. */
  const streams = new Map<string, RemoteStream & { kind: MediaKind }>();

  let offer: Offer | null = null;
  let serverSdp: string | null = null;
  let codecs: Record<MediaKind, string> | null = null;

  let isBusy = false;
  let isNeeded = false;
  let isClosed = false;

  const add = (kind: MediaKind, init: RTCRtpTransceiverInit = {}) => {
    const transceiver = peer.addTransceiver(kind, { direction: 'recvonly', ...init });

    onTransceiver(transceiver);

    return transceiver;
  };

  /** The user's own ones. Nobody else is received in them. */
  const own: Record<MediaKind, RTCRtpTransceiver> = {
    audio: add('audio', { sendEncodings: [{ maxBitrate: audioBitrate }] }),
    video: add('video'),
  };

  const addSpare = () => {
    for (const kind of KINDS) {
      const wanted = [...users.values()].filter((user) => user[kind] > 0).length;

      const existing = peer.getTransceivers().filter(({ receiver, direction }) => {
        return receiver.track.kind === kind && direction !== 'stopped';
      });

      // One is the user's own.
      for (let count = existing.length - 1; count < wanted + SPARE; count += 1) {
        add(kind);
      }
    }
  };

  const isWanted = ({ userId, kind, ssrc }: RemoteStream & { kind: MediaKind }) => users.get(userId)?.[kind] === ssrc;

  /**
   * Ends the sections of people who left. Someone else can't have them, because Chromium doesn't let Web Audio hear a
   * track for a second time. The browser makes a new one in the same place later.
   */
  const release = () => {
    for (const [mid, stream] of streams) {
      if (!isWanted(stream)) {
        streams.delete(mid);

        peer
          .getTransceivers()
          .find((transceiver) => transceiver.mid === mid)
          ?.stop();

        onTrackEnd(stream.userId, stream.kind);
      }
    }
  };

  const assignStreams = ({ sections }: Offer) => {
    const free = sections.filter(({ mid, isStopped }) => {
      return !isStopped && !streams.has(mid) && mid !== own.audio.mid && mid !== own.video.mid;
    });

    const assigned = new Set([...streams.values()].map(({ ssrc }) => ssrc));

    for (const [userId, user] of users) {
      for (const kind of KINDS) {
        const ssrc = user[kind];

        if (ssrc === 0 || assigned.has(ssrc)) {
          continue;
        }

        const index = free.findIndex((section) => section.kind === kind);

        if (index === -1) {
          isNeeded = true;
        } else {
          streams.set(free.splice(index, 1)[0].mid, { userId, kind, ssrc });
        }
      }
    }
  };

  const findCodec = (current: Offer, kind: MediaKind) => {
    const known = current.codecs.filter(({ type }) => type === kind);

    return known.find(({ name }) => name.toLowerCase() === codecs?.[kind].toLowerCase()) ?? known[0];
  };

  const answer = async () => {
    if (!offer || !serverSdp) {
      return;
    }

    assignStreams(offer);

    const sdp = createAnswer({
      serverSdp,
      sections: offer.sections,
      extensions: offer.extensions,
      streams,
      codecs: { audio: findCodec(offer, 'audio'), video: findCodec(offer, 'video') },
      allowSilence: own.video.sender.track === null,
      isFirefox,
    });

    try {
      await peer.setRemoteDescription({ type: 'answer', sdp });
    } catch (error) {
      // The next round may work, and there's nobody to tell. Nothing is sent or received until then.
      console.warn('The voice connection was refused by the browser.', error);
    }

    isBusy = false;

    if (isNeeded && !isClosed) {
      void negotiate();
    }
  };

  const negotiate = async () => {
    if (isBusy) {
      isNeeded = true;

      return;
    }

    isBusy = true;
    isNeeded = false;
    release();
    addSpare();

    const description = await peer.createOffer();

    if (isClosed) {
      return;
    }

    await peer.setLocalDescription(description);

    if (isClosed) {
      return;
    }

    const sdp = peer.localDescription?.sdp ?? description.sdp ?? '';

    offer = readOffer(sdp);

    const getSsrcs = (kind: MediaKind) => {
      const section = offer?.sections.find(({ mid }) => mid === own[kind].mid);

      return section?.direction === 'sendrecv' ? section.ssrcs : [];
    };

    const [audio = 0] = getSsrcs('audio');
    const [video = 0, repeat = 0] = getSsrcs('video');

    onLocalSsrcs({ audio, video, repeat });

    if (serverSdp === null) {
      const data = shortenOffer(sdp, offer.codecs);

      onOffer({ protocol: 'webrtc', data, sdp: data, codecs: offer.codecs });
    } else {
      await answer();
    }
  };

  peer.addEventListener('track', ({ track, transceiver }) => {
    const stream = transceiver.mid === null ? undefined : streams.get(transceiver.mid);

    if (stream) {
      onTrack(stream.userId, track);
    }
  });

  return {
    own,
    start: negotiate,

    setCodecs: (audio: string, video: string) => {
      if (codecs?.audio === audio && codecs.video === video) {
        return;
      }

      codecs = { audio, video };

      if (serverSdp !== null) {
        void negotiate();
      }
    },

    setServerSdp: (sdp: string) => {
      if (serverSdp === null && isServerSdp(sdp)) {
        serverSdp = sdp;
        void answer();
      }
    },

    /** Null stops to send. */
    setTrack: async (kind: MediaKind, track: MediaStreamTrack | null) => {
      const { [kind]: transceiver } = own;
      const direction = track ? 'sendrecv' : 'recvonly';

      await transceiver.sender.replaceTrack(track);

      if (!isClosed && transceiver.direction !== direction) {
        transceiver.direction = direction;
        void negotiate();
      }
    },

    /** An ssrc of 0 is for what they don't send. A video of null stays the same. */
    setUser: (userId: string, audio: number, video: number | null) => {
      const old = users.get(userId) ?? { audio: 0, video: 0 };
      const next = { audio, video: video ?? old.video };

      if (next.audio !== old.audio || next.video !== old.video) {
        users.set(userId, next);
        void negotiate();
      }
    },

    removeUser: (userId: string) => {
      if (users.delete(userId)) {
        void negotiate();
      }
    },

    close: () => {
      isClosed = true;
      peer.close();
    },
  };
};

export type Negotiator = ReturnType<typeof createNegotiator>;
