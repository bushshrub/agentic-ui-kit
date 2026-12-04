/**
 * Escapes `$` signs that are money, not math, so single-dollar math does not swallow text like
 * "a C$25 ask … ask C$55–60".
 *
 * A single `$` opens math only if the next `$` in the same paragraph closes it. That closing `$` must follow a
 * non-space and must not be followed by a digit (the Pandoc rule). Otherwise the opening `$` becomes `\$`.
 * `$$…$$`, `\$`, code spans and fenced code are left as they are.
 */
export function escapeCurrencyDollars(text: string): string {
  if (!text.includes("$")) return text;
  let out = "";
  let i = 0;
  let fence: string | null = null; // the open ``` or ~~~ run, while inside fenced code
  const n = text.length;

  while (i < n) {
    const lineStart = i === 0 || text[i - 1] === "\n";
    if (lineStart) {
      const lineEnd = text.indexOf("\n", i) === -1 ? n : text.indexOf("\n", i) + 1;
      const marker = /^ {0,3}(`{3,}|~{3,})/.exec(text.slice(i, lineEnd));
      if (fence) {
        if (marker && marker[1]![0] === fence[0] && marker[1]!.length >= fence.length) fence = null;
        out += text.slice(i, lineEnd);
        i = lineEnd;
        continue;
      }
      if (marker) {
        fence = marker[1]!;
        out += text.slice(i, lineEnd);
        i = lineEnd;
        continue;
      }
    }

    const ch = text[i]!;
    if (ch === "\\") {
      out += text.slice(i, i + 2);
      i += 2;
      continue;
    }
    if (ch === "`") {
      const run = /^`+/.exec(text.slice(i))![0];
      const close = findCodeClose(text, i + run.length, run.length);
      const end = close === -1 ? i + run.length : close + run.length;
      out += text.slice(i, end);
      i = end;
      continue;
    }
    if (ch !== "$") {
      out += ch;
      i++;
      continue;
    }
    if (text[i + 1] === "$") {
      const close = text.indexOf("$$", i + 2);
      const end = close === -1 ? i + 2 : close + 2;
      out += text.slice(i, end);
      i = end;
      continue;
    }
    const close = nextDollar(text, i + 1);
    if (close !== -1 && !/\s/.test(text[i + 1] ?? " ") && !/\s/.test(text[close - 1]!) && !/\d/.test(text[close + 1] ?? "")) {
      out += text.slice(i, close + 1);
      i = close + 1;
      continue;
    }
    out += "\\$";
    i++;
  }
  return out;
}

/** The next unescaped `$` before a blank line or code span, or -1. */
function nextDollar(text: string, from: number): number {
  for (let j = from; j < text.length; j++) {
    const c = text[j];
    if (c === "\\") j++;
    else if (c === "`") return -1;
    else if (c === "$") return j;
    else if (c === "\n" && /^\n[ \t]*\n/.test(text.slice(j))) return -1;
  }
  return -1;
}

/** Start of the backtick run of exactly `len` that closes a code span, or -1. */
function findCodeClose(text: string, from: number, len: number): number {
  const re = /`+/g;
  re.lastIndex = from;
  for (let m = re.exec(text); m; m = re.exec(text)) if (m[0].length === len) return m.index;
  return -1;
}
