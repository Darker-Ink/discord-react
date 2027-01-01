/** In pixels, of the call itself. Narrower ones have fewer buttons. */
const MIN_WIDTHS = { invite: 650, moreButtons: 550 };

export interface CallRoom {
  hasInvite: boolean;

  /** To share a screen, for sounds and for the settings. */
  hasMoreButtons: boolean;
}

/** What there's room for under a call. Before it has a size, that's everything. */
export const getCallRoom = (width: number | undefined): CallRoom => ({
  hasInvite: width === undefined || width > MIN_WIDTHS.invite,
  hasMoreButtons: width === undefined || width > MIN_WIDTHS.moreButtons,
});
