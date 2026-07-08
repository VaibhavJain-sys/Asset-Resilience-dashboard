"use client"

import { useEffect, useRef, useState } from "react"
import { RESILIENCE_FLOW_DATA, type SectorFlowDatum } from "@/lib/resilienceFlowData"

/**
 * ResilienceFlow — "Moments that matter across life cycle stages".
 *
 * Renders the 5-phase lifecycle flow (header boxes -> age histogram with the
 * off-scale pipeline bar, refurb milestone lines and category-coloured bars ->
 * branching connectors -> 5 action cards with live % badges) for ONE sector.
 *
 * Drop-in for the sector deep-dive "Refurbishment cycle & actions required"
 * section. Data + lifecycle constants come from lib/resilienceFlowData.ts and
 * reproduce the verified 5-bucket %s for every sector.
 *
 * `sector` must be a dashboard display name, e.g. "Solar", "Wind — Onshore",
 * "Oil & Gas Plants", "Data Centers", "LNG Export".
 */
export default function ResilienceFlow({ sector }: { sector: string }) {
  const rootRef = useRef<HTMLDivElement>(null)
  const [metric, setMetric] = useState<"plants" | "cap">("plants")
  const [active, setActive] = useState<string | null>(null)
  const activeRef = useRef<string | null>(active)
  activeRef.current = active

  const D: SectorFlowDatum | undefined = RESILIENCE_FLOW_DATA[sector]

  // ---- category / highlight maps ----
  const CTA2CAT: Record<string, string> = {
    build: "build",
    proactive: "proactive",
    refurb: "refurb",
    targeted: "targeted",
    renew: "renew",
  }
  const CATLBL: Record<string, string> = {
    build: "Upcoming",
    proactive: "Young · far (proactive)",
    refurb: "Young · approaching refurb",
    targeted: "Mature & ageing",
    renew: "Reaching EOL",
  }
  const CLS: Record<string, string> = {
    build: "b-build",
    proactive: "b-proactive",
    refurb: "b-refurb",
    targeted: "b-targeted",
    renew: "b-renew",
  }

  function select(key: string) {
    setActive((prev) => (prev === key ? null : key))
  }

  // ---- apply highlight/dim (light; no rebuild) ----
  function applyHighlight(root: HTMLElement, activeKey: string | null) {
    root.querySelectorAll<HTMLElement>(".bar").forEach((b) => {
      const dim = activeKey !== null && b.dataset.cat !== CTA2CAT[activeKey]
      b.classList.toggle("dim", dim)
      if (b.parentElement) b.parentElement.classList.toggle("dim", dim)
    })
    root.querySelectorAll<HTMLElement>(".cta").forEach((x) => {
      x.classList.toggle("active", x.dataset.key === activeKey)
    })
    root.querySelectorAll<HTMLElement>(".cap").forEach((x) => {
      const k = x.dataset.key
      const on = activeKey === null || k === activeKey || (activeKey === "refurb" && k === "proactive")
      x.style.opacity = on ? "1" : ".55"
    })
  }

  // ---- rebuild everything (heavy; animates) on sector / metric change ----
  useEffect(() => {
    const root = rootRef.current
    if (!root || !D) return

    const timers: number[] = []
    const t = (fn: () => void, ms: number) => {
      const id = window.setTimeout(fn, ms)
      timers.push(id)
    }

    const R = D.refurb
    const L = D.life
    const youngEnd = D.newEnd - 1 // Young = ages 0..youngEnd
    const eolStart = D.agEnd // EOL = ages >= eolStart
    const refs: number[] = []
    for (let k = 1; k * R <= youngEnd; k++) refs.push(k * R)
    const nRefurb = refs.length
    const AGE_CAP = Math.min(D.freqC.length - 1, Math.max(L + 3, eolStart + 3))

    const catOfAge = (a: number): string => {
      if (a > youngEnd) return a < eolStart ? "targeted" : "renew"
      for (const r of refs) if (a >= r - 1 && a <= r) return "refurb"
      return "proactive"
    }

    const freq = metric === "cap" ? D.freqK : D.freqC
    const up = metric === "cap" ? D.up_cap : D.upcoming

    // shares
    let far = 0, near = 0, mat = 0, eol = 0
    for (let a = 0; a < freq.length; a++) {
      const c = catOfAge(a)
      if (c === "proactive") far += freq[a]
      else if (c === "refurb") near += freq[a]
      else if (c === "targeted") mat += freq[a]
      else eol += freq[a]
    }
    const oper = far + near + mat + eol
    const total = oper + up || 1
    const sh: Record<string, number> = {
      build: up / total,
      proactive: far / total,
      refurb: near / total,
      targeted: mat / total,
      renew: eol / total,
    }

    // formatters
    const fmtV = (n: number) => {
      if (metric === "cap") return (n >= 100 ? Math.round(n) : Math.round(n * 10) / 10).toLocaleString("en-US")
      return Math.round(n).toLocaleString("en-US")
    }
    const valU = (n: number) => fmtV(n) + (metric === "cap" ? " " + D.capunit : "")
    const pctTxt = (share: number) => {
      const r = Math.round(share * 100)
      return r < 1 ? "<1" : String(r)
    }
    const barLab = (v: number) => {
      if (v <= 0) return ""
      if (metric === "cap") {
        if (v < 0.5) return ""
        return v >= 100 ? String(Math.round(v)) : String(Math.round(v * 10) / 10)
      }
      if (v >= 1000) return Math.round((v / 1000) * 10) / 10 + "k"
      return String(v)
    }

    const q = <T extends HTMLElement>(sel: string) => root.querySelector<T>(sel)

    // sector tag + measure label
    const secTag = q(".rf-sectag")
    if (secTag) secTag.textContent = sector
    const mCap = q("[data-m='cap']")
    if (mCap) mCap.textContent = "Capacity (" + D.capunit + ")"

    // badges
    ;(["build", "proactive", "refurb", "targeted", "renew"] as const).forEach((k) => {
      const el = q("[data-badge='" + k + "']")
      if (el) el.innerHTML = pctTxt(sh[k]) + '<span class="u">%</span>'
    })

    // ---- tooltip ----
    const tt = q(".rf-tt")
    const tip = (el: HTMLElement, html: string) => {
      el.addEventListener("mousemove", (e: MouseEvent) => {
        if (!tt) return
        tt.innerHTML = html
        tt.style.left = e.clientX + 14 + "px"
        tt.style.top = e.clientY - 10 + "px"
        tt.style.opacity = "1"
      })
      el.addEventListener("mouseleave", () => {
        if (tt) tt.style.opacity = "0"
      })
    }

    // ---- histogram ----
    let opMax = 0
    for (let a = 0; a <= AGE_CAP; a++) if (freq[a] > opMax) opMax = freq[a]
    opMax = opMax || 1
    const H1 = 156

    // pipeline (build) — off-scale
    const hb = q(".rf-h-build")
    if (hb) {
      hb.innerHTML = ""
      const bc = document.createElement("div")
      bc.className = "bar-col"
      bc.innerHTML = '<div class="bar-val">' + fmtV(up) + "</div>"
      const bb = document.createElement("div")
      bb.className = "bar b-build"
      bb.dataset.cat = "build"
      bc.appendChild(bb)
      hb.appendChild(bc)
      t(() => { bb.style.height = "196px" }, 60)
      tip(bb, "<b>" + valU(up) + "</b><br>Upcoming (pipeline)")
    }

    const fill = (sel: string, lo: number, hi: number) => {
      const el = q(sel)
      if (!el) return
      el.innerHTML = ""
      for (let a = lo; a < hi; a++) {
        const col = document.createElement("div")
        col.className = "bar-col"
        const cat = catOfAge(a)
        const v = freq[a] || 0
        if (v > 0) col.insertAdjacentHTML("beforeend", '<div class="bar-lab">' + barLab(v) + "</div>")
        const b = document.createElement("div")
        b.className = "bar " + CLS[cat]
        b.dataset.cat = cat
        col.appendChild(b)
        el.appendChild(col)
        if (v > 0) {
          const h = Math.max((v / opMax) * H1, 1.5)
          t(() => { b.style.height = h + "px" }, 80 + a * 14)
          tip(b, "<b>" + valU(v) + "</b><br>Age " + a + " yr · " + CATLBL[cat])
        }
      }
    }
    fill(".rf-h-young", 0, youngEnd + 1)
    fill(".rf-h-mature", youngEnd + 1, eolStart)
    fill(".rf-h-eol", eolStart, AGE_CAP + 1)

    // milestone + axis inside young
    const nY = youngEnd + 1
    const ms = q(".rf-mstones")
    if (ms) {
      ms.innerHTML = ""
      if (refs.length) {
        const line = document.createElement("div")
        line.className = "mstone"
        const pos1 = Math.min(((refs[0] + 1) / nY) * 100, 100)
        line.style.left = pos1 + "%"
        line.innerHTML = "<span>1st refurb</span>"
        if (pos1 > 60) {
          const sp = line.querySelector<HTMLElement>("span")
          if (sp) { sp.style.left = "auto"; sp.style.right = "4px"; sp.style.textAlign = "right" }
        }
        ms.appendChild(line)
      }
    }
    const ax = q(".rf-young-axis")
    if (ax) {
      ax.innerHTML = ""
      const step = youngEnd <= 12 ? 3 : youngEnd <= 24 ? 5 : youngEnd <= 40 ? 10 : 15
      for (let yr = step; yr <= youngEnd; yr += step) {
        const s = document.createElement("span")
        s.className = "tick"
        s.style.left = ((yr + 0.5) / nY) * 100 + "%"
        s.textContent = String(yr)
        ax.appendChild(s)
      }
    }
    const axM = q(".rf-ax-mature")
    if (axM) axM.textContent = youngEnd + 1 + "–" + (eolStart - 1) + " yr"
    const axE = q(".rf-ax-eol")
    if (axE) axE.textContent = eolStart + " yr +"
    const ms2 = q(".rf-mstones2")
    if (ms2) {
      ms2.innerHTML = ""
      if (refs.length > 1) {
        const l2 = document.createElement("div")
        l2.className = "mstone"
        l2.style.left = "-1px"
        l2.innerHTML = "<span>2nd refurb</span>"
        ms2.appendChild(l2)
      }
    }

    // ---- branching young connectors ----
    const drawYoungConn = () => {
      const cell = q(".rf-youngConnCell")
      const svg = q<SVGSVGElement & HTMLElement>(".rf-youngConn")
      if (!cell || !svg) return
      const w = cell.clientWidth || 600
      const h = cell.clientHeight || 52
      svg.setAttribute("viewBox", "0 0 " + w + " " + h)
      const xOf = (a: number) => ((a + 0.5) / (youngEnd + 1)) * w
      const nearC = refs.map((r) => r - 0.5)
      const segsArr: number[][] = []
      let start = 0
      refs.forEach((r) => {
        const ws = r - 1
        if (ws > start) segsArr.push([start, ws])
        start = r + 1
      })
      if (start <= youngEnd) segsArr.push([start, youngEnd + 1])
      const proC = segsArr.map((s) => (s[0] + s[1]) / 2)
      const seg = (sources: number[], Tx: number, Ly: number, color: string) => {
        let p = ""
        sources.forEach((sx) => {
          p += '<path d="M ' + sx.toFixed(1) + " 1 L " + sx.toFixed(1) + " " + Ly + " L " + Tx.toFixed(1) + " " + Ly + '" fill="none" stroke="' + color + '" stroke-width="1.5"/>'
        })
        const tip2 = h - 1
        p += '<path d="M ' + Tx.toFixed(1) + " " + Ly + " L " + Tx.toFixed(1) + " " + (tip2 - 7).toFixed(1) + '" fill="none" stroke="' + color + '" stroke-width="2"/>'
        p += '<path d="M ' + (Tx - 5).toFixed(1) + " " + (tip2 - 8).toFixed(1) + " L " + (Tx + 5).toFixed(1) + " " + (tip2 - 8).toFixed(1) + " L " + Tx.toFixed(1) + " " + tip2.toFixed(1) + ' Z" fill="' + color + '"/>'
        return p
      }
      svg.innerHTML =
        seg(proC.map(xOf), w * 0.25, 15, "#FF6666") + seg(nearC.map(xOf), w * 0.75, 30, "#990000")
    }
    drawYoungConn()
    requestAnimationFrame(drawYoungConn)
    window.addEventListener("resize", drawYoungConn)

    // method footnote
    const foot = q(".rf-foot")
    if (foot) {
      foot.innerHTML =
        "<b>Method.</b> Young = ages 0–" + youngEnd + " (" + nRefurb + " refurbishment cycle" + (nRefurb > 1 ? "s" : "") +
        " of " + R + " yrs); approaching-refurb window = each refurbishment year and the year before it; Mature &amp; Ageing = ages " +
        (youngEnd + 1) + "–" + (eolStart - 1) + "; Nearing End-Of-Life = ages " + eolStart + "+. Useful life ~" + L +
        " yrs. Shares are of the total fleet (operating + pipeline) on the selected measure; the pipeline bar is shown off-scale."
    }

    // apply current highlight after rebuild
    applyHighlight(root, activeRef.current)

    return () => {
      timers.forEach((id) => window.clearTimeout(id))
      window.removeEventListener("resize", drawYoungConn)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sector, metric])

  // ---- highlight-only effect on active change ----
  useEffect(() => {
    const root = rootRef.current
    if (root) applyHighlight(root, active)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active])

  if (!D) {
    return <div style={{ color: "#767676", fontSize: 13 }}>No resilience-flow data for “{sector}”.</div>
  }

  const capLabel = "Capacity (" + D.capunit + ")"

  return (
    <div className="rflow" ref={rootRef}>
      <style>{CSS}</style>

      <div className="rf-topbar">
        <span className="rf-sectag">{sector}</span>
        <div className="rf-measure">
          <span className="rf-lab">Measure by</span>
          <div className="seg" role="group" aria-label="Measure by">
            <button data-m="plants" aria-pressed={metric === "plants"} onClick={() => setMetric("plants")}>
              Plant count
            </button>
            <button data-m="cap" aria-pressed={metric === "cap"} onClick={() => setMetric("cap")}>
              {capLabel}
            </button>
          </div>
        </div>
      </div>

      <div className="flow">
        {/* header caps */}
        <button className="cap build" data-key="build" onClick={() => select("build")}>Upcoming</button>
        <button className="cap young" data-key="proactive" onClick={() => select("proactive")}>Young</button>
        <button className="cap mature" data-key="targeted" onClick={() => select("targeted")}>Mature &amp; Ageing</button>
        <button className="cap eol" data-key="renew" onClick={() => select("renew")}>Nearing End-Of-Life</button>

        {/* descriptions */}
        <div className="desc build" data-key="build" onClick={() => select("build")}>
          In construction or yet to enter commercial service
        </div>
        <div className="desc youngdesc">
          <button className="dhalf far" data-key="proactive" onClick={() => select("proactive")}>
            <span>Years from a major refurbishment opportunity</span>
          </button>
          <button className="dhalf near" data-key="refurb" onClick={() => select("refurb")}>
            <span>Approaching a major refurbishment opportunity</span>
          </button>
        </div>
        <div className="desc mature" data-key="targeted" onClick={() => select("targeted")}>
          Beyond all major refurbishment opportunities
        </div>
        <div className="desc eol" data-key="renew" onClick={() => select("renew")}>
          Final stage of useful life
        </div>

        {/* histogram */}
        <div className="hist-bg" />
        <div className="hist build"><div className="bars rf-h-build" /><div className="axbreak" /></div>
        <div className="hist young"><div className="bars rf-h-young" /><div className="rf-mstones" /></div>
        <div className="hist mature"><div className="bars rf-h-mature" /><div className="rf-mstones2" /></div>
        <div className="hist eol"><div className="bars rf-h-eol" /></div>

        {/* axes */}
        <div className="axis build">pipeline</div>
        <div className="axis young rf-young-axis" />
        <div className="axis mature rf-ax-mature" />
        <div className="axis eol rf-ax-eol" />

        {/* connectors */}
        <div className="conn c1">
          <svg width="16" height="50" viewBox="0 0 16 50">
            <line x1="8" y1="0" x2="8" y2="42" stroke="#777776" strokeWidth="2" />
            <path d="M2 40 L8 49 L14 40 Z" fill="#777776" />
          </svg>
        </div>
        <div className="young-conn rf-youngConnCell">
          <svg className="rf-youngConn" />
        </div>
        <div className="conn c4">
          <svg width="16" height="50" viewBox="0 0 16 50">
            <line x1="8" y1="0" x2="8" y2="42" stroke="#926F98" strokeWidth="2" />
            <path d="M2 40 L8 49 L14 40 Z" fill="#926F98" />
          </svg>
        </div>
        <div className="conn c5">
          <svg width="16" height="50" viewBox="0 0 16 50">
            <line x1="8" y1="0" x2="8" y2="42" stroke="#5E4ADC" strokeWidth="2" />
            <path d="M2 40 L8 49 L14 40 Z" fill="#5E4ADC" />
          </svg>
        </div>

        {/* action cards */}
        <button className="cta build" data-key="build" onClick={() => select("build")}>
          <span className="badge build" data-badge="build">21<span className="u">%</span></span>
          <span className="cta-head">
            <svg className="cta-icon" viewBox="0 0 24 24" fill="none" stroke="#777776" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 21h18" /><path d="M5 21V8l7-5 7 5v13" /><path d="M9 21v-6h6v6" /></svg>
            <span className="cta-title">Build smart</span>
          </span>
          <span className="cta-sub">Embed resilience in <b>design phase</b></span>
        </button>
        <button className="cta proactive" data-key="proactive" onClick={() => select("proactive")}>
          <span className="badge proactive" data-badge="proactive">0<span className="u">%</span></span>
          <span className="cta-head">
            <svg className="cta-icon" viewBox="0 0 24 24" fill="none" stroke="#CC0000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M13 2 L4 14 h7 l-1 8 9-12 h-7 z" /></svg>
            <span className="cta-title">Proactive resilience</span>
          </span>
          <span className="cta-sub">Activate levers with <b>clear payback</b> with limited <b>business disruptions</b></span>
        </button>
        <button className="cta refurb" data-key="refurb" onClick={() => select("refurb")}>
          <span className="badge refurb" data-badge="refurb">0<span className="u">%</span></span>
          <span className="cta-head">
            <svg className="cta-icon" viewBox="0 0 24 24" fill="none" stroke="#990000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4l-6 6 2.6 2.6 6-6a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.1-2.1z" /></svg>
            <span className="cta-title">Resilient refurbishment</span>
          </span>
          <span className="cta-sub">Bundle <b>substantial</b> levers with <b>upcoming refurbishment</b> windows at marginal cost</span>
        </button>
        <button className="cta targeted" data-key="targeted" onClick={() => select("targeted")}>
          <span className="badge targeted" data-badge="targeted">0<span className="u">%</span></span>
          <span className="cta-head">
            <svg className="cta-icon" viewBox="0 0 24 24" fill="none" stroke="#926F98" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="4.5" /><circle cx="12" cy="12" r="1" /></svg>
            <span className="cta-title">Selective investment</span>
          </span>
          <span className="cta-sub">Selectively target levers with <b>rapid payback</b></span>
        </button>
        <button className="cta renew" data-key="renew" onClick={() => select("renew")}>
          <span className="badge renew" data-badge="renew">0<span className="u">%</span></span>
          <span className="cta-head">
            <svg className="cta-icon" viewBox="0 0 24 24" fill="none" stroke="#5E4ADC" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-3-6.7" /><path d="M21 4v5h-5" /></svg>
            <span className="cta-title">Renew decisively</span>
          </span>
          <span className="cta-sub"><b>Renew with resilience</b> or decommission based on future value</span>
        </button>
      </div>

      <p className="rf-foot" />
      <div className="rf-tt" />
    </div>
  )
}

/* Scoped styles — every selector is prefixed with .rflow so nothing leaks. */
const CSS = `
.rflow{--red1:#FF6666;--red2:#CC0000;--red3:#990000;--gray2:#A5A5A4;--gray3:#777776;--gray4:#343432;--purple2:#926F98;--violet2:#988FEC;--violet3:#5E4ADC;--xlight:#F9F9F9;--glight:#ECECEC;--gdark:#A3A3A3;--stroke:#D8D8D8;--txt-dark:#333333;--txt-reg:#717171;--txt-help:#767676;--txt-black:#000000;--on:#FFFFFF;--shadow:0 14px 42px 0 rgba(8,15,52,.06);font-family:Arial,Helvetica,sans-serif;color:var(--txt-dark);}
.rflow *{box-sizing:border-box;}
.rflow .rf-topbar{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:20px;flex-wrap:wrap;}
.rflow .rf-sectag{background:#121212;color:var(--on);font-size:13px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;padding:4px 16px;border-radius:2px;}
.rflow .rf-measure{display:flex;align-items:center;gap:8px;}
.rflow .rf-lab{font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--txt-help);}
.rflow .seg{display:inline-flex;border:1.5px solid var(--glight);border-radius:45px;overflow:hidden;}
.rflow .seg button{font-family:inherit;font-size:14px;font-weight:700;padding:9px 18px;border:0;background:#fff;color:var(--red2);cursor:pointer;min-height:42px;transition:.12s;}
.rflow .seg button+button{border-left:1.5px solid var(--glight);}
.rflow .seg button[aria-pressed="true"]{background:var(--red2);color:var(--on);}
.rflow .seg button:hover:not([aria-pressed="true"]){background:var(--xlight);}

.rflow .flow{display:grid;grid-template-columns:repeat(5,1fr);grid-template-rows:auto auto 228px 20px 52px auto;column-gap:2px;}
.rflow .cap{color:var(--on);font-weight:700;font-size:16px;line-height:20px;text-align:center;padding:8px;border-radius:3px 3px 0 0;grid-row:1;border:0;font-family:inherit;cursor:pointer;transition:opacity .18s;}
.rflow .cap.build{background:var(--gray3);grid-column:1;}
.rflow .cap.young{background:var(--red2);grid-column:2/4;}
.rflow .cap.mature{background:var(--purple2);grid-column:4;}
.rflow .cap.eol{background:var(--violet3);grid-column:5;}
.rflow .desc{color:var(--on);font-size:12px;line-height:15px;font-style:italic;text-align:center;padding:8px;border-radius:0 0 3px 3px;grid-row:2;min-height:52px;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:opacity .18s;}
.rflow .desc:hover{opacity:.88;}
.rflow .desc.build{background:var(--gray3);grid-column:1;}
.rflow .desc.mature{background:var(--purple2);grid-column:4;}
.rflow .desc.eol{background:var(--violet3);grid-column:5;}
.rflow .desc.youngdesc{grid-column:2/4;padding:0;cursor:default;align-items:stretch;background:var(--red2);border-radius:0 0 3px 3px;overflow:hidden;}
.rflow .desc.youngdesc:hover{opacity:1;}
.rflow .dhalf{flex:1;display:flex;align-items:center;justify-content:center;text-align:center;font-family:inherit;font-style:italic;font-size:12px;line-height:15px;color:var(--on);background:none;border:0;cursor:pointer;padding:8px;transition:background .18s;text-shadow:0 1px 1px rgba(0,0,0,.22);}
.rflow .dhalf.far{border-bottom:4px solid var(--red1);}
.rflow .dhalf.near{border-bottom:4px solid var(--red3);box-shadow:inset 1.5px 0 0 rgba(255,255,255,.5);}
.rflow .dhalf:hover{background:rgba(255,255,255,.10);}

.rflow .hist-bg{grid-column:1/6;grid-row:3;background:var(--xlight);border-radius:0 0 3px 3px;}
.rflow .hist{grid-row:3;position:relative;z-index:1;padding:26px 4px 0;}
.rflow .hist.build{grid-column:1;}.rflow .hist.young{grid-column:2/4;}.rflow .hist.mature{grid-column:4;}.rflow .hist.eol{grid-column:5;}
.rflow .hist .bars{position:absolute;inset:26px 0 0;display:flex;align-items:flex-end;gap:2px;}
.rflow .hist.build .bars{justify-content:center;}
.rflow .bar-col{flex:1 1 0;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%;position:relative;}
.rflow .hist.build .bar-col{flex:0 0 52%;}
.rflow .bar{width:100%;border-radius:2px 2px 0 0;height:0;transition:height .5s cubic-bezier(.2,.7,.2,1),opacity .25s;}
.rflow .b-build{background:var(--gray2);background-image:repeating-linear-gradient(45deg,transparent,transparent 3px,rgba(255,255,255,.7) 3px,rgba(255,255,255,.7) 5px);}
.rflow .b-proactive{background:var(--red1);}
.rflow .b-refurb{background:var(--red3);}
.rflow .b-targeted{background:var(--purple2);}
.rflow .b-renew{background:var(--violet2);}
.rflow .bar.dim{opacity:.15;}
.rflow .bar-lab{font-size:9px;line-height:10px;font-weight:700;color:var(--txt-dark);white-space:nowrap;height:10px;margin-bottom:2px;}
.rflow .bar-col.dim .bar-lab,.rflow .bar-col.dim .bar-val{opacity:.2;}
.rflow .bar-val{font-size:10px;font-weight:700;color:var(--txt-dark);white-space:nowrap;margin-bottom:2px;}
.rflow .axbreak{position:absolute;left:-2px;right:-2px;bottom:14px;height:8px;background:var(--xlight);border-top:1.5px solid var(--gdark);border-bottom:1.5px solid var(--gdark);transform:skewY(-6deg);}
.rflow .mstone{position:absolute;top:0;bottom:0;border-left:1px dashed var(--gray3);}
.rflow .mstone span{position:absolute;top:2px;left:4px;font-size:10px;font-weight:700;color:var(--txt-help);white-space:nowrap;}

.rflow .axis{grid-row:4;position:relative;font-size:11px;color:var(--txt-help);}
.rflow .axis.build{grid-column:1;text-align:center;}
.rflow .axis.young{grid-column:2/4;}.rflow .axis.mature{grid-column:4;text-align:center;}.rflow .axis.eol{grid-column:5;text-align:center;}
.rflow .axis .tick{position:absolute;transform:translateX(-50%);top:0;}

.rflow .conn{grid-row:5;display:flex;justify-content:center;align-items:flex-start;}
.rflow .conn.c1{grid-column:1;}.rflow .conn.c4{grid-column:4;}.rflow .conn.c5{grid-column:5;}
.rflow .young-conn{grid-row:5;grid-column:2/4;position:relative;}
.rflow .rf-youngConn{display:block;width:100%;height:100%;overflow:visible;}

.rflow .cta{grid-row:6;position:relative;display:flex;flex-direction:column;text-align:left;cursor:pointer;background:#fff;border:1px solid var(--stroke);border-top:4px solid var(--gray3);border-radius:4px;padding:16px;font-family:inherit;width:100%;transition:box-shadow .18s,transform .18s,border-color .18s;}
.rflow .cta.build{grid-column:1;}.rflow .cta.proactive{grid-column:2;}.rflow .cta.refurb{grid-column:3;}.rflow .cta.targeted{grid-column:4;}.rflow .cta.renew{grid-column:5;}
.rflow .cta:hover{box-shadow:var(--shadow);transform:translateY(-2px);}
.rflow .cta.active{box-shadow:var(--shadow);}
.rflow .cta.proactive{border-top-color:var(--red1);}
.rflow .cta.refurb{border-top-color:var(--red3);}
.rflow .cta.targeted{border-top-color:var(--purple2);}
.rflow .cta.renew{border-top-color:var(--violet3);}
.rflow .cta.active.build{border-color:var(--gray3);}
.rflow .cta.active.proactive{border-color:var(--red1);}
.rflow .cta.active.refurb{border-color:var(--red3);}
.rflow .cta.active.targeted{border-color:var(--purple2);}
.rflow .cta.active.renew{border-color:var(--violet3);}
.rflow .cta-head{display:flex;align-items:center;gap:8px;}
.rflow .cta-icon{flex:0 0 auto;width:22px;height:22px;}
.rflow .cta-title{font-size:16px;line-height:19px;font-weight:700;color:var(--txt-black);}
.rflow .cta-sub{font-size:12px;line-height:16px;color:var(--txt-reg);margin-top:8px;}
.rflow .cta-sub b{color:var(--txt-black);font-weight:700;}
.rflow .badge{position:absolute;top:-13px;right:16px;min-width:46px;text-align:center;background:#fff;border:1px solid var(--stroke);border-radius:999px;padding:2px 8px;font-weight:700;font-size:15px;box-shadow:var(--shadow);}
.rflow .badge .u{font-size:10px;}
.rflow .badge.build{color:var(--gray4);}
.rflow .badge.proactive{color:var(--red2);border-color:var(--red1);}
.rflow .badge.refurb{color:var(--red3);border-color:var(--red3);}
.rflow .badge.targeted{color:var(--purple2);border-color:var(--purple2);}
.rflow .badge.renew{color:var(--violet3);border-color:var(--violet3);}

.rflow .rf-foot{margin-top:32px;font-size:11px;color:var(--txt-help);line-height:16px;border-top:1px solid var(--glight);padding-top:16px;}
.rflow .rf-tt{position:fixed;pointer-events:none;z-index:20;opacity:0;background:#121212;color:var(--on);font-size:12px;line-height:16px;padding:8px 16px;border-radius:4px;transition:opacity .12s;white-space:nowrap;}
.rflow .rf-tt b{font-size:14px;}
`
