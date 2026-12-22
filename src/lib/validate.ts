const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+?[\d\s\-()]{7,20}$/;

export function isEmailAddress(v: string): boolean {
  return EMAIL_RE.test(v.trim());
}

export function validateEmail(v: string): string | null {
  if (!v.trim())              return "Email is required";
  if (!EMAIL_RE.test(v))      return "Please enter a valid email address";
  return null;
}

/** Accepts either an email address or a phone/WhatsApp number (7+ digits). */
export function validateContact(v: string): string | null {
  const trimmed = v.trim();
  if (!trimmed) return "Enter your email or WhatsApp number";
  if (EMAIL_RE.test(trimmed)) return null;
  const digits = trimmed.replace(/\D/g, "");
  if (PHONE_RE.test(trimmed) && digits.length >= 7 && digits.length <= 15) {
    return null;
  }
  return "Enter a valid email or phone number (e.g. 0803... or you@mail.com)";
}

export function validateUrl(v: string): string | null {
  if (!v.trim())              return "URL is required";
  if (!/^https?:\/\/.+/.test(v)) return "URL must start with https://";
  try { new URL(v); return null; }
  catch                       { return "Please enter a valid URL (e.g. https://yoursite.com)"; }
}

export function validateName(v: string): string | null {
  if (!v.trim())              return "Name is required";
  if (v.trim().length < 2)   return "Name must be at least 2 characters";
  return null;
}
