import { preload } from "react-dom";

// Initial-entry loader: server-rendered on the first document load only. It lives in the persistent
// [locale] layout, and once dismissed <html data-boot="done"> keeps any client-side remount (e.g. a
// language switch) hidden, so internal navigation never shows it. CSS in globals.css + one inline script.
// It only covers the page: the hero image keeps loading and painting underneath.

// Glass iD rendered from the hero Blender scene (hero camera angle, ribbons/backdrop removed; 510x600
// transparent WebP, 55 KB). FLAT: the official flat mark (247x264, 7 KB), swapped in only if GLASS fails.
// Files, not data URIs: the layout markup is sent twice (HTML + RSC payload), and a file is cached across pages.
const GLASS = "/brand/id-glass.webp";
const FLAT = "/brand/id-mark.webp";

// From the moment the logo file is in (html[data-mark]) and the DOM is parsed: 1.4 s of reveal + hold, then
// html[data-boot=out] plays the 600 ms exit, and only after it has finished is the overlay removed (~2 s). The hero image is not waited for. Fail-safes: a
// 3 s timer here, and the delayed CSS fade-out in globals.css if this never runs.
const SCRIPT = `(function(){var h=document.documentElement;if(h.dataset.boot)return;h.dataset.boot="wait";
var m=document.querySelector(".ib-boot__mark"),t0=0,r=0,t=0;
function done(){if(t)return;t=1;h.dataset.boot="out";setTimeout(function(){h.dataset.boot="done"},650)}
function go(){if(r&&t0)setTimeout(done,Math.max(0,1400-(Date.now()-t0)))}
function shown(){if(t0)return;t0=Date.now();h.dataset.mark="";go()}
function ready(){if(r)return;r=1;go()}
function fail(){if(m.getAttribute("src")==="${FLAT}")shown();else m.src="${FLAT}"}
if(!m||(m.complete&&m.naturalWidth))shown();else{m.addEventListener("load",shown);m.addEventListener("error",fail);if(m.complete)fail()}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",ready);else ready();setTimeout(done,3000)})();`;

export default function EntryLoader() {
  // Fetched with the CSS, so the glass logo is there when the loader first paints.
  preload(GLASS, { as: "image", fetchPriority: "high" });
  return (
    <div className="ib-boot" aria-hidden="true">
      <div className="ib-boot__in" dir="ltr">
        <div className="ib-boot__mono">
          {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized, pre-optimised file */}
          <img className="ib-boot__mark" src={GLASS} width={510} height={600} alt="" decoding="sync" />
        </div>
        <p className="ib-boot__name">
          IBDA3 <b>DIGITAL</b>
        </p>
        <p className="ib-boot__tag">
          <i className="ib-boot__rule" />
          <span>WE BUILD. YOU GROW.</span>
          <i className="ib-boot__rule" />
        </p>
      </div>
      {/* A fixed constant, not data: plain script text (React escapes it for the script context). */}
      <script>{SCRIPT}</script>
    </div>
  );
}
