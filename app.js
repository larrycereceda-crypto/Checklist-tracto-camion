/* Check List Tracto Camión - PWA offline-first (Firebase Auth + Firestore con caché offline) */
(function () {
  "use strict";

  const SECTIONS = [
    { title: "Estado del vehículo", items: [
      { k:"luces", label:"Estado de las luces", t:"bm" },
      { k:"rueda_repuesto", label:"¿Tiene rueda de repuesto o equivalente?", t:"sn", good:"si" },
      { k:"carroceria", label:"Estado de la carrocería", hint:"Presenta abolladuras, choques, golpes, daños, etc.", t:"bm" },
      { k:"aire", label:"Estado del sistema del aire acondicionado", t:"bm" },
      { k:"direccion", label:"Estado dirección", hint:"Con juego, muy dura, crugido, etc.", t:"bm" },
      { k:"espejos", label:"Estado de los espejos retrovisores", t:"bm" },
      { k:"cinturones", label:"Cinturones de seguridad - asientos", t:"bm" },
      { k:"fugas", label:"Fugas aceite/agua", t:"sn", bad:"si" },
      { k:"tablero", label:"Estado del tablero", hint:"Funcionamiento marcadores", t:"bm" },
      { k:"vidrios", label:"Estado de los vidrios", hint:"Trizadura, agua parabrisas, etc.", t:"bm" },
      { k:"alarma", label:"Estado de alarma de retroceso", t:"bm" },
      { k:"neumaticos", label:"Estado de los neumáticos", hint:"Cortes, desgaste, falta de aire, tuercas sueltas, ausencia o mala colocación del indicador de tuercas", t:"bm" },
      { k:"cambio_ruedas", label:"¿Ha cambiado las ruedas?", t:"sn", info:true },
      { k:"frenos", label:"Estado de los frenos", t:"bm" }
    ]},
    { title: "Accesorios y documentos", items: [
      { k:"cunas", label:"Estado de las cuñas", t:"bm" },
      { k:"radio", label:"Estado del radio transmisor", hint:"Opcional, no conteste si no aplica", t:"bm", optional:true },
      { k:"documentos", label:"Documentos al día", hint:"Revisión técnica, permiso de circulación, seguro obligatorio", t:"sn", good:"si" },
      { k:"extintor", label:"Estado del extintor", hint:"Recargado, fecha actualizada, sin golpes, etc.", t:"bm" }
    ]},
    { title: "Kilometrajes", km: true },
    { title: "Fatiga y somnolencia", items: [
      { k:"f_medico", label:"¿Se encuentra bajo los efectos de algún tratamiento médico que contraindique la conducción u operación de equipos?", t:"sn", bad:"si" },
      { k:"f_sueno", label:"¿Cree que ha dormido lo suficiente para desarrollar su trabajo de manera segura?", t:"sn", good:"si" },
      { k:"f_alcohol", label:"¿Se encuentra bajo la influencia de alcohol y/o drogas?", t:"sn", bad:"si" },
      { k:"f_animo", label:"¿Se encuentra en buen estado anímico, físico y psicológico para desempeñar sus actividades laborales?", t:"sn", good:"si" }
    ]}
  ];
  const KM_FIELDS = [["km_actual","Kilometraje actual","number"],["km_ultima","Km última mantención","number"],["km_proxima","Km próxima mantención","number"],["fecha_ultima","Fecha última mantención","date"]];
  const ALL_ITEMS = SECTIONS.flatMap(s => s.items || []);
  const COL = "registros";

  const $ = s => document.querySelector(s);
  const S = { sec: 0, vals: {}, km: {} };
  let RECS = [];
  let db = null, auth = null, unsubscribe = null;

  /* ---------- utilidades ---------- */
  function isBad(it, v){
    if (v === undefined || it.info) return false;
    if (it.t === "bm") return v === "malo";
    if (it.good) return v === "no";
    if (it.bad) return v === "si";
    return false;
  }
  function ymd(d){ const z=n=>String(n).padStart(2,"0"); return d.getFullYear()+"-"+z(d.getMonth()+1)+"-"+z(d.getDate()); }
  function hm(d){ return String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0"); }
  function msgErr(t){ $("#msg").textContent = t || ""; }
  function setStatus(kind, text){
    $("#dot").className = "dot " + kind;
    $("#statusTxt").textContent = text;
  }

  /* ---------- formulario ---------- */
  function itemRow(it){
    const row = document.createElement("div"); row.className = "item";
    const txt = document.createElement("div"); txt.className = "itxt";
    const l = document.createElement("div"); l.className = "lbl"; l.textContent = it.label; txt.appendChild(l);
    if (it.hint){ const h = document.createElement("div"); h.className = "hint"; h.textContent = it.hint; txt.appendChild(h); }
    row.appendChild(txt);
    const opts = it.t === "bm" ? [["malo","Malo"],["bueno","Bueno"]] : [["no","No"],["si","Si"]];
    const box = document.createElement("div"); box.className = "opts";
    opts.forEach(([v, lab]) => {
      const b = document.createElement("button"); b.type = "button"; b.className = "opt"; b.textContent = lab;
      if (S.vals[it.k] === v) b.classList.add(it.info ? "sel" : (isBad(it, v) ? "bad" : "good"));
      b.onclick = () => { S.vals[it.k] = v; row.replaceWith(itemRow(it)); };
      box.appendChild(b);
    });
    row.appendChild(box);
    return row;
  }
  function kmBlock(box){
    KM_FIELDS.forEach(([k, lab, t]) => {
      const w = document.createElement("label"); w.className = "field";
      const s = document.createElement("span"); s.textContent = lab; w.appendChild(s);
      const i = document.createElement("input"); i.type = t; if (t === "number") i.inputMode = "numeric";
      i.value = S.km[k] ?? ""; i.oninput = () => S.km[k] = i.value;
      w.appendChild(i); box.appendChild(w);
    });
    const n = document.createElement("p"); n.className = "note";
    n.textContent = "Las fotos de la ficha de mantención y de las ruedas no se guardan en esta versión.";
    box.appendChild(n);
  }
  function renderTabs(){
    const t = $("#tabs"); t.textContent = "";
    SECTIONS.forEach((s, i) => {
      const b = document.createElement("button"); b.textContent = s.title;
      if (i === S.sec) b.className = "on";
      b.onclick = () => go(i); t.appendChild(b);
    });
  }
  function renderSection(){
    const s = SECTIONS[S.sec], box = $("#sec"); box.textContent = "";
    const h = document.createElement("h2"); h.className = "sec-title"; h.textContent = (S.sec + 1) + ". " + s.title; box.appendChild(h);
    if (s.km) kmBlock(box); else s.items.forEach(it => box.appendChild(itemRow(it)));
    renderTabs();
    const last = S.sec === SECTIONS.length - 1;
    $("#secLabel").textContent = "Sección " + (S.sec + 1) + " de " + SECTIONS.length;
    $("#prev").disabled = S.sec === 0;
    $("#next").hidden = last; $("#save").hidden = !last;
  }
  function go(i){ S.sec = Math.max(0, Math.min(SECTIONS.length - 1, i)); renderSection(); window.scrollTo(0, 0); }

  function buildRecord(){
    const patente = $("#patenteIn").value.trim().toUpperCase();
    if (!patente) return { err: "Ingrese la patente o N° interno.", sec: 0 };
    const faltan = [];
    SECTIONS.forEach((s, si) => (s.items || []).forEach(it => { if (!it.optional && S.vals[it.k] === undefined) faltan.push({ si, it }); }));
    if (faltan.length) return { err: "Faltan " + faltan.length + " ítems por responder. Primero: " + faltan[0].it.label, sec: faltan[0].si };
    const kmIdx = SECTIONS.findIndex(s => s.km);
    const kmA = Number(S.km.km_actual);
    if (S.km.km_actual === undefined || S.km.km_actual === "" || isNaN(kmA)) return { err: "Ingrese el kilometraje actual.", sec: kmIdx };
    const alertas = ALL_ITEMS.filter(it => isBad(it, S.vals[it.k])).map(it => it.label);
    const avisos = [];
    if (S.km.km_proxima && kmA >= Number(S.km.km_proxima)) avisos.push("Kilometraje actual igual o superior a la próxima mantención");
    const now = new Date();
    const user = auth && auth.currentUser ? auth.currentUser.email : "";
    return { rec: {
      id: "r" + now.getTime().toString(36) + Math.random().toString(36).slice(2, 7),
      patente, tipo: $("#tipoIn").value, fecha: ymd(now), hora: hm(now),
      items: { ...S.vals }, km: { ...S.km },
      estado: alertas.length ? "NO OPERAR" : "OPERATIVO",
      alertas, avisos, creado: now.toISOString(), registrado_por: user
    }};
  }

  function guardar(){
    msgErr("");
    const b = buildRecord();
    if (b.err){ S.sec = b.sec; renderSection(); msgErr(b.err); return; }
    // Firestore guarda en caché local al instante y sincroniza cuando hay señal.
    db.collection(COL).doc(b.rec.id).set(b.rec).catch(e => {
      setStatus("err", "Error al sincronizar: " + (e.code || e.message));
    });
    showResult(b.rec);
  }
  function showResult(r){
    const box = $("#result"); box.textContent = "";
    const card = document.createElement("div"); card.className = "result " + (r.estado === "NO OPERAR" ? "no" : "ok");
    const h = document.createElement("h2"); h.textContent = r.estado; card.appendChild(h);
    const p = document.createElement("div"); p.textContent = r.patente + " · " + r.fecha + " " + r.hora; card.appendChild(p);
    if (r.alertas.length){ const ul = document.createElement("ul"); r.alertas.forEach(a => { const li = document.createElement("li"); li.textContent = a; ul.appendChild(li); }); card.appendChild(ul); }
    if (r.avisos.length){ const ul = document.createElement("ul"); r.avisos.forEach(a => { const li = document.createElement("li"); li.textContent = a; ul.appendChild(li); }); card.appendChild(ul); }
    box.appendChild(card);
    const m = document.createElement("p"); m.className = "note";
    m.textContent = navigator.onLine ? "Guardado. Se sincroniza ahora con la nube." : "Guardado en el equipo. Se sincronizará cuando haya señal.";
    box.appendChild(m);
    const nb = document.createElement("button"); nb.className = "save"; nb.textContent = "Nuevo checklist";
    nb.onclick = resetForm; box.appendChild(nb);
    $("#sec").hidden = true; $("#tabs").hidden = true; $("#msg").hidden = true; $("#save").hidden = true; $("#bar").hidden = true;
    box.hidden = false;
  }
  function resetForm(){
    S.sec = 0; S.vals = {}; S.km = {};
    $("#patenteIn").value = ""; $("#tipoIn").value = "Diario";
    $("#result").hidden = true; $("#sec").hidden = false; $("#tabs").hidden = false; $("#msg").hidden = false; $("#bar").hidden = false;
    renderSection(); window.scrollTo(0, 0);
  }

  /* ---------- historial (datos desde caché offline + nube) ---------- */
  function rango(tipo, val){
    if (tipo === "dia"){ const d = new Date(val + "T00:00"); const e = new Date(d); e.setDate(d.getDate() + 1); return [ymd(d), ymd(e)]; }
    if (tipo === "semana"){ const d = new Date(val + "T00:00"); const off = (d.getDay() + 6) % 7; const s = new Date(d); s.setDate(d.getDate() - off); const e = new Date(s); e.setDate(s.getDate() + 7); return [ymd(s), ymd(e)]; }
    if (tipo === "mes"){ const [y, m] = val.split("-").map(Number); return [ymd(new Date(y, m - 1, 1)), ymd(new Date(y, m, 1))]; }
    const y = Number(val); return [y + "-01-01", (y + 1) + "-01-01"];
  }
  function refreshHist(){
    const tipo = $("#perTipo").value, v = $("#perVal").value, pt = $("#perPt").value;
    if (!v) return;
    const [s, e] = rango(tipo, v);
    const rows = RECS.filter(r => r.fecha >= s && r.fecha < e && (!pt || r.patente === pt))
                     .sort((a, b) => (b.creado || "").localeCompare(a.creado || ""));
    const no = rows.filter(r => r.estado === "NO OPERAR").length;
    $("#cTot").textContent = rows.length; $("#cNo").textContent = no; $("#cOk").textContent = rows.length - no;
    $("#cPct").textContent = rows.length ? Math.round((rows.length - no) / rows.length * 100) + "%" : "—";
    const list = $("#list"); list.textContent = "";
    if (!rows.length){ const d = document.createElement("div"); d.className = "empty"; d.textContent = "No hay revisiones en este periodo."; list.appendChild(d); }
    rows.forEach(r => {
      const row = document.createElement("div"); row.className = "rec";
      const left = document.createElement("div");
      const p = document.createElement("div"); p.className = "pt"; p.textContent = r.patente + " · " + r.tipo; left.appendChild(p);
      const m = document.createElement("div"); m.className = "meta";
      m.textContent = r.fecha + " " + r.hora + (r.alertas && r.alertas.length ? " · " + r.alertas.length + " falla(s)" : ""); left.appendChild(m);
      const right = document.createElement("div");
      const badge = document.createElement("span"); badge.className = "badge " + (r.estado === "NO OPERAR" ? "no" : "ok"); badge.textContent = r.estado; right.appendChild(badge);
      if (r.pending){ const pd = document.createElement("span"); pd.className = "badge pend"; pd.textContent = "Pendiente"; right.appendChild(pd); }
      row.appendChild(left); row.appendChild(right); list.appendChild(row);
    });
    $("#csvMsg").textContent = "";
  }
  function setPerInput(){
    const t = $("#perTipo").value, i = $("#perVal"), hoy = new Date();
    if (t === "dia" || t === "semana"){ i.type = "date"; if (!/^\d{4}-\d{2}-\d{2}$/.test(i.value)) i.value = ymd(hoy); }
    else if (t === "mes"){ i.type = "month"; if (!/^\d{4}-\d{2}$/.test(i.value)) i.value = ymd(hoy).slice(0, 7); }
    else { i.type = "number"; if (!/^\d{4}$/.test(i.value)) i.value = String(hoy.getFullYear()); }
    refreshHist();
  }
  function fillPatentes(){
    const sel = $("#perPt"), cur = sel.value;
    sel.textContent = ""; const o = document.createElement("option"); o.value = ""; o.textContent = "Todas"; sel.appendChild(o);
    [...new Set(RECS.map(r => r.patente))].sort().forEach(p => { const x = document.createElement("option"); x.value = p; x.textContent = p; sel.appendChild(x); });
    sel.value = cur;
  }
  function toCSV(){
    const cols = ["fecha","hora","patente","tipo","estado","alertas","avisos","km_actual","km_ultima","km_proxima","fecha_ultima","registrado_por"];
    const q = v => '"' + String(v ?? "").replace(/"/g, '""') + '"';
    const lines = [cols.join(",")];
    RECS.forEach(r => { const k = r.km || {};
      lines.push([r.fecha, r.hora, r.patente, r.tipo, r.estado, (r.alertas || []).join("; "), (r.avisos || []).join("; "), k.km_actual, k.km_ultima, k.km_proxima, k.fecha_ultima, r.registrado_por].map(q).join(","));
    });
    return lines.join("\n");
  }
  async function copiarCSV(){
    const txt = toCSV();
    try { await navigator.clipboard.writeText(txt); $("#csvMsg").textContent = "CSV copiado."; }
    catch (e){
      let ta = document.querySelector("textarea.csv");
      if (!ta){ ta = document.createElement("textarea"); ta.className = "csv"; $("#list").before(ta); }
      ta.value = txt; ta.select(); $("#csvMsg").textContent = "Copie el texto de abajo.";
    }
  }

  /* Escucha en tiempo real; funciona sin señal porque Firestore sirve desde su caché local. */
  function startListening(){
    if (unsubscribe) unsubscribe();
    unsubscribe = db.collection(COL).orderBy("creado", "desc").limit(1000)
      .onSnapshot({ includeMetadataChanges: true }, snap => {
        RECS = snap.docs.map(d => ({ ...d.data(), id: d.id, pending: d.metadata.hasPendingWrites }));
        const pendientes = RECS.filter(r => r.pending).length;
        $("#pendingPill").hidden = pendientes === 0;
        $("#pendingPill").textContent = pendientes + " pendientes";
        if (!navigator.onLine) setStatus("off", "Sin señal: trabajando en el equipo");
        else if (snap.metadata.fromCache) setStatus("off", "Conectando… usando datos guardados");
        else setStatus("on", "Sincronizado" + (pendientes ? " (" + pendientes + " pendientes)" : ""));
        fillPatentes(); refreshHist();
      }, err => setStatus("err", "Error de datos: " + (err.code || err.message)));
  }

  /* ---------- sesión ---------- */
  function showView(v){
    const logged = v !== "login";
    $("#v-login").hidden = logged;
    $("#v-form").hidden = v !== "form";
    $("#v-hist").hidden = v !== "hist";
    $("#bar").hidden = v !== "form" || !$("#result").hidden;
    $("#bottomNav").hidden = !logged;
    $("#logout").hidden = !logged;
    $("#navForm").classList.toggle("on", v === "form");
    $("#navHist").classList.toggle("on", v === "hist");
    $("#title").textContent = v === "hist" ? "Historial de controles" : "Check List Tracto Camión";
    window.scrollTo(0, 0);
  }
  function login(){
    $("#loginMsg").textContent = "";
    const email = $("#email").value.trim(), pass = $("#pass").value;
    if (!email || !pass){ $("#loginMsg").textContent = "Ingrese correo y clave."; return; }
    if (!navigator.onLine){ $("#loginMsg").textContent = "Necesita señal la primera vez para ingresar. Luego funciona sin señal."; return; }
    auth.signInWithEmailAndPassword(email, pass).catch(e => { $("#loginMsg").textContent = "No se pudo ingresar: " + e.message; });
  }

  function init(){
    if (!window.firebase || !window.FIREBASE_CONFIG || window.FIREBASE_CONFIG.apiKey === "REEMPLAZAR"){
      setStatus("err", "Falta configurar firebase-config.js");
      return;
    }
    firebase.initializeApp(window.FIREBASE_CONFIG);
    auth = firebase.auth();
    db = firebase.firestore();
    // Caché offline persistente: escrituras y lecturas funcionan sin señal.
    db.enablePersistence({ synchronizeTabs: true }).catch(() => {});

    renderSection();
    $("#prev").onclick = () => go(S.sec - 1);
    $("#next").onclick = () => go(S.sec + 1);
    $("#save").onclick = guardar;
    $("#navForm").onclick = () => showView("form");
    $("#navHist").onclick = () => showView("hist");
    $("#perTipo").onchange = setPerInput;
    $("#perVal").onchange = refreshHist;
    $("#perPt").onchange = refreshHist;
    $("#csv").onclick = copiarCSV;
    $("#patenteIn").oninput = e => e.target.value = e.target.value.toUpperCase();
    $("#btnLogin").onclick = login;
    $("#pass").onkeydown = e => { if (e.key === "Enter") login(); };
    $("#logout").onclick = () => auth.signOut();

    window.addEventListener("online", () => setStatus("on", "Con señal: sincronizando…"));
    window.addEventListener("offline", () => setStatus("off", "Sin señal: trabajando en el equipo"));
    setPerInput();

    auth.onAuthStateChanged(user => {
      if (user){
        setStatus("off", "Conectando…");
        startListening();
        showView("form");
      } else {
        if (unsubscribe){ unsubscribe(); unsubscribe = null; }
        RECS = [];
        showView("login");
        setStatus(navigator.onLine ? "on" : "off", navigator.onLine ? "Ingrese para continuar" : "Sin señal: ingrese cuando tenga conexión");
      }
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
