import type { PacketCount } from '@core/voice/media/createLossCounter';

interface Packets {
  packetsSent?: number;
  packetsLost?: number;
}

interface NativeVideoStats {
  substreams: { rtcpStats?: Packets; rtpStats?: { transmitted?: { packets?: number } } }[];
}

interface NativeStats {
  outbound?: { audio?: Packets; videos?: NativeVideoStats[] };
}

/** What the user sent, and how much of it got lost. */
export const readPacketCount = (stats: string): PacketCount => {
  const { outbound } = JSON.parse(stats) as NativeStats;
  const substreams = (outbound?.videos ?? []).flatMap((video) => video.substreams);

  return substreams.reduce(
    ({ sent, lost }, { rtcpStats, rtpStats }) => ({
      sent: sent + (rtpStats?.transmitted?.packets ?? 0),
      lost: lost + (rtcpStats?.packetsLost ?? 0),
    }),
    { sent: outbound?.audio?.packetsSent ?? 0, lost: Math.max(outbound?.audio?.packetsLost ?? 0, 0) },
  );
};
