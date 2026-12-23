import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// Regression: Chrome autofilled the hidden bot-trap field (then named "website"), so the form showed
// "Demande reçue" and sent nothing. The trap must keep working with a name autofill never recognises.
const src = readFileSync("src/components/home-v2/DiagnosisForm.tsx", "utf8");
const trap = /<input[^>]*ref=\{honeypot\}[^>]*\/>/.exec(src)?.[0] ?? "";

test("diagnosis bot trap: present, hidden, non-semantic name that browsers do not autofill", () => {
  assert.ok(trap, "the honeypot input exists");
  const name = /name="([^"]+)"/.exec(trap)?.[1] ?? "";
  assert.ok(name, "it has a name");
  assert.doesNotMatch(name, /web|site|url|home|page|company|org|name|mail|phone|tel|addr|city|zip|country|user|login|pass/i);
  assert.match(trap, /tabIndex=\{-1\}/);
  assert.match(trap, /autoComplete="off"/);
  assert.match(src, /aria-hidden="true" className=\{s\.srOnly\}>\s*\{\/\*[^*]*\*\/\}\s*<input[^>]*ref=\{honeypot\}/);
});

test("diagnosis bot trap still stops bots before anything is sent", () => {
  const submit = src.slice(src.indexOf("async function onSubmit"));
  const trapAt = submit.indexOf("if (honeypot.current?.value)");
  assert.ok(trapAt > 0 && trapAt < submit.indexOf("submitInquiry("), "the trap is checked before the request");
});
