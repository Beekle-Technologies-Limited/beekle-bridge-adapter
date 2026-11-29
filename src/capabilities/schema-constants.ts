export const DOCS_RETRIEVED_ON = '2026-11-07';

export const SOURCE_REQUEST_RAILS = [
  'ach',
  'wire',
  'ach_push',
  'ach_same_day',
  'fednow',
  'arbitrum',
  'avalanche_c_chain',
  'base',
  'bre_b',
  'co_bank_transfer',
  'bridge_wallet',
  'celo',
  'ethereum',
  'faster_payments',
  'linea',
  'optimism',
  'pix',
  'polygon',
  'sepa',
  'solana',
  'spei',
  'stellar',
  'swift',
  'tempo',
  'tron',
  'xdc',
] as const;

export const DESTINATION_REQUEST_RAILS = [
  'ach',
  'wire',
  'ach_push',
  'ach_same_day',
  'fednow',
  'arbitrum',
  'avalanche_c_chain',
  'base',
  'bre_b',
  'co_bank_transfer',
  'celo',
  'ethereum',
  'fiat_deposit_return',
  'linea',
  'optimism',
  'polygon',
  'sepa',
  'solana',
  'spei',
  'stellar',
  'swift',
  'tempo',
  'tron',
  'xdc',
] as const;

export const REQUEST_CURRENCIES = [
  'brl',
  'cop',
  'eur',
  'eurc',
  'gbp',
  'mxn',
  'ousd',
  'path_usd',
  'pyusd',
  'usd',
  'usdb',
  'usdc',
  'usdt',
  'usdl_linea',
] as const;

export const FIAT_CURRENCIES = ['usd', 'eur', 'mxn', 'brl', 'cop', 'gbp'] as const;

export const EXPLICITLY_UNSUPPORTED_CURRENCIES = ['ghs', 'ngn', 'cny', 'rmb', 'cnh'] as const;

/**
 * The only Stellar tuples this adapter orchestrates: USD by ACH or wire into USDC on
 * Stellar, and USDC on Stellar back out to USD by ACH or wire. The route explorer labels
 * ACH once, and this adapter stores that label as both `ach` and `ach_push`, so the four
 * explorer routes become six request tuples. Every one of them is in the pinned explorer
 * snapshot with a minimum of 1. Any other Stellar tuple, including EURC, FedNow, or a
 * chain-to-chain route, is still refused.
 */
export const ORCHESTRATED_STELLAR_ROUTES = [
  { sourceCurrency: 'usd', sourceRail: 'ach', destinationCurrency: 'usdc', destinationRail: 'stellar' },
  { sourceCurrency: 'usd', sourceRail: 'ach_push', destinationCurrency: 'usdc', destinationRail: 'stellar' },
  { sourceCurrency: 'usd', sourceRail: 'wire', destinationCurrency: 'usdc', destinationRail: 'stellar' },
  { sourceCurrency: 'usdc', sourceRail: 'stellar', destinationCurrency: 'usd', destinationRail: 'ach' },
  { sourceCurrency: 'usdc', sourceRail: 'stellar', destinationCurrency: 'usd', destinationRail: 'ach_push' },
  { sourceCurrency: 'usdc', sourceRail: 'stellar', destinationCurrency: 'usd', destinationRail: 'wire' },
] as const;

export function isOrchestratedStellarRoute(
  sourceCurrency: string,
  sourceRail: string,
  destinationCurrency: string,
  destinationRail: string,
): boolean {
  return ORCHESTRATED_STELLAR_ROUTES.some(
    (route) =>
      route.sourceCurrency === sourceCurrency &&
      route.sourceRail === sourceRail &&
      route.destinationCurrency === destinationCurrency &&
      route.destinationRail === destinationRail,
  );
}

export const PEG_CURRENCY: Record<string, string> = {
  usd: 'usd',
  eur: 'eur',
  mxn: 'mxn',
  brl: 'brl',
  cop: 'cop',
  gbp: 'gbp',
  usdc: 'usd',
  usdt: 'usd',
  usdb: 'usd',
  pyusd: 'usd',
  ousd: 'usd',
  path_usd: 'usd',
  usdl_linea: 'usd',
  eurc: 'eur',
};

export type SourceRail = (typeof SOURCE_REQUEST_RAILS)[number];
export type DestinationRail = (typeof DESTINATION_REQUEST_RAILS)[number];
export type RequestCurrency = (typeof REQUEST_CURRENCIES)[number];

const CRYPTO_RAILS = new Set([
  'arbitrum',
  'avalanche_c_chain',
  'base',
  'celo',
  'ethereum',
  'linea',
  'optimism',
  'polygon',
  'solana',
  'tempo',
  'tron',
  'xdc',
  'stellar',
]);

export function isCryptoRail(rail: string): boolean {
  return CRYPTO_RAILS.has(rail);
}

export function isFiatCurrency(currency: string): boolean {
  return (FIAT_CURRENCIES as readonly string[]).includes(currency);
}
