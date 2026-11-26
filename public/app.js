/* Reaktionskedjan – kemiska reaktioner i flera led. Kemi åk 7–9. Inga beroenden. */
(function () {
  "use strict";

  /* ---------------- Data ----------------
     Varje steg: l = vänster led (formler), in = det som fattas, r = höger led.
     Allt massbalanskontrolleras av verify.cjs innan publicering. */
  var KEDJOR = [
    {
      rubrik: "Svavel i luften",
      intro: "Kedja 1: svavel i luften. Fyll i det som fattas i varje steg.",
      brickor: ["O2", "H2O", "CO2", "HCl"],
      steg: [
        { l: ["S"], in: "O2", r: ["SO2"], text: "Svavel brinner i luft och bildar svaveldioxid – gasen som luktar stickande." },
        { l: ["2 SO2"], in: "O2", r: ["2 SO3"], text: "Med en katalysator tar svaveldioxiden upp mer syre och blir svaveltrioxid." },
        { l: ["SO3"], in: "H2O", r: ["H2SO4"], text: "Svaveltrioxid och vatten bildar svavelsyra – den starka syran i surt regn." }
      ]
    },
    {
      rubrik: "Kväveoxider",
      intro: "Kedja 2: kväveoxider från trafiken. Fyll i det som fattas.",
      brickor: ["O2", "H2O", "CO2", "NaOH"],
      steg: [
        { l: ["N2"], in: "O2", r: ["2 NO"], text: "Vid hög temperatur i en motor förenas kväve och syre till kväveoxid." },
        { l: ["2 NO"], in: "O2", r: ["2 NO2"], text: "Kväveoxiden tar upp mer syre och blir brun kvävedioxid." },
        { l: ["3 NO2"], in: "H2O", r: ["2 HNO3", "NO"], text: "Kvävedioxid och vatten bildar salpetersyra – också den i surt regn." }
      ]
    },
    {
      rubrik: "Kalk i sjön",
      intro: "Kedja 3: surt regn möter kalk. Fyll i det som fattas.",
      brickor: ["H2SO4", "H2O", "CaCO3", "NaCl"],
      steg: [
        { l: ["CaCO3"], in: "H2SO4", r: ["CaSO4", "CO2", "H2O"], text: "Kalksten möter svavelsyra: det bildas gips, koldioxid och vatten." },
        { l: ["CO2"], in: "H2O", r: ["H2CO3"], text: "Koldioxid löser sig i vatten och bildar kolsyra." },
        { l: ["H2CO3"], in: "CaCO3", r: ["Ca(HCO3)2"], text: "Kolsyra löser upp kalksten till kalciumvätekarbonat – så kan kalk följa med vattnet bort." }
      ]
    },
    {
      rubrik: "Blandade led",
      intro: "Sista kedjan: tre led från tre olika sammanhang.",
      brickor: ["O2", "H2O", "H2SO4", "CaCO3"],
      steg: [
        { l: ["S"], in: "O2", r: ["SO2"], text: "Svavel brinner i luft och bildar svaveldioxid." },
        { l: ["2 NO"], in: "O2", r: ["2 NO2"], text: "Kväveoxiden tar upp mer syre och blir kvävedioxid." },
        { l: ["CaCO3"], in: "H2SO4", r: ["CaSO4", "CO2", "H2O"], text: "Kalksten och svavelsyra ger gips, koldioxid och vatten." }
      ]
    }
  ];

  var NAMN = { H: "väte", O: "syre", S: "svavel", C: "kol", N: "kväve", Ca: "kalcium", Cl: "klor", Na: "natrium", Fe: "järn" };
  var SIFFRA = ["noll", "ett", "två", "tre", "fyra", "fem", "sex", "sju", "åtta", "nio", "tio", "elva", "tolv"];

  /* ---------------- Atomräkning (samma parser som verify.cjs) ---------------- */
  function atomer(f) {
    var i = 0;
    function tal() { var m = /^[0-9]+/.exec(f.slice(i)); if (m) { i += m[0].length; return Number(m[0]); } return 1; }
    function add(a, b, n) { for (var k in b) a[k] = (a[k] || 0) + b[k] * n; }
    function grupp() {
      var res = {};
      while (i < f.length) {
        var c = f[i];
        if (c === "(") { i++; add(res, grupp(), tal()); }
        else if (c === ")") { i++; return res; }
        else if (/[A-Z]/.test(c)) {
          var el = c; i++;
          if (f[i] && /[a-z]/.test(f[i])) { el += f[i]; i++; }
          res[el] = (res[el] || 0) + tal();
        } else { i++; }
      }
      return res;
    }
    return grupp();
  }
  function summa(lista) {
    var s = {};
    lista.forEach(function (f) {
      var m = /^([0-9]+)\s*(.*)$/.exec(f);
      var n = m ? Number(m[1]) : 1, formel = m ? m[2] : f;
      var at = atomer(formel);
      for (var k in at) s[k] = (s[k] || 0) + at[k] * n;
    });
    return s;
  }
  function saknas(steg) {
    var l = summa(steg.l), r = summa(steg.r), d = {};
    Object.keys(r).forEach(function (k) { d[k] = (r[k] || 0) - (l[k] || 0); });
    Object.keys(l).forEach(function (k) { if (!(k in d)) d[k] = -l[k]; });
    return d;
  }

  /* ---------------- Kotten ---------------- */
  var KF = "#b8189a"; /* byts nedan mot appens färger */
  function kotten(svg, lage) {
    var oga = lage === "glad" ? 1 : 0.8;
    svg.innerHTML =
      '<g>' +
      '<ellipse cx="20" cy="26" rx="12" ry="11" fill="#b07d4b"/>' +
      '<path d="M8 20 Q5 10 12 6 Q14 14 16 16 Z" fill="#8a5f36"/>' +
      '<path d="M32 20 Q35 10 28 6 Q26 14 24 16 Z" fill="#8a5f36"/>' +
      '<path d="M20 6 Q22 1 26 2 Q23 5 23 8 Z" fill="#5f8f3e"/>' +
      '<circle cx="15.5" cy="24" r="2.6" fill="#2b2118"/>' +
      '<circle cx="24.5" cy="24" r="2.6" fill="#2b2118"/>' +
      '<circle cx="16.3" cy="23.2" r="' + oga + '" fill="#fff"/>' +
      '<circle cx="25.3" cy="23.2" r="' + oga + '" fill="#fff"/>' +
      '<path d="M16 31 Q20 ' + (lage === "glad" ? "35 24 31" : "32 24 32") + '" stroke="#2b2118" stroke-width="1.6" fill="none" stroke-linecap="round"/>' +
      '</g>';
  }

  /* ---------------- Ljud ---------------- */
  var AC = null, ljudPa = true;
  function ton(frek, ms, typ) {
    if (!ljudPa) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      var o = AC.createOscillator(), g = AC.createGain();
      o.type = typ || "sine"; o.frequency.value = frek;
      g.gain.value = 0.06; o.connect(g); g.connect(AC.destination);
      o.start(); g.gain.exponentialRampToValueAtTime(0.001, AC.currentTime + ms / 1000);
      o.stop(AC.currentTime + ms / 1000 + 0.02);
    } catch (e) {}
  }
  function säg(text) {
    if (!ljudPa) return;
    try {
      if (window.__rost) { var a = window.__rost(text); if (a) return; }
      if ("speechSynthesis" in window) {
        var u = new SpeechSynthesisUtterance(text);
        u.lang = "sv-SE"; u.rate = 0.95;
        window.speechSynthesis.cancel(); window.speechSynthesis.speak(u);
      }
    } catch (e) {}
  }
  function kottenEvent(n) { try { window.skolappar && window.skolappar.event(n); } catch (e) {} }

  /* ---------------- Tillstånd ---------------- */
  var S = { niva: 0, steg: 0, stjarnor: 0, val: null, svar: {}, fel: 0, klar: false, lage: "start" };
  var $ = function (s) { return document.querySelector(s); };

  function formelHTML(f) {
    return f.replace(/\s+/g, " ").replace(/([A-Za-z\)])([0-9]+)/g, "$1<sub>$2</sub>");
  }

  function ritaKedja() {
    var k = KEDJOR[S.niva], board = $("#brada");
    board.innerHTML = "";
    k.steg.forEach(function (st, i) {
      var d = document.createElement("div");
      d.className = "steg" + (i === S.steg ? " aktiv" : "") + (S.svar[i] ? " fylld" : "");
      d.setAttribute("data-steg", i);
      var v = st.l.map(function (f) { return '<span class="amne">' + formelHTML(f) + "</span>"; }).join('<span class="op">+</span>');
      var h = st.r.map(function (f) { return '<span class="amne">' + formelHTML(f) + "</span>"; }).join('<span class="op">+</span>');
      d.innerHTML =
        '<div class="steg-nr">' + (i + 1) + "</div>" +
        '<div class="likning">' + v + '<span class="op">+</span>' +
        '<button class="lucka" data-slot="' + i + '" aria-label="Steg ' + (i + 1) + ': vad ska in?">' +
        (S.svar[i] ? formelHTML(S.svar[i]) : "?") + "</button>" +
        '<span class="pil" aria-hidden="true">→</span>' + h + "</div>" +
        '<p class="forkl" ' + (S.svar[i] ? "" : "hidden") + '>' + st.text + "</p>";
      board.appendChild(d);
    });
    $("#kraft").disabled = Object.keys(S.svar).length < k.steg.length;
  }

  function ritaBrickor() {
    var k = KEDJOR[S.niva], tray = $("#bricka");
    tray.innerHTML = "";
    k.brickor.forEach(function (f) {
      var b = document.createElement("button");
      b.className = "bricka" + (S.val === f ? " vald" : "");
      b.setAttribute("data-amne", f);
      b.setAttribute("aria-label", "Välj " + f);
      b.innerHTML = formelHTML(f);
      b.addEventListener("click", function () { välj(f); });
      tray.appendChild(b);
    });
  }

  function välj(f) {
    if (S.klar) return;
    S.val = S.val === f ? null : f;
    ritaBrickor();
    if (S.val) ton(660, 90, "triangle");
  }

  function sätt(i) {
    if (S.klar) return;
    if (!S.val) { säg("Välj ett ämne i brickan först."); return; }
    S.svar[i] = S.val;
    S.val = null;
    ton(520, 90, "sine");
    ritaKedja(); ritaBrickor();
    var tom = KEDJOR[S.niva].steg.length > Object.keys(S.svar).length;
    if (!tom) säg("Tryck på Kör kedjan.");
  }

  function felText(diff) {
    var delar = [];
    Object.keys(diff).forEach(function (k) {
      var n = diff[k];
      if (n > 0) delar.push(SIFFRA[n] + " " + (NAMN[k] || k));
      else if (n < 0) delar.push("för mycket " + (NAMN[k] || k));
    });
    return delar.join(" och ");
  }

  function kör() {
    var k = KEDJOR[S.niva];
    for (var i = 0; i < k.steg.length; i++) {
      var st = k.steg[i];
      if (S.svar[i] !== st.in) {
        S.fel++;
        var el = document.querySelector('.steg[data-steg="' + i + '"]');
        el.classList.add("fel");
        setTimeout(function () { el.classList.remove("fel"); }, 700);
        ton(180, 260, "sawtooth");
        $("#svar").textContent = "Steg " + (i + 1) + " stämmer inte. Rätt ämne måste bidra med " + felText(saknas(st)) + ".";
        $("#svar").hidden = false;
        delete S.svar[i];
        ritaKedja(); ritaBrickor();
        säg("Inte riktigt. Rätt ämne måste bidra med " + felText(saknas(st)) + ".");
        kottenEvent("hint");
        if (S.fel >= 2) {
          var ratt = document.querySelector('.bricka[data-amne="' + st.in + '"]');
          if (ratt) { ratt.classList.add("puls"); setTimeout(function () { ratt.classList.remove("puls"); }, 2600); }
        }
        return;
      }
    }
    /* hela kedjan stämmer */
    S.stjarnor += k.steg.length;
    S.fel = 0;
    $("#stjarnor").textContent = S.stjarnor + " ★";
    $("#svar").hidden = true;
    Array.prototype.forEach.call(document.querySelectorAll(".steg"), function (e) { e.classList.add("ratt"); });
    ton(660, 120); setTimeout(function () { ton(880, 140); }, 130); setTimeout(function () { ton(1100, 220); }, 280);
    säg("Hela kedjan stämmer!");
    kottenEvent("level");
    setTimeout(nästa, 1400);
  }

  function nästa() {
    S.niva++;
    S.svar = {}; S.fel = 0; S.val = null;
    if (S.niva >= KEDJOR.length) return klart();
    startaNiva();
  }

  function startaNiva() {
    S.lage = "spel"; S.klar = false;
    var k = KEDJOR[S.niva];
    $("#nivutext").textContent = "Kedja " + (S.niva + 1) + " av " + KEDJOR.length;
    $("#rubrik").textContent = k.rubrik;
    $("#stjarnor").textContent = S.stjarnor + " ★";
    $("#svar").hidden = true;
    ritaKedja(); ritaBrickor();
    säg(k.intro);
  }

  function klart() {
    S.klar = true; S.lage = "klar";
    $("#slut").hidden = false;
    $("#slut-poang").textContent = S.stjarnor + " stjärnor";
    kotten($("#slut-kotten"), "glad");
    säg("Alla kedjor klara! " + SIFFRA[S.stjarnor] + " stjärnor.");
    kottenEvent("round_done");
  }

  /* ---------------- Start och kontroller ---------------- */
  function starta() {
    S.niva = 0; S.steg = 0; S.stjarnor = 0; S.val = null; S.svar = {}; S.fel = 0; S.klar = false; S.lage = "spel";
    $("#startskarm").hidden = true;
    $("#spel").hidden = false;
    $("#slut").hidden = true;
    kottenEvent("round_start");
    startaNiva();
  }

  document.addEventListener("DOMContentLoaded", function () {
    kotten($("#hud-kotten"), "glad");
    kotten($("#start-kotten"), "glad");
    $("#spela").addEventListener("click", starta);
    $("#igen").addEventListener("click", starta);
    $("#kraft").addEventListener("click", kör);
    document.addEventListener("click", function (e) {
      var slot = e.target.closest ? e.target.closest(".lucka") : null;
      if (slot) sätt(Number(slot.getAttribute("data-slot")));
    });
    $("#ljud").addEventListener("click", function () {
      ljudPa = !ljudPa;
      $("#ljud").classList.toggle("av", !ljudPa);
      $("#ljudikon").innerHTML = ljudPa ? '<path d="M4 9h3l4-4v14l-4-4H4z"/><path d="M15 8a5 5 0 0 1 0 8" fill="none" stroke="currentColor" stroke-width="1.8"/>' : '<path d="M4 9h3l4-4v14l-4-4H4z"/><path d="M15 9l5 6M20 9l-5 6" fill="none" stroke="currentColor" stroke-width="1.8"/>';
      if (!ljudPa) { try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) {} }
      else ton(600, 80);
      if (!ljudPa) kottenEvent("sound_off");
    });
  });

  window.__game = { S: S, KEDJOR: KEDJOR, starta: starta, kör: kör, sätt: sätt, välj: välj, atomer: atomer, summa: summa, saknas: saknas };
})();