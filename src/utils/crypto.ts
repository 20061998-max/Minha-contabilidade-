// Exact cryptographic constants matching the Kotlin SecurityManager implementation.
export const MASTER_SECRET_KEY = 'CHAVE_SECRETA_GESTAO_2026_#99';
export const WHATSAPP_SUPPORT_PHONE = '5548998091948';

// 32-character alphabet excluding O, 0, I, 1 for unambiguous visual reading.
// 32 === 2^5 so (byte & 0x1F) maps with zero modulo bias.
export const SAFE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

// Pre-computed SHA-256 hex digests (no plaintext admin credentials in Kotlin source).
export const ADMIN_USER_SHA256 =
  '1877456b99f5f209c6ac10f4b3eda23df4e85346d983a7e72fd92804388b8d6c';
export const ADMIN_PASSWORD_SHA256 =
  'ba24f02d3089f1610bc37aa468a62e775c4200ad439cc6193b8ead3dca8f0b43';
export const ADMIN_CONFIRM_SHA256 =
  '3ebf7a087f79ad7fb361e356b99d3f4a7b6916d7cb8e950be6e2bcb971daa6c6';

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function bytesToCode(bytes: Uint8Array): string {
  let raw = '';
  for (let i = 0; i < 8; i++) {
    raw += SAFE_ALPHABET[bytes[i] & 0x1f];
  }
  return `${raw.slice(0, 4)}-${raw.slice(4, 8)}`;
}

export async function sha256Hex(input: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(input);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return bytesToHex(new Uint8Array(digest));
}

export async function deriveDeviceCode(androidId: string): Promise<string> {
  const normalized = androidId.trim() || 'ANDROID_ID_INDISPONIVEL';
  const encoder = new TextEncoder();
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(normalized));
  return bytesToCode(new Uint8Array(digest));
}

export function sanitizeCodeInput(rawInput: string): string {
  const withoutAccents = rawInput
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  const withoutPhrase = withoutAccents.replace(/codigo\s*aparelho\s*cliente/gi, '');
  const clean = withoutPhrase.toUpperCase().replace(/[^A-Z2-9]/g, '');
  const filtered = Array.from(clean)
    .filter((ch) => SAFE_ALPHABET.includes(ch))
    .join('')
    .slice(0, 8);

  if (filtered.length <= 4) {
    return filtered;
  }
  return `${filtered.slice(0, 4)}-${filtered.slice(4, 8)}`;
}

export async function generateLicenseCode(deviceCodeInput: string): Promise<string> {
  const sanitized = sanitizeCodeInput(deviceCodeInput);
  if (sanitized.length !== 9) {
    return '';
  }

  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(MASTER_SECRET_KEY),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );

  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(sanitized));
  return bytesToCode(new Uint8Array(signature));
}

export async function validateLicenseCode(
  deviceCode: string,
  typedAccessCode: string
): Promise<boolean> {
  const expected = await generateLicenseCode(deviceCode);
  const candidate = sanitizeCodeInput(typedAccessCode);
  return expected.length === 9 && candidate === expected;
}

export async function verifyAdminCredentials(
  usuario: string,
  senha: string,
  confirmacao: string
): Promise<boolean> {
  const [userHash, passHash, confHash] = await Promise.all([
    sha256Hex(usuario.trim()),
    sha256Hex(senha.trim()),
    sha256Hex(confirmacao.trim().toLowerCase()),
  ]);

  return (
    userHash === ADMIN_USER_SHA256 &&
    passHash === ADMIN_PASSWORD_SHA256 &&
    confHash === ADMIN_CONFIRM_SHA256
  );
}

export function buildActivationWhatsAppMessage(deviceCode: string): string {
  return `código aparelho cliente\n\n${deviceCode}`;
}

export function buildActivationWhatsAppUrl(deviceCode: string): string {
  const message = buildActivationWhatsAppMessage(deviceCode);
  return `https://wa.me/${WHATSAPP_SUPPORT_PHONE}?text=${encodeURIComponent(message)}`;
}

export function formatCurrencyBRL(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

export function formatDateTimeBR(timestamp: number): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(timestamp));
}
