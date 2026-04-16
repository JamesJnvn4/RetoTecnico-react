/**
 * Utility for generating SHA-256 hashes using the Web Crypto API.
 * This is used for verifying game rewards without exposing a node-specific 
 * dependency like 'crypto' which might not work in all browser environments.
 */

export async function generateSHA256(message) {
  const msgUint8 = new TextEncoder().encode(message);                           // encode as (utf-8) Uint8Array
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgUint8);           // hash the message
  const hashArray = Array.from(new Uint8Array(hashBuffer));                     // convert buffer to byte array
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join(''); // convert bytes to hex string
  return hashHex;
}
