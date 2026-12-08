/**
 * Strict PAN (Permanent Account Number) validation, shared by every donation form. Mirrors src/utils/pan.js on
 * the server, which enforces the same rule, so a PAN the form accepts is never refused after payment.
 *
 * A PAN is exactly 10 characters, AAAAA9999A, in capitals with no spaces:
 *   1-3  letters (AAA-ZZZ series)
 *   4    holder type: P person, C company, H HUF, F firm, A AOP, T trust, B BOI, L local authority,
 *        J artificial juridical person, G government
 *   5    letter (surname / name initial)
 *   6-9  digits, 0001-9999 (never 0000)
 *   10   letter (check character)
 * The value itself is checked as it is: "abcpe 1234f" is not a valid PAN.
 */
export const PAN_REGEX = /^[A-Z]{3}[PCHFATBLJG][A-Z](?!0000)[0-9]{4}[A-Z]$/;

export const PAN_MESSAGE = "Please enter a valid PAN number.";

/** Which characters each of the 10 positions takes. */
const POSITION = [/[A-Z]/, /[A-Z]/, /[A-Z]/, /[PCHFATBLJG]/, /[A-Z]/, /[0-9]/, /[0-9]/, /[0-9]/, /[0-9]/, /[A-Z]/];

/**
 * For a PAN input's onChange: shows what is typed in capitals and only lets in a character that fits its
 * position (letters, then the holder-type letter, letter, four digits, letter). Anything else - a space, a symbol,
 * a digit where a letter goes - is not taken, so the box can only ever hold the start of a real PAN.
 */
export function cleanPan(raw: string | null | undefined): string {
  let out = "";
  for (const ch of String(raw ?? "").toUpperCase()) {
    if (out.length === 10) break;
    if (POSITION[out.length].test(ch)) out += ch;
  }
  return out;
}

/** Props for every PAN input: the phone keyboard opens in capitals, with no autocorrect or spellcheck. */
export const PAN_INPUT_PROPS = {
  autoCapitalize: "characters",
  autoCorrect: "off",
  autoComplete: "off",
  spellCheck: false,
  maxLength: 10,
} as const;

export function isValidPan(value: string | null | undefined): boolean {
  return typeof value === "string" && PAN_REGEX.test(value);
}
