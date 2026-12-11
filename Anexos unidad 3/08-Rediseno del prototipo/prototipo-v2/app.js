// Datos de demostración. La versión guarda una actividad en este navegador.
const inicial = {
    nombre: "Informe de IHC", asignatura: "Interacción Humano Computador", fecha: "2026-11-17", recordatorio: "1 día antes", pasos: [
        { nombre: "Revisar la pauta", min: 10, hecho: false },
        { nombre: "Reunir el material", min: 20, hecho: false },
        { nombre: "Redactar un borrador", min: 25, hecho: false }
    ]
};
let datos;
try { datos = JSON.parse(localStorage.getItem("focusUpV2") || "null") || structuredClone(inicial); } catch { datos = structuredClone(inicial); }
function guardar() { localStorage.setItem("focusUpV2", JSON.stringify(datos)); }
const q = s => document.querySelector(s);
function texto(selector, valor) { document.querySelectorAll(selector).forEach(e => e.textContent = valor); }
texto("[data-title]", datos.nombre);
texto("[data-subject]", datos.asignatura);
texto("[data-date]", "Entrega: " + datos.fecha.split("-").reverse().join("/"));
function siguiente() { return datos.pasos.findIndex(p => !p.hecho); }
function progreso() {
    let n = datos.pasos.filter(p => p.hecho).length;
    document.querySelectorAll(".prog").forEach(e => { e.setAttribute("role", "progressbar"); e.setAttribute("aria-label", "Pasos completados"); e.setAttribute("aria-valuemin", "0"); e.setAttribute("aria-valuemax", datos.pasos.length); e.setAttribute("aria-valuenow", n); e.querySelector("i").style.width = (n / datos.pasos.length * 100) + "%"; });
    document.querySelectorAll("p.muted").forEach(e => { if (e.textContent.includes("de 3 pasos completados") || e.dataset.progreso) { e.dataset.progreso = "1"; e.textContent = n + " de " + datos.pasos.length + " pasos completados"; } });
}
progreso();
if (q("#actividad")) {
    if (location.search.includes("editar")) { q("#nombre").value = datos.nombre; q("#asignatura").value = datos.asignatura; q("#fecha").value = datos.fecha; }
    q("#actividad").addEventListener("submit", e => { e.preventDefault(); datos.nombre = q("#nombre").value.trim(); datos.asignatura = q("#asignatura").value.trim(); datos.fecha = q("#fecha").value; if (!datos.nombre || !datos.asignatura) { alert("Completa el nombre y la asignatura."); return; } if (!location.search.includes("editar")) datos.pasos = inicial.pasos.map(p => ({ ...p, hecho: false })); guardar(); location.href = "03_detalle_actividad.html"; });
}
if (q("#recordatorio")) { q("#recordatorio").value = datos.recordatorio; q("#recordatorio").onchange = e => { datos.recordatorio = e.target.value; guardar(); }; }
function boton(txt, accion, etiqueta) { let b = document.createElement("button"); b.textContent = txt; b.type = "button"; b.setAttribute("aria-label", etiqueta); b.onclick = accion; return b; }
function mostrar() {
    const lista = q("#lista-pasos"); lista.replaceChildren();
    datos.pasos.forEach((p, i) => {
        let card = document.createElement("div"); card.className = "card step";
        let check = document.createElement("input"); check.type = "checkbox"; check.id = "paso-" + i; check.checked = p.hecho;
        check.onchange = () => { p.hecho = check.checked; guardar(); progreso(); q("#estado-pasos").textContent = check.checked ? "Paso completado." : "Paso pendiente."; actualizarInicio(); };
        let label = document.createElement("label"); label.className = "labels"; label.htmlFor = check.id; label.textContent = (i + 1) + ". " + p.nombre + " (" + p.min + " min)";
        card.append(check, label, boton("Editar", () => { let n = prompt("Nombre del paso", p.nombre); if (n && n.trim()) { p.nombre = n.trim(); guardar(); mostrar(); q("#paso-" + i).focus(); } }, "Editar " + p.nombre));
        if (i > 0) card.append(boton("Subir", () => { [datos.pasos[i - 1], datos.pasos[i]] = [datos.pasos[i], datos.pasos[i - 1]]; guardar(); mostrar(); q("#paso-" + (i - 1)).focus(); }, "Subir " + p.nombre));
        lista.append(card);
    }); progreso(); actualizarInicio();
}
function actualizarInicio() { let a = q("#iniciar"); if (siguiente() < 0) { a.textContent = "Ver progreso"; a.href = "06_progreso_confirmado.html"; } else { a.textContent = "Empezar paso " + (siguiente() + 1); a.href = "05_modo_enfoque.html"; } }
if (q("#lista-pasos")) { mostrar(); q("#agregar").onclick = () => { let n = prompt("Nombre del nuevo paso"); if (n && n.trim()) { datos.pasos.push({ nombre: n.trim(), min: 15, hecho: false }); guardar(); mostrar(); q("#paso-" + (datos.pasos.length - 1)).focus(); } }; }
if (q("#reloj")) {
    let i = siguiente(); if (i < 0) { location.replace("06_progreso_confirmado.html"); } else {
        q("#numero").textContent = "Paso " + (i + 1); q("#nombre-paso").textContent = datos.pasos[i].nombre;
        let segundos = 25 * 60, pausa = false; function reloj() { q("#reloj").textContent = Math.floor(segundos / 60) + ":" + String(segundos % 60).padStart(2, "0"); }
        document.querySelectorAll("[name=min]").forEach(r => r.onchange = () => { segundos = Number(r.value) * 60; reloj(); });
        q("#pausar").onclick = () => { pausa = !pausa; q("#pausar").textContent = pausa ? "Reanudar" : "Pausar"; q("#estado").textContent = pausa ? "En pausa" : "En curso"; };
        setInterval(() => { if (!pausa && segundos > 0) { segundos--; reloj(); } }, 1000);
        q("#terminar").onclick = () => { datos.pasos[i].hecho = true; guardar(); };
    }
}
if (q("#siguiente")) { let i = siguiente(); q("#siguiente").textContent = i < 0 ? "Todos los pasos completados" : datos.pasos[i].nombre + " (" + datos.pasos[i].min + " min)"; if (i < 0) q('a[href="05_modo_enfoque.html"]').href = "01_hoy.html"; }

if (q("#hoy-paso")) { let i = siguiente(); q("#hoy-paso").textContent = i < 0 ? "Todos los pasos completados" : datos.pasos[i].nombre + " (" + datos.pasos[i].min + " min)"; if (i < 0) { let a = q(".hl .btn"); a.textContent = "Ver progreso"; a.href = "06_progreso_confirmado.html"; } }
