import BANKS from './banks.json';

/** The name of a bank that someone pays through, with iDEAL or EPS. */
export const getBankName = (bank: string) => (BANKS as Record<string, string>)[bank.trim()];
