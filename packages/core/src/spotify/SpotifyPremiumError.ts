/** Why someone can't listen along. */
export class SpotifyPremiumError extends Error {
  constructor() {
    super('Only Spotify Premium can listen along');
  }
}
