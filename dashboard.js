/* Dashboard independiente: lee la colección "resumenes" (un documento por equipo y día). */
(function(){
  "use strict";
  const $ = s => document.querySelector(s);
  let db = null, auth = null, unsub = null, chart = null, ROWS = [];

  const ymd = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  function rango(tipo, val){
    if (tipo === "dia"){ const d = new Date(val + "T00:00"); const e = new Date(d); e.setDate(d.getDate() + 1); return [ymd(d), ymd(e)]; }
    if (tipo === "semana"){ const d = new Date(val + "T00:00"); const off = (d.getDay() + 6) % 7; const s = new Date(d); s.setDate(d.getDate() - off); const e = new Date(s); e.setDate(s.getDate() + 7); return [ymd(s), ymd(e)]; }
    if (tipo === "mes"){ const [y, m] = val.split("-").map(Number); return [ymd(new Date(y, m - 1, 1)), ymd(new Date(y, m, 1))]; }
    const y = Number(val); return [y + "-01-01", (y + 1) + "-01-01"];
  }
  function setStatus(kind, text){ $("#dot").className = "dot " + kind; $("#statusTxt").textContent = text; }
  function sum(rows, k){ return rows.reduce((a, r) => a + (Number(r[k]) || 0), 0); }

  function setInput(){
    const t = $("#dTipo").value, i = $("#dVal"), hoy = new Date();
    if (t === "dia" || t === "semana"){ i.type = "date"; if (!/^\d{4}-\d{2}-\d{2}$/.test(i.value)) i.value = ymd(hoy); }
    else if (t === "mes"){ i.type = "month"; if (!/^\d{4}-\d{2}$/.test(i.value)) i.value = ymd(hoy).slice(0, 7); }
    else { i.type = "number"; if (!/^\d{4}$/.test(i.value)) i.value = String(hoy.getFullYear()); }
    subscribe();
  }
  function subscribe(){
    if (unsub) unsub();
    const v = $("#dVal").value; if (!v) return;
    const [s, e] = rango($("#dTipo").value, v);
    unsub = db.collection("resumenes").where("fecha", ">=", s).where("fecha", "<", e)
      .onSnapshot({ includeMetadataChanges: true }, snap => {
        ROWS = snap.docs.map(d => d.data());
        setStatus(snap.metadata.fromCache ? "off" : "on", snap.metadata.fromCache ? "Mostrando datos guardados en el equipo" : "Actualizado");
        render();
      }, err => setStatus("err", "Error: " + (err.code || err.message)));
  }

  function fillEmpresas(){
    const sel = $("#dEmp"), cur = sel.value;
    const emps = [...new Set(ROWS.map(r => r.empresa).filter(Boolean))].sort((a, b) => a.localeCompare(b, "es"));
    sel.textContent = ""; const o = document.createElement("option"); o.value = ""; o.textContent = "Todas"; sel.appendChild(o);
    emps.forEach(e => { const x = document.createElement("option"); x.value = e; x.textContent = e; sel.appendChild(x); });
    if (emps.includes(cur)) sel.value = cur;
  }
  function tabla(sel, headers, rows){
    const box = $(sel); box.textContent = "";
    if (!rows.length){ const p = document.createElement("p"); p.className = "note"; p.textContent = "No hay revisiones en este periodo."; box.appendChild(p); return; }
    const t = document.createElement("table");
    const thead = t.createTHead().insertRow();
    headers.forEach((h, i) => { const th = document.createElement("th"); th.textContent = h; if (i >= 3 || (headers.length === 4 && i > 0)) th.className = "n"; thead.appendChild(th); });
    const tb = t.createTBody();
    rows.forEach(r => {
      const tr = tb.insertRow();
      r.forEach((v, i) => { const td = tr.insertCell(); td.textContent = v; if (typeof v === "number") td.className = "n"; });
    });
    box.appendChild(t);
  }
  function drawChart(lista){
    const cv = $("#chartNo");
    if (chart){ chart.destroy(); chart = null; }
    if (!window.Chart || !lista.length) return;
    chart = new Chart(cv, {
      type: "bar",
      data: { labels: lista.map(p => p.patente), datasets: [{ label: "NO OPERAR", data: lista.map(p => p.no), backgroundColor: "#c0392b", borderRadius: 4, maxBarThickness: 40 }] },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { precision: 0 } } } }
    });
  }
  function render(){
    fillEmpresas();
    const emp = $("#dEmp").value;
    const rows = emp ? ROWS.filter(r => r.empresa === emp) : ROWS;
    const tot = sum(rows, "revisiones"), no = sum(rows, "no_operar"), ok = tot - no;
    $("#dTot").textContent = tot; $("#dNo").textContent = no; $("#dOk").textContent = ok;
    $("#dPct").textContent = tot ? Math.round(ok / tot * 100) + "%" : "—";

    const pat = {};
    rows.forEach(r => {
      const p = pat[r.patente] || (pat[r.patente] = { patente: r.patente, empresa: r.empresa || "", conductor: "", tot: 0, no: 0, fallas: 0 });
      p.tot += r.revisiones || 0; p.no += r.no_operar || 0; p.fallas += r.fallas || 0;
      if (r.ultimo_conductor) p.conductor = r.ultimo_conductor;
    });
    const lista = Object.values(pat).sort((a, b) => b.no - a.no || b.tot - a.tot);
    drawChart(lista.slice(0, 15));
    tabla("#tEquipo", ["Patente", "Empresa", "Último conductor", "Revisiones", "NO OPERAR", "Fallas"],
      lista.map(p => [p.patente, p.empresa, p.conductor, p.tot, p.no, p.fallas]));

    const em = {};
    rows.forEach(r => { const e = em[r.empresa || "Sin empresa"] || (em[r.empresa || "Sin empresa"] = { tot: 0, no: 0 }); e.tot += r.revisiones || 0; e.no += r.no_operar || 0; });
    const lemp = Object.entries(em).sort((a, b) => b[1].tot - a[1].tot);
    tabla("#tEmpresa", ["Empresa", "Revisiones", "NO OPERAR", "% operativo"],
      lemp.map(([k, v]) => [k, v.tot, v.no, v.tot ? Math.round((v.tot - v.no) / v.tot * 100) + "%" : "—"]));
  }

  function login(){
    $("#loginMsg").textContent = "";
    const email = $("#email").value.trim(), pass = $("#pass").value;
    if (!email || !pass){ $("#loginMsg").textContent = "Ingrese correo y clave."; return; }
    auth.signInWithEmailAndPassword(email, pass).catch(e => { $("#loginMsg").textContent = "No se pudo ingresar: " + e.message; });
  }

  function init(){
    if (!window.firebase || !window.FIREBASE_CONFIG || window.FIREBASE_CONFIG.apiKey === "REEMPLAZAR"){
      setStatus("err", "Falta configurar firebase-config.js"); return;
    }
    firebase.initializeApp(window.FIREBASE_CONFIG);
    auth = firebase.auth(); db = firebase.firestore();
    db.enablePersistence({ synchronizeTabs: true }).catch(() => {});
    $("#dTipo").onchange = setInput;
    $("#dVal").onchange = subscribe;
    $("#dEmp").onchange = render;
    $("#btnLogin").onclick = login;
    $("#pass").onkeydown = e => { if (e.key === "Enter") login(); };
    $("#logout").onclick = () => auth.signOut();
    auth.onAuthStateChanged(user => {
      if (user){
        $("#vLogin").classList.add("hidden"); $("#vDash").classList.remove("hidden"); $("#logout").classList.remove("hidden");
        setInput();
      } else {
        if (unsub){ unsub(); unsub = null; }
        ROWS = [];
        $("#vDash").classList.add("hidden"); $("#logout").classList.add("hidden"); $("#vLogin").classList.remove("hidden");
        setStatus(navigator.onLine ? "on" : "off", "Ingrese para continuar");
      }
    });
  }
  document.addEventListener("DOMContentLoaded", init);
})();
