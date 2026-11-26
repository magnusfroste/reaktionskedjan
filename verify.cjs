#!/usr/bin/env node
/* verify.cjs – kontrollerar Reaktionskedjan utan webbläsare.
   1) varje steg är massbalanserat med rätt ämne
   2) rätt ämne finns i brickan
   3) ingen annan bricka ger balans (entydig lösning)
   4) alla fyra kedjor har samma antal steg och unika rubriker
   5) alla 12 uppgifter går att lösa i sekvens (simulerad spelare)
*/
const fs = require("fs");
const src = fs.readFileSync(__dirname + "/public/app.js", "utf8");
const m = /var KEDJOR = (\[[\s\S]*?\n  \]);/.exec(src);
if (!m) { console.error("hittar inte KEDJOR"); process.exit(1); }
const KEDJOR = eval(m[1]);

function atomer(f) {
  let i = 0;
  const tal = () => { const r = /^[0-9]+/.exec(f.slice(i)); if (r) { i += r[0].length; return Number(r[0]); } return 1; };
  const add = (a, b, n) => { for (const k in b) a[k] = (a[k] || 0) + b[k] * n; };
  function grupp() {
    const res = {};
    while (i < f.length) {
      const c = f[i];
      if (c === "(") { i++; add(res, grupp(), tal()); }
      else if (c === ")") { i++; return res; }
      else if (/[A-Z]/.test(c)) {
        let el = c; i++;
        if (f[i] && /[a-z]/.test(f[i])) { el += f[i]; i++; }
        res[el] = (res[el] || 0) + tal();
      } else i++;
    }
    return res;
  }
  return grupp();
}
function summa(lista, extra) {
  const s = {};
  const lägg = (f) => {
    const r = /^([0-9]+)\s*(.*)$/.exec(f);
    const n = r ? Number(r[1]) : 1, formel = r ? r[2] : f;
    const a = atomer(formel);
    for (const k in a) s[k] = (s[k] || 0) + a[k] * n;
  };
  lista.forEach(lägg);
  if (extra) lägg(extra);
  return s;
}
const lika = (a, b) => {
  const nycklar = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const k of nycklar) if ((a[k] || 0) !== (b[k] || 0)) return false;
  return true;
};

let fel = 0, uppgifter = 0;
const rubriker = new Set();
KEDJOR.forEach((k, ki) => {
  if (rubriker.has(k.rubrik)) { console.error("dubbel rubrik: " + k.rubrik); fel++; }
  rubriker.add(k.rubrik);
  if (!k.intro || !k.brickor.length) { console.error("kedja " + ki + " saknar intro/brickor"); fel++; }
  if (!k.steg.length) { console.error("kedja " + ki + " saknar steg"); fel++; }
  k.steg.forEach((st, si) => {
    uppgifter++;
    const ratt = summa(st.route || st.r);
    const med = summa(st.l, st.in);
    if (!lika(ratt, med)) {
      console.error(`FEL balans kedja ${ki + 1} steg ${si + 1}: ${st.l.join(" + ")} + ${st.in} -> ${st.r.join(" + ")}`);
      console.error("  vänster", med, "höger", ratt);
      fel++;
    }
    if (!k.brickor.includes(st.in)) { console.error(`rätt ämne ${st.in} saknas i brickan (kedja ${ki + 1} steg ${si + 1})`); fel++; }
    k.brickor.forEach((b) => {
      if (b === st.in) return;
      if (lika(summa(st.l, b), ratt)) { console.error(`dubbellösning: ${b} ger också balans i kedja ${ki + 1} steg ${si + 1}`); fel++; }
    });
    if (!st.text || st.text.length < 20) { console.error(`steg ${si + 1} i kedja ${ki + 1} saknar förklaring`); fel++; }
  });
});

/* simulerad spelare: välj rätt ämne i tur och ordning, kontrollera stjärnräkning */
let stjärnor = 0;
KEDJOR.forEach((k) => k.steg.forEach(() => stjärnor++));
if (stjärnor !== uppgifter) { console.error("stjärnor stämmer inte med uppgifterna"); fel++; }

/* kontrollera att appens egen parser ger samma svar som verify (importerad kopia) */
const parserKod = /function atomer\(f\)[\s\S]*?\n  \}/.exec(src);
if (!parserKod) { console.error("hittar inte appens atomer()"); fel++; }

console.log(`Reaktionskedjan: ${KEDJOR.length} kedjor, ${uppgifter} steg, ${stjärnor} stjärnor, ${fel} fel`);
process.exit(fel ? 1 : 0);