import { OTP } from "otplib";
import QRCode from "qrcode";
import crypto from "crypto";

const otp = new OTP();

export async function generateTwoFactorSetup(email: string) {
  const secret = otp.generateSecret();
  const otpauthUri = otp.generateURI({
    issuer: "TrussQA",
    label: email,
    secret,
  });
  const qrCodeDataUrl = await QRCode.toDataURL(otpauthUri);
  return { secret, qrCodeDataUrl };
}

export async function verifyTwoFactorCode(secret: string, token: string) {
  const cleanToken = token.replace(/\s+/g, "").trim();
  if (!/^\d{6}$/.test(cleanToken)) return false;

  const result = await otp.verify({
    secret,
    token: cleanToken,
  });
  return Boolean(result.valid);
}

export function generateRecoveryCodes(count = 8): string[] {
  return Array.from({ length: count }, () =>
    crypto.randomBytes(4).toString("hex").toUpperCase()
  );
}

export function hashRecoveryCode(code: string): string {
  return crypto
    .createHash("sha256")
    .update(code.trim().toUpperCase())
    .digest("hex");
}