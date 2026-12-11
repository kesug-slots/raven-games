"use strict";
function asNumber(value, fallback = 0) { const n = Number(value); return Number.isFinite(n) ? n : fallback; }
function clamp(value, min, max) { return Math.min(asNumber(max), Math.max(asNumber(min), asNumber(value))); }
function unique(values) { const seen = new Set(); return (Array.isArray(values) ? values : []).filter(v => { const key = String(v); if (seen.has(key)) return false; seen.add(key); return true; }); }
function evaluate(action, input, options) {
  const n = k => asNumber(input[k], asNumber(options[k]));
  switch (action) {
    case "add": return n("left") + n("right");
    case "subtract": return n("left") - n("right");
    case "multiply": return n("value") * n("factor");
    case "clamp": return clamp(n("value"), n("min"), n("max"));
    case "percentOf": return n("base") * n("percent") / 100;
    case "ratio": return n("denominator") === 0 ? 0 : n("numerator") / n("denominator");
    case "costGrowth": return n("base") * Math.pow(n("growth"), Math.max(0, n("level")));
    case "canAfford": return n("balance") >= n("cost");
    case "progress": return n("target") <= 0 ? 0 : clamp(n("value") / n("target") * 100, 0, 100);
    case "sum": return (Array.isArray(input.values) ? input.values : []).reduce((a, b) => a + asNumber(b), 0);
    case "average": { const a = Array.isArray(input.values) ? input.values.map(v => asNumber(v)) : []; return a.length ? a.reduce((x,y)=>x+y,0)/a.length : 0; }
    case "unique": return unique(input.values);
    case "cooldown": return Math.max(0, n("deadline") - n("now"));
    case "rate": return n("duration") <= 0 ? 0 : n("amount") / n("duration");
    case "merge": return Object.assign({}, input.base && typeof input.base === "object" ? input.base : {}, input.patch && typeof input.patch === "object" ? input.patch : {});
    case "toggle": return !Boolean(input.value);
    case "required": return (Array.isArray(input.fields) ? input.fields : []).every(k => input.record && input.record[k] !== undefined && input.record[k] !== null && input.record[k] !== "");
    case "max": return Math.min(n("limit"), n("value"));
    case "round": { const p = Math.pow(10, Math.max(0, Math.min(8, n("precision")))); return Math.round(n("value") * p) / p; }
    case "normalizeText": return String(input.value ?? "").trim().toLowerCase().replace(/\s+/g, " ");
    case "count": return Array.isArray(input.values) ? input.values.length : 0;
    case "sortNumbers": return (Array.isArray(input.values) ? input.values : []).map(v=>asNumber(v)).sort((a,b)=>a-b);
    case "selectFirst": return (Array.isArray(input.values) ? input.values : []).find(v => v !== undefined && v !== null) ?? null;
    case "all": return (Array.isArray(input.values) ? input.values : []).every(Boolean);
    case "any": return (Array.isArray(input.values) ? input.values : []).some(Boolean);
    case "difference": return Math.abs(n("left") - n("right"));
    case "increment": return n("value") + n("step");
    case "decrement": return Math.max(0, n("value") - n("step"));
    case "sortBy": { const field = String(options.field || "value"); return (Array.isArray(input.values) ? input.values.slice() : []).sort((a,b)=>asNumber(a && a[field])-asNumber(b && b[field])); }
    case "window": { const total=Math.max(0,n("total")), start=Math.min(total,Math.max(0,n("start"))), size=Math.max(0,n("size")); return {start,end:Math.min(total,start+size),total}; }
    case "sanitizeKey": return String(input.value ?? "").trim().toLowerCase().replace(/[^a-z0-9._-]+/g,"-").replace(/^-+|-+$/g,"");
    case "enabled": return Boolean(input.enabled) && !Boolean(input.blocked);
    case "checksum": return String(input.value ?? "").split("").reduce((s,c)=>(s+c.charCodeAt(0))>>>0,0);
    case "equalTokens": return String(input.left ?? "") === String(input.right ?? "");
    case "redact": { const record=Object.assign({},input.record||{}); (Array.isArray(input.fields)?input.fields:[]).forEach(k=>{delete record[k];}); return record; }
    default: throw new Error("Unknown GoldCoin source module operation: " + action);
  }
}
function equal(a,b) { return JSON.stringify(a) === JSON.stringify(b); }
function createFeatureModule(spec) {
  if (!spec || !spec.id || !spec.action) throw new TypeError("Module id and action are required");
  const options = Object.freeze(Object.assign({}, spec.options || {}));
  const api = {
    id: spec.id,
    group: spec.group,
    title: spec.title,
    description: spec.description,
    action: spec.action,
    evaluate(input = {}) { return evaluate(spec.action, input || {}, options); },
    selfTest() { try { return equal(this.evaluate(spec.test.input), spec.test.expected); } catch (_) { return false; } }
  };
  return Object.freeze(api);
}
module.exports = { createFeatureModule, evaluate };
