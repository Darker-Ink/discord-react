import { createLossCounter } from './createLossCounter';
import type { ConnectionStats } from './types';

const SECOND = 1000;

type Entry = RTCStats & Partial<RTCIceCandidatePairStats & RTCOutboundRtpStreamStats> & { packetsLost?: number };

/** Reads the ping and the loss from what the browser counts. */
export const createStatsReader = () => {
  const countLoss = createLossCounter();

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

    return { ping, lossRate: countLoss(total) };
  };
};
