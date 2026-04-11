// Round constants for AES key expansion
export const RCON = [
  0x01, 0x02, 0x04, 0x08, 0x10, 0x20, 0x40, 0x80, 0x1b, 0x36,
];

/**
 * Galois Field (2^8) multiplication.
 * Used in MixColumns — multiplies two bytes in GF(2^8) with
 * the irreducible polynomial x^8 + x^4 + x^3 + x + 1 (0x11b).
 */
export function gmul(a, b) {
  let result = 0;
  let aa = a;
  let bb = b;
  for (let i = 0; i < 8; i++) {
    if (bb & 1) {
      result ^= aa;
    }
    const hiBitSet = aa & 0x80;
    aa = (aa << 1) & 0xff;
    if (hiBitSet) {
      aa ^= 0x1b; // Reduce modulo the irreducible polynomial
    }
    bb >>= 1;
  }
  return result;
}
