// Leading list markers that people paste from Word, Google Docs, Notion, PDFs, etc.
//  - symbol bullets:  "- item", "• item", "·\titem", "➢ item", "✓ item"
//  - Word nested bullets copied as plain text: "o\titem", "§\titem"
//  - numbered / lettered: "1. item", "2) item", "(3) item", "a. item", "b) item"
// Numbers and letters must be followed by whitespace so text such as
// "3+ years", "2.5 years" or "e.g. something" is left untouched.
const LEADING_MARKER =
  /^\s*(?:[-*+•●○◦▪▫■□‣⁃∙·►▶➢➤→✓✔☐–—]+|[o§](?=\s)|\(?\d{1,3}[.)](?=\s)|\(?[a-zA-Z][.)](?=\s))\s*/;

/**
 * Splits pasted/typed text into list items: one item per line, with bullet or
 * numbering markers removed and blank lines dropped.
 */
export function parseListText(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.replace(LEADING_MARKER, '').trim())
    .filter((line) => line !== '');
}
