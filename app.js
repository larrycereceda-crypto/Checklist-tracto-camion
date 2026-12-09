/* Check List Tracto Camión - PWA offline-first (Firebase Auth + Firestore con caché offline) */
(function () {
  "use strict";

  const SECTIONS = [
    { title: "Controles críticos", items: [
      { k:"frenos_servicio", label:"Estado y funcionalidad frenos de servicio", t:"bmna", crit:true },
      { k:"freno_parqueo", label:"Estado y funcionalidad freno de parqueo", t:"bmna", crit:true },
      { k:"frenos_aire", label:"Estado y funcionalidad sistema frenos de aire", t:"bmna", crit:true },
      { k:"direccion", label:"Estado y funcionalidad sistema de dirección", t:"bmna", crit:true },
      { k:"neu_direccionales", label:"Estado neumáticos direccionales", t:"bmna", crit:true },
      { k:"neu_traccion", label:"Estado neumáticos de tracción", t:"bmna", crit:true }
    ]},
    { title: "Equipamiento de seguridad", items: [
      { k:"extintor", label:"Extintor", t:"bmna" },
      { k:"botiquin", label:"Botiquín", t:"bmna" },
      { k:"triangulo", label:"Triángulo / Conos", t:"bmna" },
      { k:"chaleco", label:"Chaleco verde reflectante", t:"bmna" },
      { k:"cinturon", label:"Cinturón de seguridad", t:"bmna" },
      { k:"cuñas", label:"Juego de cuñas", t:"bmna" },
      { k:"radio", label:"Radio comunicación", t:"bmna" },
      { k:"parabrisas", label:"Parabrisas delantero", t:"bmna" },
      { k:"luneta", label:"Luneta trasera", t:"bmna" },
      { k:"cinta", label:"Cinta reflectante", t:"bmna" }
    ]},
    { title: "Ejes, resortes y neumáticos", items: [
      { k:"ejes_camion", label:"Ejes de camión (1/2/3)", t:"bmna" },
      { k:"resortes_camion", label:"Paquete de resortes (camión)", t:"bmna" },
      { k:"ejes_semi", label:"Ejes de semirremolque (1/2/3)", t:"bmna" },
      { k:"resortes_semi", label:"Paquete de resortes (semirremolque)", t:"bmna" },
      { k:"pulmones", label:"Condición pulmones", t:"bmna" },
      { k:"neu_semi", label:"Neumático semirremolque", t:"bmna" },
      { k:"neu_repuesto", label:"Neumáticos de repuesto", t:"bmna" }
    ]},
    { title: "Luces, sonoros y espejos", items: [
      { k:"luces_altas", label:"Luces altas y bajas", t:"bmna" },
      { k:"luz_tablero", label:"Luces de tablero", t:"bmna" },
      { k:"luz_interna", label:"Luz interna", t:"bmna" },
      { k:"luz_patente", label:"Luz patente", t:"bmna" },
      { k:"luz_estac", label:"Luz estacionamiento", t:"bmna" },
      { k:"luz_emerg", label:"Luces de emergencia", t:"bmna" },
      { k:"luz_freno", label:"Luces de freno", t:"bmna" },
      { k:"intermit_del", label:"Intermitentes delanteros", t:"bmna" },
      { k:"intermit_tras", label:"Intermitentes traseros", t:"bmna" },
      { k:"luz_retro", label:"Luces de retroceso", t:"bmna" },
      { k:"bocina", label:"Bocina", t:"bmna" },
      { k:"alarma", label:"Alarma de retroceso", t:"bmna" },
      { k:"espejo_izq", label:"Espejo lateral izquierdo", t:"bmna" },
      { k:"espejo_der", label:"Espejo lateral derecho", t:"bmna" },
      { k:"espejo_int", label:"Espejo interior", t:"bmna" }
    ]},
    { title: "Semirremolque y carpa", items: [
      { k:"insp_semi", label:"Inspección semirremolque", t:"bmna" },
      { k:"cierre_compuerta", label:"Cierre compuerta", t:"bmna" },
      { k:"carpa", label:"Carpa", t:"bmna" },
      { k:"estado_encarpe", label:"Estado encarpe", t:"bmna" },
      { k:"auto_encarpe", label:"Sistema de auto encarpe", t:"bmna" },
      { k:"faldon", label:"Faldón", t:"bmna" },
      { k:"sist_cierre", label:"Sistemas de cierre", t:"bmna" },
      { k:"perno_rey", label:"Acople perno rey", t:"bmna" },
      { k:"patas_apoyo", label:"Inspección patas de apoyo", t:"bmna" }
    ]},
    { title: "Sistema hidráulico y enganche", items: [
      { k:"tapa_hidra", label:"Estado de tapa hidráulica", t:"bmna" },
      { k:"pomeles", label:"Pomeles portalón", t:"bmna" },
      { k:"cierre_portalon", label:"Cierre portalón", t:"bmna" },
      { k:"seguros_mariposa", label:"Seguros tipo mariposa", t:"bmna" },
      { k:"botella_levante", label:"Botella levante hidráulico", t:"bmna" },
      { k:"flexibles", label:"Flexibles", t:"bmna" },
      { k:"conexion_flex", label:"Conexión de flexibles", t:"bmna" },
      { k:"mangueras", label:"Mangueras", t:"bmna" },
      { k:"mangueras_aire", label:"Mangueras de aire", t:"bmna" },
      { k:"acoples", label:"Acoples de conexión", t:"bmna" },
      { k:"insp_enganche", label:"Inspección sistema de enganche tracto camión / semirremolque", t:"bmna" },
      { k:"sist_enganche", label:"Sistema de enganche", t:"bmna" },
      { k:"barra_tensor", label:"Condición estructural barra tensor diferencial trasero", t:"bmna" },
      { k:"pernos", label:"Pernos y tuercas", t:"bmna" }
    ]},
    { title: "Marcadores del tablero", items: [
      { k:"m_velocidad", label:"Marcador de velocidad", t:"bmna" },
      { k:"m_revoluciones", label:"Marcador de revoluciones", t:"bmna" },
      { k:"m_km", label:"Cuenta kilómetros", t:"bmna" },
      { k:"m_temp", label:"Marcador de temperatura", t:"bmna" },
      { k:"m_combustible", label:"Marcador de combustible", t:"bmna" },
      { k:"m_inclin", label:"Inclinómetro", t:"bmna" }
    ]},
    { title: "Fatiga y somnolencia", items: [
      { k:"f_medico", label:"¿Se encuentra bajo los efectos de algún tratamiento médico que contraindique la conducción u operación de equipos?", t:"sn", bad:"si" },
      { k:"f_sueno", label:"¿Cree que ha dormido lo suficiente para desarrollar su trabajo de manera segura?", t:"sn", good:"si" },
      { k:"f_alcohol", label:"¿Se encuentra bajo la influencia de alcohol y/o drogas?", t:"sn", bad:"si" },
      { k:"f_animo", label:"¿Se encuentra en buen estado anímico, físico y psicológico para desempeñar sus actividades laborales?", t:"sn", good:"si" }
    ]}
  ];
  const ALL_ITEMS = SECTIONS.flatMap(s => s.items || []);
  const COL = "registros";
  const COL_CAM = "camiones";

  const $ = s => document.querySelector(s);
  const S = { sec: 0, vals: {} };
  let RECS = [];
  let db = null, auth = null, unsubscribe = null, unsubCam = null;

  /* ---------- utilidades ---------- */
  function isBad(it, v){
    if (v === undefined || it.info) return false;
    if (it.t === "bm" || it.t === "bmna") return v === "malo";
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
    const opts = it.t === "bmna" ? [["bueno","Bueno"],["malo","Malo"],["na","No aplica"]]
               : it.t === "bm" ? [["malo","Malo"],["bueno","Bueno"]] : [["no","No"],["si","Si"]];
    const box = document.createElement("div"); box.className = "opts";
    opts.forEach(([v, lab]) => {
      const b = document.createElement("button"); b.type = "button"; b.className = "opt"; b.textContent = lab;
      if (S.vals[it.k] === v) b.classList.add(it.info ? "sel" : (isBad(it, v) ? "bad" : (v === "na" ? "sel" : "good")));
      b.onclick = () => { S.vals[it.k] = v; row.replaceWith(itemRow(it)); };
      box.appendChild(b);
    });
    row.appendChild(box);
    return row;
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
    s.items.forEach(it => box.appendChild(itemRow(it)));
    renderTabs();
    const last = S.sec === SECTIONS.length - 1;
    $("#secLabel").textContent = "Sección " + (S.sec + 1) + " de " + SECTIONS.length;
    $("#prev").disabled = S.sec === 0;
    $("#next").hidden = last; $("#save").hidden = !last; $("#firmaWrap").hidden = !last;
    $("#encabezado").hidden = S.sec !== 0;
  }
  function go(i){ S.sec = Math.max(0, Math.min(SECTIONS.length - 1, i)); renderSection(); window.scrollTo(0, 0); }

  function buildRecord(){
    const patente = $("#patenteIn").value;
    const empresa = $("#empresaIn").value;
    if (!empresa) return { err: "Seleccione la empresa.", sec: 0 };
    if (!patente) return { err: "Seleccione la patente o N° interno.", sec: 0 };
    if (!$("#conductorIn").value) return { err: "Seleccione el conductor.", sec: 0 };
    const faltan = [];
    SECTIONS.forEach((s, si) => (s.items || []).forEach(it => { if (!it.optional && S.vals[it.k] === undefined) faltan.push({ si, it }); }));
    if (faltan.length) return { err: "Faltan " + faltan.length + " ítems por responder. Primero: " + faltan[0].it.label, sec: faltan[0].si };
    if (!firmaDibujada) return { err: "Falta la firma del conductor.", sec: SECTIONS.length - 1 };
    const alertas = ALL_ITEMS.filter(it => isBad(it, S.vals[it.k])).map(it => it.label);
    const avisos = [];
    const now = new Date();
    const user = auth && auth.currentUser ? auth.currentUser.email : "";
    return { rec: {
      id: "r" + now.getTime().toString(36) + Math.random().toString(36).slice(2, 7),
      empresa, patente, marca: $("#marcaIn").value.trim(), modelo: $("#modeloIn").value.trim(), conductor: $("#conductorIn").value,
      tipo: $("#tipoIn").value, fecha: ymd(now), hora: hm(now),
      items: { ...S.vals }, firma: firmaDataURL(),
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
    // Resumen diario por equipo: lo lee el dashboard independiente (dashboard.html).
    guardarResumen(b.rec).catch(() => {});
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
    const pb = document.createElement("button"); pb.className = "save"; pb.textContent = "Descargar PDF";
    pb.onclick = () => printChecklist(r); box.appendChild(pb);
    const m = document.createElement("p"); m.className = "note";
    m.textContent = navigator.onLine ? "Guardado. Se sincroniza ahora con la nube." : "Guardado en el equipo. Se sincronizará cuando haya señal.";
    box.appendChild(m);
    const nb = document.createElement("button"); nb.className = "save"; nb.textContent = "Nuevo checklist";
    nb.onclick = resetForm; box.appendChild(nb);
    $("#sec").hidden = true; $("#tabs").hidden = true; $("#msg").hidden = true; $("#save").hidden = true; $("#bar").hidden = true;
    box.hidden = false;
  }
  function resetForm(){
    S.sec = 0; S.vals = {}; limpiarFirma();
    $("#empresaIn").value = ""; $("#patenteIn").value = ""; $("#marcaIn").value = ""; $("#modeloIn").value = ""; $("#conductorIn").value = ""; $("#tipoIn").value = "Diario";
    fillFormSelects();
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
    const cols = ["fecha","hora","empresa","patente","marca","modelo","conductor","tipo","estado","alertas","avisos","registrado_por"];
    const q = v => '"' + String(v ?? "").replace(/"/g, '""') + '"';
    const lines = [cols.join(",")];
    RECS.forEach(r => { 
      lines.push([r.fecha, r.hora, r.empresa, r.patente, r.marca, r.modelo, r.conductor, r.tipo, r.estado, (r.alertas || []).join("; "), (r.avisos || []).join("; "), r.registrado_por].map(q).join(","));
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


  /* ---------- catálogo: empresas, patentes y conductores ---------- */
  let EMPRESAS = [], PATENTES = [], CONDUCTORES = [], addMode = "", catFromCache = true;
  function addOpt(sel, v, t){ const o = document.createElement("option"); o.value = v; o.textContent = t; sel.appendChild(o); }
  function clean(v){ return String(v || "").replace(/\s+/g, " ").trim(); }
  function slug(t){ return String(t).replace(/[\/#\[\]\.\$]/g, "_"); }
  const porNombre = (a, b) => a.localeCompare(b, "es");
  function fillFormSelects(){
    const eSel = $("#empresaIn"), curE = eSel.value;
    const emps = [...EMPRESAS].sort(porNombre);
    eSel.textContent = ""; addOpt(eSel, "", "Seleccione empresa");
    emps.forEach(e => addOpt(eSel, e, e));
    if (emps.includes(curE)) eSel.value = curE;
    const emp = eSel.value;
    const pSel = $("#patenteIn"), cSel = $("#conductorIn"), curP = pSel.value, curC = cSel.value;
    const pats = [...new Set(PATENTES.filter(p => p.empresa === emp).map(p => p.patente))].sort();
    const cons = [...new Set(CONDUCTORES.filter(c => c.empresa === emp).map(c => c.nombre))].sort(porNombre);
    pSel.textContent = ""; addOpt(pSel, "", emp ? "Seleccione patente" : "Primero seleccione empresa");
    pats.forEach(p => addOpt(pSel, p, p));
    if (pats.includes(curP)) pSel.value = curP;
    cSel.textContent = ""; addOpt(cSel, "", emp ? "Seleccione conductor" : "Primero seleccione empresa");
    cons.forEach(c => addOpt(cSel, c, c));
    if (cons.includes(curC)) cSel.value = curC;
  }
  function msg(t){ $("#camMsg").textContent = t; }
  function openAdd(mode){
    addMode = mode;
    $("#addBox").hidden = false;
    $("#fEmpresaNew").hidden = mode !== "empresa";
    $("#fEmpresaRef").hidden = mode === "empresa";
    $("#fPatente").hidden = mode !== "patente";
    $("#fConductor").hidden = mode !== "conductor";
    if (mode !== "empresa"){
      const s = $("#nEmpresaSel"), cur = s.value;
      s.textContent = ""; addOpt(s, "", "Seleccione empresa");
      [...EMPRESAS].sort(porNombre).forEach(e => addOpt(s, e, e));
      if (EMPRESAS.includes(cur)) s.value = cur;
    }
    msg("");
  }
  function saveDoc(col, id, data, ok, limpiar){
    db.collection(col).doc(id).set({ ...data, creado: new Date().toISOString(), registrado_por: auth.currentUser ? auth.currentUser.email : "" })
      .then(() => { limpiar(); msg(ok); })
      .catch(e => msg("Error: " + (e.code || e.message)));
  }
  function guardarAdd(){
    msg("");
    if (addMode === "empresa"){
      const nombre = clean($("#nEmpresa").value).toUpperCase();
      if (!nombre) return msg("Escriba el nombre de la empresa.");
      return saveDoc("empresas", slug(nombre), { nombre }, "Empresa guardada.", () => { $("#nEmpresa").value = ""; });
    }
    const empresa = $("#nEmpresaSel").value;
    if (!empresa) return msg("Seleccione la empresa.");
    if (addMode === "patente"){
      const patente = clean($("#nPatente").value).toUpperCase().replace(/\s/g, "");
      if (!/^[A-Z0-9-]{3,10}$/.test(patente)) return msg("Escriba una patente válida (de 3 a 10 letras o números).");
      return saveDoc("patentes", slug(empresa + "|" + patente), { empresa, patente }, "Patente guardada.", () => { $("#nPatente").value = ""; });
    }
    const nombre = clean($("#nConductor").value).toUpperCase();
    if (!nombre) return msg("Escriba el nombre del conductor.");
    saveDoc("conductores", slug(empresa + "|" + nombre), { empresa, nombre }, "Conductor guardado.", () => { $("#nConductor").value = ""; });
  }
  /* Separa una línea CSV respetando comillas. */
  function splitCSV(line, sep){
    const out = []; let cur = "", q = false;
    for (let i = 0; i < line.length; i++){
      const ch = line[i];
      if (q){
        if (ch === '"'){ if (line[i + 1] === '"'){ cur += '"'; i++; } else q = false; }
        else cur += ch;
      } else if (ch === '"') q = true;
      else if (ch === sep){ out.push(cur); cur = ""; }
      else cur += ch;
    }
    out.push(cur);
    return out.map(clean);
  }
  function parseCSV(text){
    const lines = text.replace(/^﻿/, "").split(/\r?\n/).filter(l => l.trim());
    if (lines.length < 2) return { empresas: [], patentes: [], conductores: [], omit: 0 };
    const sep = (lines[0].split(";").length > lines[0].split(",").length) ? ";" : ",";
    const head = splitCSV(lines[0], sep).map(x => x.toUpperCase());
    const iP = head.findIndex(x => x.includes("PATENTE"));
    const iE = head.findIndex(x => x.includes("EMPRESA"));
    const iC = head.findIndex(x => x.includes("CONDUCTOR"));
    if (iP < 0 || iE < 0 || iC < 0) throw new Error("El archivo necesita las columnas PATENTE, EMPRESA y CONDUCTOR.");
    const emp = new Set(), pat = new Map(), con = new Map(); let omit = 0;
    lines.slice(1).forEach(l => {
      const f = splitCSV(l, sep);
      const patente = (f[iP] || "").toUpperCase().replace(/\s/g, "");
      const empresa = (f[iE] || "").toUpperCase();
      const nombre = (f[iC] || "").toUpperCase();
      if (!empresa || !nombre || !/^[A-Z0-9-]{3,10}$/.test(patente)){ omit++; return; }
      emp.add(empresa);
      pat.set(slug(empresa + "|" + patente), { empresa, patente });
      con.set(slug(empresa + "|" + nombre), { empresa, nombre });
    });
    return { empresas: [...emp], patentes: [...pat.values()], conductores: [...con.values()], omit };
  }
  async function importarCSV(file){
    $("#seedMsg").textContent = "Leyendo archivo…";
    try {
      const { empresas, patentes, conductores, omit } = parseCSV(await file.text());
      const ops = [
        ...empresas.map(n => ["empresas", slug(n), { nombre: n }]),
        ...patentes.map(p => ["patentes", slug(p.empresa + "|" + p.patente), p]),
        ...conductores.map(c => ["conductores", slug(c.empresa + "|" + c.nombre), c])
      ];
      if (!ops.length){ $("#seedMsg").textContent = "No se encontraron filas válidas en el archivo."; return; }
      for (let i = 0; i < ops.length; i += 400){
        const b = db.batch();
        ops.slice(i, i + 400).forEach(([col, id, data]) => b.set(db.collection(col).doc(id), { ...data, creado: new Date().toISOString(), registrado_por: "importación" }));
        await b.commit();
      }
      $("#seedMsg").textContent = "Listo: " + empresas.length + " empresas, " + patentes.length + " patentes y " + conductores.length + " conductores. Filas omitidas: " + omit + ".";
    } catch (e){
      $("#seedMsg").textContent = "Error: " + (e.message || e.code);
    }
  }
  function refrescarCatalogo(){
    fillFormSelects();
    // Solo ofrece la importación si el servidor confirma que el catálogo está vacío.
    $("#seedBox").hidden = !(EMPRESAS.length === 0 && PATENTES.length === 0 && CONDUCTORES.length === 0 && !catFromCache);
  }
  function startCamiones(){
    if (unsubCam) unsubCam();
    const fail = err => {
      setStatus("err", "Error de catálogo: " + (err.code || err.message));
      $("#seedBox").hidden = false;
      $("#seedMsg").textContent = "No se pudo cargar empresas, patentes o conductores (" + (err.code || err.message) + "). Revise que las reglas de Firestore estén publicadas.";
    };
    const u1 = db.collection("empresas").onSnapshot({ includeMetadataChanges: true }, s => {
      EMPRESAS = s.docs.map(d => d.data().nombre).filter(Boolean); catFromCache = s.metadata.fromCache; refrescarCatalogo();
    }, fail);
    const u2 = db.collection("patentes").onSnapshot({ includeMetadataChanges: true }, s => {
      PATENTES = s.docs.map(d => d.data()); catFromCache = s.metadata.fromCache; refrescarCatalogo();
    }, fail);
    const u3 = db.collection("conductores").onSnapshot({ includeMetadataChanges: true }, s => {
      CONDUCTORES = s.docs.map(d => d.data()); catFromCache = s.metadata.fromCache; refrescarCatalogo();
    }, fail);
    unsubCam = () => { u1(); u2(); u3(); };
  }

  /* ---------- PDF: formato del checklist oficial (vista de impresión; "Guardar como PDF") ---------- */
  function printChecklist(r){
    const box = $("#printArea"); box.textContent = "";
    const cell = (tr, txt, cls) => { const c = tr.insertCell(); c.textContent = txt || ""; if (cls) c.className = cls; return c; };
    const cab = document.createElement("table");
    let tr = cab.insertRow();
    const tit = cell(tr, "CHECK LIST TRACTO CAMIÓN - SEMIREMOLQUE", "tit"); tit.rowSpan = 4;
    cell(tr, "Revisión: 04");
    tr = cab.insertRow(); cell(tr, "Cod: CAT-PR-REG-A26-01");
    tr = cab.insertRow(); cell(tr, "Fecha Revisión: Noviembre 2026");
    box.appendChild(cab);

    const campos = document.createElement("table");
    [["Empresa", r.empresa], ["Marca del equipo", r.marca], ["Modelo del equipo", r.modelo],
     ["Número interno / patente", r.patente], ["Fecha de revisión", r.fecha], ["Hora de revisión", r.hora]]
      .forEach(([k, v]) => { const t2 = campos.insertRow(); cell(t2, k, "lbl"); cell(t2, v); });
    box.appendChild(campos);

    const p0 = document.createElement("p"); p0.className = "nota";
    p0.textContent = "Marque según corresponda: Bueno / Si · Malo / No · N/A: No aplica. CONDICIÓN NO OPERAR: si los ítems de controles críticos están regular o malo, el equipo queda fuera de servicio hasta su intervención.";
    box.appendChild(p0);

    const tb = document.createElement("table");
    const th = tb.createTHead().insertRow();
    ["Ítem", "BUENO", "MALO", "NO APLICA", "OBSERVACIONES"].forEach(t => cell(th, t, "th"));
    SECTIONS.filter(sec => sec.items).forEach(sec => {
      const g = tb.insertRow(); const gc = cell(g, sec.title, "grp"); gc.colSpan = 5;
      sec.items.forEach(it => {
        const row = tb.insertRow();
        cell(row, it.label, it.crit ? "crit" : "");
        const v = r.items ? r.items[it.k] : undefined;
        // Respuesta marcada: "malo" o la respuesta de riesgo van en MALO; el resto en BUENO.
        cell(row, v !== undefined && v !== "na" && !isBad(it, v) ? "X" : "", "c");
        cell(row, v !== undefined && isBad(it, v) ? "X" : "", "c");
        cell(row, v === "na" ? "X" : "", "c");
        cell(row, "");
      });
    });
    box.appendChild(tb);

    const fin = document.createElement("table");
    tr = fin.insertRow();
    cell(tr, "¿Se encuentra operativo?", "lbl");
    cell(tr, "SI " + (r.estado === "OPERATIVO" ? "X" : ""), "c");
    cell(tr, "NO " + (r.estado === "NO OPERAR" ? "X" : ""), "c");
    tr = fin.insertRow(); const nota = cell(tr, "Nota. Si el equipo no se encuentra operativo, no utilizar, etiquetar fuera de servicio y dar aviso a supervisor"); nota.colSpan = 3;
    tr = fin.insertRow(); cell(tr, "Realizado por (refiere conductor): " + (r.conductor || ""), "lbl");
    const fc = cell(tr, "Firma", "lbl"); fc.colSpan = 2;
    if (r.firma){ const im = document.createElement("img"); im.src = r.firma; im.style.height = "48px"; im.style.display = "block"; fc.appendChild(im); }
    box.appendChild(fin);

    if ((r.alertas || []).length){ const pa = document.createElement("p"); pa.className = "nota"; pa.textContent = "Fallas registradas: " + r.alertas.join("; "); box.appendChild(pa); }
    window.print();
  }

  /* ---------- firma del conductor ---------- */
  let firmaDibujada = false;
  function setupFirma(){
    const cv = $("#firmaCv"), ctx = cv.getContext("2d");
    ctx.lineWidth = 2.5; ctx.lineCap = "round"; ctx.strokeStyle = "#111";
    const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; };
    let last = null;
    cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); last = pos(e); };
    cv.onpointermove = e => {
      if (!last) return;
      const p = pos(e);
      ctx.beginPath(); ctx.moveTo(last[0], last[1]); ctx.lineTo(p[0], p[1]); ctx.stroke();
      last = p; firmaDibujada = true;
    };
    cv.onpointerup = cv.onpointercancel = () => { last = null; };
    $("#firmaLimpiar").onclick = limpiarFirma;
  }
  function limpiarFirma(){
    const cv = $("#firmaCv");
    if (cv) cv.getContext("2d").clearRect(0, 0, cv.width, cv.height);
    firmaDibujada = false;
  }
  function firmaDataURL(){ return firmaDibujada ? $("#firmaCv").toDataURL("image/png") : ""; }

  /* ---------- resumen diario por equipo (alimenta dashboard.html) ---------- */
  function guardarResumen(rec){
    const F = firebase.firestore.FieldValue;
    const id = rec.fecha + "_" + rec.patente.replace(/[\/#\[\]\.\$]/g, "_");
    return db.collection("resumenes").doc(id).set({
      fecha: rec.fecha, patente: rec.patente, empresa: rec.empresa || "",
      revisiones: F.increment(1),
      no_operar: F.increment(rec.estado === "NO OPERAR" ? 1 : 0),
      fallas: F.increment((rec.alertas || []).length),
      ultimo_conductor: rec.conductor || ""
    }, { merge: true });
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
    setupFirma();
    $("#prev").onclick = () => go(S.sec - 1);
    $("#next").onclick = () => go(S.sec + 1);
    $("#save").onclick = guardar;
    $("#navForm").onclick = () => showView("form");
    $("#navHist").onclick = () => showView("hist");
    $("#perTipo").onchange = setPerInput;
    $("#perVal").onchange = refreshHist;
    $("#perPt").onchange = refreshHist;
    $("#csv").onclick = copiarCSV;
    $("#empresaIn").onchange = () => { $("#patenteIn").value = ""; $("#conductorIn").value = ""; fillFormSelects(); };
    $("#addEmp").onclick = () => openAdd("empresa");
    $("#addPat").onclick = () => openAdd("patente");
    $("#addCon").onclick = () => openAdd("conductor");
    $("#btnAddCam").onclick = guardarAdd;
    $("#csvFile").onchange = e => { if (e.target.files[0]) importarCSV(e.target.files[0]); };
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
        startCamiones();
        showView("form");
      } else {
        if (unsubscribe){ unsubscribe(); unsubscribe = null; }
        if (unsubCam){ unsubCam(); unsubCam = null; }
        EMPRESAS = []; PATENTES = []; CONDUCTORES = [];
        RECS = [];
        showView("login");
        setStatus(navigator.onLine ? "on" : "off", navigator.onLine ? "Ingrese para continuar" : "Sin señal: ingrese cuando tenga conexión");
      }
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
