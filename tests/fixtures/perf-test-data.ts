// TEST DATA ONLY: hand-written PSI v5 / CrUX API response shapes, not measurements of any real site.
export const PSI_OK = {
  lighthouseResult: {
    lighthouseVersion: "12.6.0",
    fetchTime: "2026-12-23T10:00:00.000Z",
    categories: { performance: { score: 0.62 } },
    audits: {
      "first-contentful-paint": { numericValue: 2100.4 },
      "largest-contentful-paint": { numericValue: 4820.7 },
      "total-blocking-time": { numericValue: 310 },
      "cumulative-layout-shift": { numericValue: 0.08 },
    },
  },
};
const m = (p75: number | string, d: [number, number, number]) => ({ percentiles: { p75 }, histogram: d.map((density) => ({ density })) });
export const CRUX_OK = {
  record: {
    metrics: {
      largest_contentful_paint: m(3100, [0.58, 0.27, 0.15]),
      interaction_to_next_paint: m(180, [0.79, 0.15, 0.06]),
      cumulative_layout_shift: m("0.05", [0.88, 0.08, 0.04]),
    },
    collectionPeriod: { lastDate: { year: 2026, month: 12, day: 21 } },
  },
};
