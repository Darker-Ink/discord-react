import type { ConnectionStats } from './types';

const SECOND = 1000;

type Entry = RTCStats & Partial<RTCIceCandidatePairStats & RTCOutboundRtpStreamStats> & { packetsLost?: number };

/** What the browser counts goes on for the whole connection, but the loss is only about the time since the last look. */
export const createStatsReader = () => {
  let before = { sent: 0, lost: 0 };

  return (report: RTCStatsReport): ConnectionStats => {
    let ping: number | null = null;
    const total = { sent: 0, lost: 0 };

    report.forEach((entry: Entry) => {
      if (entry.type === 'candidate-pair' && entry.state === 'succeeded' && entry.currentRoundTripTime !== undefined) {
        ping = entry.currentRoundTripTime * SECOND;
      } else if (entry.type === 'outbound-rtp') {
        total.sent += entry.packetsSent ?? 0;
      } else if (entry.type === 'remote-inbound-rtp') {
        total.lost += entry.packetsLost ?? 0;
      }
    });

    const sent = total.sent - before.sent;
    const lost = total.lost - before.lost;

    before = total;

    if (sent < 0 || lost < 0) {
      return { ping, lossRate: null };
    }

    return { ping, lossRate: sent === 0 ? 0 : Math.min(1, lost / (sent + lost)) * 100 };
  };
};
