import { expect, it } from "vitest";
import { escapeCurrencyDollars as esc } from "./currency-dollars";

it("escapes prices so they do not pair into math", () => {
  const s = "your C$25 ask was too low. Ask C$55–60 for it, and C$25–30 for each stick.";
  expect(esc(s)).toBe("your C\\$25 ask was too low. Ask C\\$55–60 for it, and C\\$25–30 for each stick.");
  expect(esc("costs $5 and $10")).toBe("costs \\$5 and \\$10");
});

it("keeps real inline and display math", () => {
  for (const s of ["$x$ and $y^2$", "$2x + 1$ is odd", "$$\\int_0^1 x\\,dx$$"]) expect(esc(s)).toBe(s);
  expect(esc("a $5 fee, then $x$")).toBe("a \\$5 fee, then $x$");
});

it("leaves code, escaped dollars and other paragraphs alone", () => {
  expect(esc("run `echo $HOME` for $5")).toBe("run `echo $HOME` for \\$5");
  expect(esc("```sh\necho $A $1\n```\n$5")).toBe("```sh\necho $A $1\n```\n\\$5");
  expect(esc("already \\$5 here")).toBe("already \\$5 here");
  expect(esc("pay $5\n\nthen 3$ more")).toBe("pay \\$5\n\nthen 3\\$ more");
});
