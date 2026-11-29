const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

const VERSION_ACCOUNT_ID = 6 << 3;
const VERSION_MUXED_ACCOUNT = 12 << 3;

/** True for a checksummed Stellar account id (G..., 56 characters). */
export function isStellarAccountId(value: string): boolean {
  return value.length === 56 && value.startsWith('G') && checkStrKey(value, VERSION_ACCOUNT_ID, 32);
}

/** True for a checksummed muxed account (M..., 69 characters), as used by Bridge memoless deposit addresses. */
export function isStellarMuxedAccount(value: string): boolean {
  return value.length === 69 && value.startsWith('M') && checkStrKey(value, VERSION_MUXED_ACCOUNT, 40);
}

/**
 * Stellar MEMO_TEXT is at most 28 bytes. MEMO_ID is an unsigned 64-bit integer, which is
 * also at most 20 characters. This accepts printable ASCII without spaces so a memo
 * survives copy and paste into a wallet unchanged.
 */
export function isStellarMemo(value: string): boolean {
  return /^[\x21-\x7E]{1,28}$/.test(value);
}

function checkStrKey(value: string, versionByte: number, payloadLength: number): boolean {
  const decoded = base32Decode(value);
  if (!decoded || decoded.length !== 1 + payloadLength + 2) return false;
  if (decoded[0] !== versionByte) return false;
  const body = decoded.subarray(0, decoded.length - 2);
  const expected = crc16Xmodem(body);
  const actual = decoded[decoded.length - 2] | (decoded[decoded.length - 1] << 8);
  return expected === actual;
}

function base32Decode(value: string): Uint8Array | null {
  let bits = 0;
  let buffer = 0;
  const out: number[] = [];
  for (const char of value) {
    const index = ALPHABET.indexOf(char);
    if (index < 0) return null;
    buffer = (buffer << 5) | index;
    bits += 5;
    if (bits >= 8) {
      bits -= 8;
      out.push((buffer >> bits) & 0xff);
    }
  }
  if (bits > 0 && (buffer & ((1 << bits) - 1)) !== 0) return null;
  return Uint8Array.from(out);
}

function crc16Xmodem(bytes: Uint8Array): number {
  let crc = 0x0000;
  for (const byte of bytes) {
    crc ^= byte << 8;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc;
}
