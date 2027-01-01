/** Everything that costs money or changes a payment happens there, never in this client. */
export const openDiscord = (url: string) => void window.open(url, '_blank', 'noopener,noreferrer');
