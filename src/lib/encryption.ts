import CryptoJS from "crypto-js";

// AES-256 key must be provided via ENCRYPTION_KEY environment variable
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY ?? "";

/**
 * Chiffrement AES-256 - Privacy-by-Design
 * Toutes les donnees sensibles sont chiffrees au repos
 */
export function encrypt(plainText: string): string {
  return CryptoJS.AES.encrypt(plainText, ENCRYPTION_KEY).toString();
}

export function decrypt(cipherText: string): string {
  const bytes = CryptoJS.AES.decrypt(cipherText, ENCRYPTION_KEY);
  return bytes.toString(CryptoJS.enc.Utf8);
}

export function hashData(data: string): string {
  return CryptoJS.SHA256(data).toString();
}
