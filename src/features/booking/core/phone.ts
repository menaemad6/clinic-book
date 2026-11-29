const EGYPT_MOBILE = /^1[0125]\d{8}$/;

/** Accepts 010/011/012/015 local numbers and +20/0020 international forms. */
export function normalizeEgyptianPhone(value: string): string | null {
  const digits = value.replace(/[^\d+]/g, "");

  let national: string | null = null;
  if (/^\+20(1[0125]\d{8})$/.test(digits)) national = digits.slice(3);
  else if (/^0020(1[0125]\d{8})$/.test(digits)) national = digits.slice(4);
  else if (/^20(1[0125]\d{8})$/.test(digits)) national = digits.slice(2);
  else if (/^0(1[0125]\d{8})$/.test(digits)) national = digits.slice(1);

  if (!national || !EGYPT_MOBILE.test(national)) return null;
  return `+20${national}`;
}

export function isEgyptianPhone(value: string): boolean {
  return normalizeEgyptianPhone(value) !== null;
}
