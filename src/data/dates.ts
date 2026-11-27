// Issue dates are derived from "today" so the masthead and CV rider never go stale.
const now = new Date();

const ROMAN: Array<[number, string]> = [
  [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'],
  [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
];
function toRoman(n: number): string {
  let out = '';
  for (const [v, r] of ROMAN) while (n >= v) { out += r; n -= v; }
  return out;
}

const month = now.toLocaleString('en-GB', { month: 'short' });
/** e.g. "Nov MMXXVI" */
export const mastheadIssue = `${month} ${toRoman(now.getFullYear())}`;
/** e.g. "21 Nov 2026" */
export const issuedLong = `${now.getDate()} ${month} ${now.getFullYear()}`;
/** e.g. "21 nov 2026" */
export const issuedShortLower = issuedLong.toLowerCase();
