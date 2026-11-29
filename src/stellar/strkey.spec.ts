import { isStellarAccountId, isStellarMemo, isStellarMuxedAccount } from './strkey.js';

// Randomly generated fixtures with no funds, plus Circle's published testnet USDC issuer.
const ACCOUNT = 'GBYF722ZK5CWLW2OZDUHOHMHCZS67EN2LLF4QFLJOXT2JYPL7SCNA6E2';
const MUXED = 'MBYF722ZK5CWLW2OZDUHOHMHCZS67EN2LLF4QFLJOXT2JYPL7SCNAAAAAAAAOW6NCXGFS';
const CIRCLE_TESTNET_ISSUER = 'GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5';

describe('Stellar strkey checks', () => {
  it('accepts checksummed account ids and muxed accounts', () => {
    expect(isStellarAccountId(ACCOUNT)).toBe(true);
    expect(isStellarAccountId(CIRCLE_TESTNET_ISSUER)).toBe(true);
    expect(isStellarMuxedAccount(MUXED)).toBe(true);
  });

  it('rejects bad checksums, wrong versions, and wrong lengths', () => {
    const flipped = ACCOUNT.slice(0, 20) + (ACCOUNT[20] === 'A' ? 'B' : 'A') + ACCOUNT.slice(21);
    expect(isStellarAccountId(flipped)).toBe(false);
    expect(isStellarAccountId(MUXED)).toBe(false);
    expect(isStellarMuxedAccount(ACCOUNT)).toBe(false);
    expect(isStellarAccountId('GABCD123456789')).toBe(false);
    expect(isStellarAccountId('S' + ACCOUNT.slice(1))).toBe(false);
  });

  it('limits memos to 28 printable characters', () => {
    expect(isStellarMemo('4891237045')).toBe(true);
    expect(isStellarMemo('a'.repeat(28))).toBe(true);
    expect(isStellarMemo('a'.repeat(29))).toBe(false);
    expect(isStellarMemo('has space')).toBe(false);
    expect(isStellarMemo('')).toBe(false);
  });
});
