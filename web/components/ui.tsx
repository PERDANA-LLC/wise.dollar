"use client";
import { useEffect, useState } from "react";
import { usePlan } from "./PlanProvider";
import { short, type Comparison, pathInfo } from "@/lib/engine";

/** Number box that keeps what you type and saves valid numbers. */
export function Num({ label, value, onChange, pre, post, width, help }:
  { label: string; value: number; onChange: (v: number) => void; pre?: string; post?: string; width?: number; help?: string }) {
  const [text, setText] = useState(String(value));
  useEffect(() => { if (Number(text) !== value) setText(String(Math.round(value * 100) / 100)); }, [value]); // eslint-disable-line
  return (
    <label className="field" title={help}>
      <span className="l">{label}</span>
      {pre && <em>{pre}</em>}
      <input inputMode="decimal" value={text} style={width ? { width } : undefined}
        onChange={(e) => { setText(e.target.value); const v = parseFloat(e.target.value.replace(/[$,]/g, "")); if (!Number.isNaN(v)) onChange(v); }} />
      {post && <em>{post}</em>}
    </label>
  );
}

export function Stat({ label, value, color, note, href }: { label: string; value: string; color?: string; note?: string; href?: string }) {
  const inner = <><small>{label}</small><b>{value}</b>{note && <i>{note}</i>}</>;
  const style = color ? ({ ["--c" as string]: color } as React.CSSProperties) : undefined;
  return href ? <a className="stat" href={href} style={style}>{inner}</a> : <div className="stat" style={style}>{inner}</div>;
}

export function Verses({ list, note }: { list: { ref: string; text: string }[]; note?: string }) {
  const { i } = usePlan();
  if (!i.stewardship) return null;
  return (
    <div className="vcard">
      {list.map((v) => <p key={v.ref}>📖 <em>“{v.text}”</em> <b>{v.ref} (KJV)</b></p>)}
      {note && <p className="muted">Steward's note: {note}</p>}
    </div>
  );
}

/** Net worth over time, one line per path (plain SVG, no chart library). */
export function NetWorthChart({ c, marker }: { c: Comparison; marker?: number }) {
  if (!c.results.length) return null;
  const W = 900, H = 320, L = 64, R = 14, T = 10, B = 28;
  const years = c.results[0].points.length - 1;
  const all = c.results.flatMap((r) => r.points.map((p) => p.netWorth));
  const min = Math.min(0, ...all), max = Math.max(...all);
  const step = niceStep((max - min) / 4);
  const lo = Math.floor(min / step) * step, hi = Math.ceil(max / step) * step;
  const x = (y: number) => L + (y / years) * (W - L - R);
  const y = (v: number) => T + (1 - (v - lo) / (hi - lo || 1)) * (H - T - B);
  const ticks: number[] = []; for (let v = lo; v <= hi + 1; v += step) ticks.push(v);
  const xt: number[] = []; for (let k = 0; k <= years; k += years > 20 ? 5 : years > 10 ? 2 : 1) xt.push(k);
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="chart" role="img" aria-label="Net worth over time for each path">
        <g className="grid">{ticks.map((v) => <g key={v}><line x1={L} x2={W - R} y1={y(v)} y2={y(v)} /><text x={L - 8} y={y(v) + 4} textAnchor="end">{short(v)}</text></g>)}</g>
        {xt.map((k) => <text key={k} x={x(k)} y={H - 8} textAnchor="middle">{k}</text>)}
        {marker !== undefined && <line x1={x(marker)} x2={x(marker)} y1={T} y2={H - B} stroke="currentColor" strokeDasharray="4 4" opacity={0.5} />}
        {c.results.map((r) => (
          <polyline key={r.path} fill="none" stroke={pathInfo(r.path).color} strokeWidth={2.5}
            points={r.points.map((p) => `${x(p.year)},${y(p.netWorth)}`).join(" ")} />
        ))}
      </svg>
      <div className="legend">
        {c.results.map((r) => <span key={r.path}><span className="dot" style={{ background: pathInfo(r.path).color }} />{pathInfo(r.path).letter}. {pathInfo(r.path).name}</span>)}
        <span className="muted">· years from now</span>
      </div>
    </div>
  );
}

function niceStep(raw: number) {
  if (raw <= 0) return 1;
  const p = Math.pow(10, Math.floor(Math.log10(raw)));
  const f = raw / p;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p;
}

export function Disclaimer() {
  return <p className="muted" style={{ fontSize: 14, marginTop: 24 }}>Education and scenario planning only, not financial, tax or legal advice. Rates are from December 2026 web sources (see Rates & assumptions); recheck before deciding.</p>;
}

/** A bare number box (no label) that lets you clear it while typing. */
export function NumBox({ value, onChange, style }: { value: number; onChange: (v: number) => void; style?: React.CSSProperties }) {
  const [text, setText] = useState(String(value));
  useEffect(() => { if (Number(text) !== value) setText(String(value)); }, [value]); // eslint-disable-line
  return <input inputMode="decimal" aria-label="Extra each month" value={text} style={style}
    onChange={(e) => { setText(e.target.value); const v = parseFloat(e.target.value.replace(/[$,]/g, "")); if (!Number.isNaN(v)) onChange(v); }} />;
}
