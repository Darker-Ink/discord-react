export interface PacketCount {
  sent: number;
  lost: number;
}

const PERCENT = 100;

/**
 * How much got lost since the last look, in percent. Null when it can't be told. The counts themselves go on for the
 * whole connection.
 */
export const createLossCounter = () => {
  let before: PacketCount = { sent: 0, lost: 0 };

  return (total: PacketCount) => {
    const sent = total.sent - before.sent;
    const lost = total.lost - before.lost;

    before = total;

    if (sent < 0 || lost < 0) {
      return null;
    }

    return sent === 0 ? 0 : Math.min(1, lost / (sent + lost)) * PERCENT;
  };
};
