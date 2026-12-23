import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// Regression: Chrome autofilled the hidden bot-trap field (then named "website"), so the form showed
// "Demande reçue" and sent nothing. Every trap must keep working with a name autofill never recognises.
const AUTOFILL = /web|site|url|home|page|company|org|name|mail|phone|tel|addr|city|zip|country|user|login|pass/i;
const read = (f: string) => readFileSync(f, "utf8");

test("diagnosis bot trap: present, hidden, non-semantic name that browsers do not autofill", () => {
  const src = read("src/components/home-v2/DiagnosisForm.tsx");
  const trap = /<input[^>]*ref=\{honeypot\}[^>]*\/>/.exec(src)?.[0] ?? "";
  assert.ok(trap, "the honeypot input exists");
  const name = /name="([^"]+)"/.exec(trap)?.[1] ?? "";
  assert.ok(name, "it has a name");
  assert.doesNotMatch(name, AUTOFILL);
  assert.match(trap, /tabIndex=\{-1\}/);
  assert.match(trap, /autoComplete="off"/);
  assert.match(src, /aria-hidden="true" className=\{s\.srOnly\}>\s*\{\/\*[^*]*\*\/\}\s*<input[^>]*ref=\{honeypot\}/);
});

test("diagnosis bot trap still stops bots before anything is sent", () => {
  const src = read("src/components/home-v2/DiagnosisForm.tsx");
  const submit = src.slice(src.indexOf("async function onSubmit"));
  const trapAt = submit.indexOf("if (honeypot.current?.value)");
  assert.ok(trapAt > 0 && trapAt < submit.indexOf("submitInquiry("), "the trap is checked before the request");
});

for (const file of ["src/components/contact-v2/ContactForm.tsx", "src/components/contact-legacy/LegacyContact.tsx"]) {
  test(`contact bot trap (${file}): hidden, non-autofill name, read back by that name before sending`, () => {
    const src = read(file);
    assert.doesNotMatch(src, /"website"/, "the autofilled name is gone");
    const trap = /<input type="text" name="([^"]+)" tabIndex=\{-1\} autoComplete="off" \/>/.exec(src);
    assert.ok(trap, "the trap input exists, out of the tab order");
    assert.doesNotMatch(trap[1], AUTOFILL);
    const check = src.indexOf(`.get("${trap[1]}")`);
    assert.ok(check > 0, "the submit handler reads the trap by the same name");
    const send = [src.indexOf("fetch("), src.indexOf("submitInquiry(")].filter((i) => i > 0);
    assert.ok(send.length && check < Math.min(...send), "checked before sending");
    assert.match(src.slice(Math.max(0, trap.index - 200), trap.index), /aria-hidden="true"/, "inside an aria-hidden wrapper");
  });
}
