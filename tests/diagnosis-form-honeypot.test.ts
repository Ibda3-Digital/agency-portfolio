import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// Regression: Chrome's native autofill filled the hidden bot trap (first "website", then even "dg_hp_7q"),
// and the forms answered with a fake « Demande reçue » without sending anything. A filled trap must never
// look like a success: the field is cleared, the normal error (with WhatsApp) is shown and a retry is sent.
const AUTOFILL = /web|site|url|home|page|company|org|name|mail|phone|tel|addr|city|zip|country|user|login|pass/i;
const FORMS = [
  { file: "src/components/home-v2/DiagnosisForm.tsx", name: "dg_hp_7q", send: "submitInquiry(" },
  { file: "src/components/contact-v2/ContactForm.tsx", name: "cf_hp_7q", send: "submitInquiry(" },
  { file: "src/components/contact-legacy/LegacyContact.tsx", name: "cf_hp_7q", send: "fetch(" },
];

for (const { file, name, send } of FORMS) {
  const src = readFileSync(file, "utf8");

  test(`${file}: bot trap is hidden, read-only, out of the tab order, with a non-autofill name`, () => {
    assert.doesNotMatch(src, /"website"/);
    const trap = new RegExp(`<input type="text" name="${name}"[^>]*/>`).exec(src);
    assert.ok(trap, "the trap input exists");
    assert.doesNotMatch(name, AUTOFILL);
    for (const a of [/tabIndex=\{-1\}/, /autoComplete="off"/, /\breadOnly\b/]) assert.match(trap[0], a);
    assert.match(src.slice(Math.max(0, trap.index - 300), trap.index), /aria-hidden="true"/, "inside an aria-hidden wrapper");
  });

  test(`${file}: a filled trap shows the error, never a success, clears itself and sends nothing`, () => {
    const at = src.indexOf("// Bot trap filled.");
    assert.ok(at > 0, "the trap branch exists");
    const branch = src.slice(at, src.indexOf("return;", at));
    assert.doesNotMatch(branch, /"success"/, "no fake success");
    assert.match(branch, /setStatus\("error"\)/, "the existing error state is shown");
    assert.match(branch, /\.value = ""/, "the field is cleared so the retry goes through");
    assert.ok(at < src.indexOf(send, at), "checked before anything is sent");
  });
}
