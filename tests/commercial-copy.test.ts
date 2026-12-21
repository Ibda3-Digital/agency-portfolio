import { test } from "node:test";
import assert from "node:assert/strict";
import { SD } from "../src/components/service-detail-v2/service-detail-copy";

test("web and mobile: approved FAQ (6/5) and five types in every locale", () => {
  for (const locale of ["fr", "en", "ar"] as const) {
    const { web, mobile } = SD[locale].commercial;
    assert.equal(web?.faq.length, 6, `${locale}: web FAQ`);
    assert.equal(mobile?.faq.length, 5, `${locale}: mobile FAQ`);
    assert.equal(web?.types.items.length, 5, `${locale}: web types`);
    assert.equal(mobile?.types.items.length, 5, `${locale}: mobile types`);
    for (const f of [...web!.faq, ...mobile!.faq]) assert.ok(f.q && f.a, `${locale}: non-empty FAQ item`);
  }
  // The other service pages keep the generic FAQ built in the route.
  assert.deepEqual(Object.keys(SD.fr.commercial).sort(), ["mobile", "web"]);
});
