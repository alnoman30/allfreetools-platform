export interface PrintCard {
  title: string;
  /** "Name: Dana", "Week of: July 6". Empty ones are left out. */
  facts: readonly (readonly [string, string])[];
  heads: readonly string[];
  rows: readonly (readonly string[])[];
  sums: readonly (readonly [string, string])[];
  /** Lines to sign on. */
  sign?: readonly string[];
  /** All columns but the first two hold numbers, so they line up on the right. */
  numbers?: boolean;
}

const safe = (text: string) => text.replace(/[&<>"]/g, (sign) => `&#${sign.charCodeAt(0)};`);

/** A plain page with only the card on it. */
export const cardPage = ({ title, facts, heads, rows, sums, sign, numbers }: PrintCard) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${safe(title)}</title><style>
@page{margin:18mm}
body{font:14px/1.5 Archivo,Arial,sans-serif;color:#0a2e2d;margin:0}
h1{font-size:24px;margin:0 0 12px}
.facts{display:flex;flex-wrap:wrap;gap:4px 32px;margin:0 0 20px}
table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}
th,td{padding:9px 8px;border-bottom:1px solid #b4c3c1;text-align:left}
th{font-size:12px;border-bottom:2px solid #0a2e2d}
th:last-child,td:last-child{text-align:right}
${numbers ? "table:not(.sums) :is(th,td):nth-child(n+3){text-align:right}td,th{padding:5px 8px}tr{break-inside:avoid}" : ""}
.sums{width:50%;margin:20px 0 0 auto}
.sums tr:first-child td{font-weight:700}
.sign{display:flex;gap:40px;margin-top:64px}
.sign p{flex:1;border-top:1px solid #0a2e2d;padding-top:6px;margin:0;font-size:12px}
</style></head><body><h1>${safe(title)}</h1>
<div class="facts">${facts.filter(([, value]) => value).map(([name, value]) => `<span>${safe(name)}: <b>${safe(value)}</b></span>`).join("")}</div>
<table><thead><tr>${heads.map((head) => `<th>${safe(head)}</th>`).join("")}</tr></thead><tbody>${rows.map((row) => `<tr>${row.map((text) => `<td>${safe(text)}</td>`).join("")}</tr>`).join("")}</tbody></table>
<table class="sums"><tbody>${sums.map(([name, value]) => `<tr><td>${safe(name)}</td><td>${safe(value)}</td></tr>`).join("")}</tbody></table>
${sign ? `<div class="sign">${sign.map((name) => `<p>${safe(name)}</p>`).join("")}</div>` : ""}</body></html>`;

/** Prints the card from a frame of its own, so the rest of the site stays off the paper. */
export function printCard(card: PrintCard) {
  document.getElementById("print-card")?.remove();
  const frame = document.createElement("iframe");
  frame.id = "print-card";
  frame.title = card.title;
  frame.setAttribute("aria-hidden", "true");
  frame.tabIndex = -1;
  frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
  frame.srcdoc = cardPage(card);
  frame.onload = () => {
    frame.contentWindow?.focus();
    frame.contentWindow?.print();
  };
  document.body.append(frame);
}
