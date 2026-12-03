/* =====================================================================
   3DS · TIENDA — lógica compartida
   Pedido (carrito) -> WhatsApp, cotizador, grilla, ficha de producto,
   efectos (tilt, reveal por capas, HUD de altura Z).
   ===================================================================== */
(() => {
  "use strict";
  const T = window.TIENDA, P = window.PRODUCTOS || [], CATS = window.CATEGORIAS || [];
  const BASE = document.documentElement.dataset.base || "";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const clp = n => "$" + Math.round(n).toLocaleString("es-CL");
  const foto = (p, sm) => `${BASE}img/p/${p}${sm ? "-sm" : ""}.webp`;
  const byId = id => P.find(p => p.id === id);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------------- íconos ---------------- */
  const I = {
    bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>',
    minus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14"><path d="M5 12h14"/></svg>',
    plusS: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14"><path d="M12 5v14M5 12h14"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19.05 4.91A9.82 9.82 0 0 0 12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21c5.46 0 9.91-4.45 9.91-9.91a9.83 9.83 0 0 0-2.9-7.01Zm-7.01 15.24a8.23 8.23 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24a8.2 8.2 0 0 1 5.83 2.42 8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.25 8.23Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.13-.15.17-.25.25-.42.08-.17.04-.31-.02-.43-.06-.13-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.22-.16-.47-.28Z"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
    truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17.5" cy="17.5" r="1.8"/></svg>',
    hand: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 3l2.4 5 5.6.8-4 3.9.9 5.5L12 15.6 7.1 18.2l.9-5.5-4-3.9 5.6-.8L12 3Z"/></svg>',
    layers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    rotate: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3"/><path d="M18 3v4h-4M6 21v-4h4"/></svg>',
  };
  window.ICONOS = I;

  /* ---------------- arte generado (productos sin foto) ---------------- */
  let uid = 0;
  function arte(tipo) {
    const g = "g" + (++uid), s = "s" + uid, l = "l" + uid;
    const defs = `<defs>
      <linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1c2"/><stop offset=".35" stop-color="#e9b949"/><stop offset=".7" stop-color="#a6720f"/><stop offset="1" stop-color="#f3cf6e"/></linearGradient>
      <linearGradient id="${s}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7a520a"/><stop offset=".5" stop-color="#e2ad3c"/><stop offset="1" stop-color="#6d4807"/></linearGradient>
      <pattern id="${l}" width="4" height="3" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="rgba(0,0,0,.16)"/></pattern></defs>`;
    const L = d => `<path d="${d}" fill="url(#${l})"/>`;
    const A = {
      trofeo: (() => {
        const cup = "M60 30h80c0 0 2 52-14 70-8 9-16 12-26 13-10-1-18-4-26-13C58 82 60 30 60 30Z";
        const hl = "M60 40H40c0 26 14 36 26 38l2-8c-9-2-17-8-18-22h12Z", hr = "M140 40h20c0 26-14 36-26 38l-2-8c9-2 17-8 18-22h-12Z";
        const stem = "M92 112h16v26H92Z", base1 = "M74 138h52v12H74Z", base2 = "M62 150h76v22H62Z";
        return `<svg viewBox="0 0 200 200">${defs}<g fill="url(#${g})"><path d="${hl}" fill="url(#${s})"/><path d="${hr}" fill="url(#${s})"/><path d="${cup}"/><path d="${stem}" fill="url(#${s})"/><path d="${base1}"/><path d="${base2}" fill="url(#${s})"/></g>${L(cup)}${L(base2)}<path d="M100 48l5 10 11 1.6-8 7.7 2 11-10-5.3-10 5.3 2-11-8-7.7 11-1.6Z" fill="#0b0b0c" opacity=".55"/><ellipse cx="100" cy="30" rx="40" ry="5" fill="#5a3c06" opacity=".7"/></svg>`;
      })(),
      corporativo: (() => {
        const top = "M100 34 160 66 100 98 40 66Z", lf = "M40 66v66l60 32V98Z", rt = "M160 66v66l-60 32V98Z";
        return `<svg viewBox="0 0 200 200">${defs}<path d="${lf}" fill="url(#${s})"/><path d="${rt}" fill="url(#${g})"/><path d="${top}" fill="#f8dc94"/>${L(lf)}${L(rt)}<g transform="matrix(.86 -.5 0 1 112 124)"><text x="0" y="0" font-family="Bricolage Grotesque,sans-serif" font-weight="700" font-size="20" fill="#0b0b0c" opacity=".7">LOGO</text></g><path d="M100 34v64" stroke="#0b0b0c" stroke-opacity=".15"/><path d="M70 50l60 32" stroke="#0b0b0c" stroke-opacity=".25" stroke-width="6"/></svg>`;
      })(),
      nfc: (() => {
        const tag = "M60 70a20 20 0 0 1 20-20h70a20 20 0 0 1 20 20v60a20 20 0 0 1-20 20H80a20 20 0 0 1-20-20Z";
        return `<svg viewBox="0 0 200 200">${defs}<circle cx="44" cy="100" r="20" fill="none" stroke="url(#${s})" stroke-width="7"/><path d="${tag}" fill="url(#${g})"/>${L(tag)}<circle cx="78" cy="100" r="7" fill="#0b0b0c" opacity=".75"/><g fill="none" stroke="#0b0b0c" stroke-opacity=".6" stroke-width="5" stroke-linecap="round"><path d="M110 84a22 22 0 0 1 0 32"/><path d="M124 74a36 36 0 0 1 0 52"/><path d="M138 64a50 50 0 0 1 0 72"/></g></svg>`;
      })(),
      diseno: (() => {
        return `<svg viewBox="0 0 200 200">${defs}<g fill="none" stroke="url(#${g})" stroke-width="2.4"><path d="M100 30 160 64v72l-60 34-60-34V64Z"/><path d="M40 64l60 34 60-34M100 98v72"/><path d="M70 47l60 34M130 47 70 81" stroke-opacity=".35"/><path d="M40 100l60 34 60-34" stroke-opacity=".35"/></g><g fill="#f8dc94">${[[100,30],[160,64],[160,136],[100,170],[40,136],[40,64],[100,98]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5"/>`).join("")}</g><circle cx="100" cy="98" r="11" fill="none" stroke="#e9b949" stroke-width="1.5" stroke-dasharray="3 3"/></svg>`;
      })(),
      mascota: (() => {
        // huella dorada con corazón grabado en la almohadilla
        const pad = "M100 176c-34 0-56-15-56-38 0-20 16-32 29-46 10-11 17-15 27-15s17 4 27 15c13 14 29 26 29 46 0 23-22 38-56 38Z";
        const toe = (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="16" ry="22" transform="rotate(${r} ${x} ${y})"/>`;
        const heart = "M100 158c-12-8-21-15-21-25a10 10 0 0 1 21-5 10 10 0 0 1 21 5c0 10-9 17-21 25Z";
        return `<svg viewBox="0 0 200 200">${defs}<g fill="url(#${s})">${toe(44, 92, -32)}${toe(156, 92, 32)}</g><g fill="url(#${g})">${toe(76, 52, -10)}${toe(124, 52, 10)}<path d="${pad}"/></g>${L(pad)}<g fill="url(#${l})">${toe(76, 52, -10)}${toe(124, 52, 10)}</g><path d="${heart}" fill="#0b0b0c" opacity=".55"/><path d="${pad}" fill="none" stroke="#fff1c2" stroke-opacity=".35" stroke-width="1.2"/></svg>`;
      })(),
    };
    return A[tipo] || A.diseno;
  }
  window.ARTE = arte;

  /* ---------------- precio ---------------- */
  // suma de una opción; "sumaSi" cambia la suma cuando otra opción tiene cierto valor (ej. licencia de la colección)
  const sumaDe = (v, sel = []) => v.sumaSi && (sel[v.sumaSi.opcion] ?? 0) === v.sumaSi.valor ? v.sumaSi.suma : v.suma;
  function precio(prod, sel = []) {
    let base = prod.precio, suma = 0, x = 1;
    (prod.opciones || []).forEach((o, i) => {
      const v = o.valores[sel[i] ?? 0];
      if (!v) return;
      if (v.precio != null) base = v.precio;
      if (v.suma) suma += sumaDe(v, sel);
      if (v.x) x *= v.x;
    });
    return (base + suma) * x;
  }
  const precioDesde = prod => {
    if (prod.cotizar) return prod.precio;
    let min = Infinity;
    const opts = prod.opciones || [];
    const rec = (i, sel) => { if (i === opts.length) { min = Math.min(min, precio(prod, sel)); return; } opts[i].valores.forEach((_, j) => rec(i + 1, [...sel, j])); };
    rec(0, []);
    return min === Infinity ? prod.precio : min;
  };

  /* ---------------- pedido (carrito) ---------------- */
  const KEY = "3ds-pedido-v1";
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem(KEY) || "[]").filter(l => byId(l.id)); } catch { cart = []; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch {} };

  function addToCart(id, sel = [], texto = "", qty = 1) {
    const k = id + "|" + sel.join(",") + "|" + texto;
    const ex = cart.find(l => l.k === k);
    if (ex) ex.qty += qty; else cart.push({ k, id, sel, texto, qty });
    save(); renderCart(); bumpBag();
    toast(`${byId(id).nombre} agregado al pedido`, "Ver pedido", openCart);
  }
  const optsTxt = l => {
    const p = byId(l.id);
    const parts = (p.opciones || []).map((o, i) => `${o.nombre}: ${o.valores[l.sel[i] ?? 0].txt}`);
    if (l.texto) parts.push(`Texto: “${l.texto}”`);
    return parts;
  };
  const total = () => cart.reduce((s, l) => s + precio(byId(l.id), l.sel) * l.qty, 0);
  const count = () => cart.reduce((s, l) => s + l.qty, 0);

  function waLink(msg) { return `https://wa.me/${T.whatsapp}?text=${encodeURIComponent(msg)}`; }
  window.WA = waLink;

  function cartMessage() {
    const nombre = $("#ped-nombre")?.value.trim(), comuna = $("#ped-comuna")?.value.trim();
    let m = `Hola ${T.marca}! Quiero hacer este pedido:\n\n`;
    cart.forEach((l, i) => {
      const p = byId(l.id);
      m += `${i + 1}. ${p.nombre} ×${l.qty} — ${clp(precio(p, l.sel) * l.qty)}\n`;
      optsTxt(l).forEach(t => (m += `   · ${t}\n`));
    });
    m += `\nTotal estimado: ${clp(total())} (sin despacho)\n`;
    if (nombre) m += `\nNombre: ${nombre}`;
    if (comuna) m += `\nComuna / ciudad: ${comuna}`;
    m += `${nombre || comuna ? "\n\n" : "\n"}(Pedido armado en ${T.urlSitio.replace("https://", "")})`;
    return m;
  }

  /* ---------------- UI global inyectada ---------------- */
  function mountChrome() {
    document.body.insertAdjacentHTML("beforeend", `
      <div class="hud" aria-hidden="true"><div class="hud__bar"><i></i></div><div>Z <b id="hud-z">000.00</b> mm · Capa <b id="hud-c">0000</b></div></div>
      <a class="wa-float" href="${waLink(`Hola ${T.marca}! Tengo una consulta.`)}" target="_blank" rel="noopener" aria-label="Escríbenos por WhatsApp">${I.wa}</a>
      <div class="scrim" id="scrim"></div>
      <aside class="drawer" id="drawer" aria-label="Tu pedido" aria-hidden="true">
        <div class="drawer__head"><div><div class="capa" style="margin-bottom:6px"><b>Tu pedido</b></div><h2>Fabricado a pedido</h2></div><button class="x" data-close aria-label="Cerrar">${I.x}</button></div>
        <div class="drawer__body" id="cart-body"></div>
        <div class="drawer__foot" id="cart-foot"></div>
      </aside>
      <div class="modal" id="cotizar" role="dialog" aria-modal="true" aria-labelledby="cot-t" aria-hidden="true">
        <div class="modal__box">
          <button class="x" data-close aria-label="Cerrar">${I.x}</button>
          <div class="capa"><b>Cotización</b> · respuesta en menos de 24 h hábiles</div>
          <h2 class="h-md" id="cot-t">Cuéntanos tu <span class="it">idea</span>.</h2>
          <p>Completa lo que sepas. Te llega todo armado a nuestro WhatsApp y te respondemos con propuesta, plazo y precio.</p>
          ${formCotizar("m")}
        </div>
      </div>
      <div class="toast" id="toast" role="status" aria-live="polite"><span></span><button type="button"></button></div>`);

    $("#scrim").addEventListener("click", closeAll);
    $$("[data-close]").forEach(b => b.addEventListener("click", closeAll));
    document.addEventListener("keydown", e => { if (e.key === "Escape") closeAll(); });
    $("#cotizar").addEventListener("click", e => { if (e.target.id === "cotizar") closeAll(); });
    bindForms();
    renderCart();
  }

  const TIPOS = ["Trofeos y medallas", "Regalos corporativos", "Llaveros NFC", "Diseño / modelado 3D", "Mapas y maquetas", "Mascota en 3D", "Otro"];
  const TIPO_DE = { trofeos: 0, corporativo: 1, "llaveros-nfc": 2, "diseno-medida": 3, "mapa-santiago-oriente": 4, "mapa-provincia-santiago": 4, "mascota-3d": 5 };

  function formCotizar(px, tipoSel = 0) {
    return `<form class="form" data-cotizar-form novalidate>
      <div class="field field--full"><fieldset><legend>¿Qué necesitas?</legend><div class="seg" style="margin-top:8px">
        ${TIPOS.map((t, i) => `<label><input type="radio" name="tipo" value="${t}" ${i === tipoSel ? "checked" : ""}><span>${t}</span></label>`).join("")}
      </div></fieldset></div>
      <div class="field"><label for="${px}-cant">Cantidad aprox.</label><input id="${px}-cant" name="cantidad" inputmode="numeric" placeholder="Ej: 40"></div>
      <div class="field"><label for="${px}-fecha">¿Para cuándo?</label><input id="${px}-fecha" name="fecha" placeholder="Ej: 15 de diciembre"></div>
      <div class="field"><label for="${px}-nom">Tu nombre</label><input id="${px}-nom" name="nombre" autocomplete="name" placeholder="Nombre y apellido"></div>
      <div class="field"><label for="${px}-emp">Empresa / club <span style="opacity:.6">(opcional)</span></label><input id="${px}-emp" name="empresa" autocomplete="organization" placeholder="Ej: Liga Andes"></div>
      <div class="field field--full"><label for="${px}-det">Detalle</label><textarea id="${px}-det" name="detalle" placeholder="Ej: 12 trofeos para torneo de pádel, 3 categorías, con logo del club y nombre del ganador."></textarea></div>
      <div class="form__foot"><small>¿Tienes logo o referencias? Envíalos en el mismo chat de WhatsApp.</small><button class="btn btn--wa" type="submit">${I.wa} Enviar por WhatsApp</button></div>
    </form>`;
  }
  window.FORM_COTIZAR = formCotizar;

  /* formulario de la página "Tu mascota en 3D" (mismo envío a WhatsApp) */
  const PIEZAS_MASCOTA = ["Busto", "Memorial con nombre y fechas", "Figura de cuerpo completo"];
  const MOTIVOS_MASCOTA = ["Para regalar", "En su memoria", "Para mí"];
  function formMascota(px, sel = 0) {
    const seg = (name, arr, on, pre = "") => arr.map((t, i) => `<label><input type="radio" name="${name}" value="${pre}${t}" ${i === on ? "checked" : ""}><span>${t}</span></label>`).join("");
    return `<form class="form" data-cotizar-form novalidate>
      <div class="field field--full"><fieldset><legend>¿Qué pieza quieres?</legend><div class="seg" style="margin-top:8px">${seg("tipo", PIEZAS_MASCOTA, sel, "Mascota en 3D · ")}</div></fieldset></div>
      <div class="field field--full"><fieldset><legend>Es…</legend><div class="seg" style="margin-top:8px">${seg("motivo", MOTIVOS_MASCOTA, 0)}</div></fieldset></div>
      <div class="field"><label for="${px}-masc">Nombre de tu mascota</label><input id="${px}-masc" name="mascota" placeholder="Ej: Luna"></div>
      <div class="field"><label for="${px}-esp">Especie y raza</label><input id="${px}-esp" name="especie" placeholder="Ej: Perrita quiltra"></div>
      <div class="field"><label for="${px}-nom">Tu nombre</label><input id="${px}-nom" name="nombre" autocomplete="name" placeholder="Nombre y apellido"></div>
      <div class="field"><label for="${px}-fecha">¿Para cuándo?</label><input id="${px}-fecha" name="fecha" placeholder="Ej: cumpleaños, 20 de diciembre"></div>
      <div class="field field--full"><label for="${px}-det">Cuéntanos de ella o él</label><textarea id="${px}-det" name="detalle" placeholder="Ej: negra con una mancha blanca en el pecho y una oreja caída. Me gustaría su nombre en la base."></textarea></div>
      <div class="form__foot"><small>Después envíanos 3 a 6 fotos en el mismo chat: de frente, de perfil y de cuerpo entero.</small><button class="btn btn--wa" type="submit">${I.wa} Enviar por WhatsApp</button></div>
    </form>`;
  }

  function bindForms() {
    $$("[data-cotizar-form]").forEach(f => {
      if (f.dataset.bound) return; f.dataset.bound = 1;
      f.addEventListener("submit", e => {
        e.preventDefault();
        const d = Object.fromEntries(new FormData(f));
        let m = `Hola ${T.marca}! Quiero cotizar: *${d.tipo}*\n`;
        if (d.motivo) m += `\nEs: ${d.motivo}`;
        if (d.mascota) m += `\nMi mascota: ${d.mascota}`;
        if (d.especie) m += `\nEspecie y raza: ${d.especie}`;
        if (d.cantidad) m += `\nCantidad: ${d.cantidad}`;
        if (d.fecha) m += `\nFecha requerida: ${d.fecha}`;
        if (d.nombre) m += `\nNombre: ${d.nombre}`;
        if (d.empresa) m += `\nEmpresa / club: ${d.empresa}`;
        if (d.detalle) m += `\n\nDetalle: ${d.detalle}`;
        m += `\n\n(Enviado desde ${T.urlSitio.replace("https://", "")})`;
        window.open(waLink(m), "_blank", "noopener");
      });
    });
  }

  function openCotizar(tipo = 0) {
    const r = $$('#cotizar input[name="tipo"]'); if (r[tipo]) r[tipo].checked = true;
    closeAll(); $("#cotizar").classList.add("on"); $("#cotizar").setAttribute("aria-hidden", "false"); $("#scrim").classList.add("on");
    document.body.style.overflow = "hidden";
    setTimeout(() => $("#cotizar input:checked")?.focus(), 300);
  }
  function openCart() {
    closeAll(); $("#drawer").classList.add("on"); $("#drawer").setAttribute("aria-hidden", "false"); $("#scrim").classList.add("on");
    document.body.style.overflow = "hidden";
  }
  function closeAll() {
    ["#drawer", "#cotizar"].forEach(s => { $(s)?.classList.remove("on"); $(s)?.setAttribute("aria-hidden", "true"); });
    $("#scrim")?.classList.remove("on"); document.body.style.overflow = "";
  }
  window.openCotizar = openCotizar; window.openCart = openCart;

  function bumpBag() { $$(".bag").forEach(b => { b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump"); }); }

  function lineThumb(p) {
    return p.fotos ? `<img src="${foto(p.fotos[0], 1)}" alt="" loading="lazy">` : arte(p.arte);
  }

  function renderCart() {
    const n = count();
    $$(".bag__n").forEach(b => { b.textContent = n; b.classList.toggle("on", n > 0); });
    const body = $("#cart-body"), foot = $("#cart-foot");
    if (!body) return;
    if (!cart.length) {
      body.innerHTML = `<div class="drawer__empty"><span class="it">Aún vacío.</span>Elige piezas de la colección y te las enviamos armadas a WhatsApp para confirmar.</div>`;
      foot.innerHTML = `<a class="btn btn--ghost btn--block" href="${BASE}index.html#coleccion" data-close-link>Ver la colección</a>`;
      foot.querySelector("[data-close-link]").addEventListener("click", closeAll);
      return;
    }
    body.innerHTML = cart.map((l, i) => {
      const p = byId(l.id);
      return `<div class="line">
        <div class="line__img">${lineThumb(p)}</div>
        <div><div class="line__name">${esc(p.nombre)}</div><div class="line__opts">${optsTxt(l).map(esc).join("<br>")}</div>
          <div class="qty"><button data-q="${i}" data-d="-1" aria-label="Quitar uno">${I.minus}</button><span>${l.qty}</span><button data-q="${i}" data-d="1" aria-label="Agregar uno">${I.plusS}</button></div>
          <button class="rm" data-rm="${i}">Quitar</button></div>
        <div class="line__price">${clp(precio(p, l.sel) * l.qty)}</div></div>`;
    }).join("");
    let nom = "", com = "";
    try { const d = JSON.parse(localStorage.getItem("3ds-datos") || "{}"); nom = d.n || ""; com = d.c || ""; } catch {}
    foot.innerHTML = `
      <div class="drawer__fields">
        <div class="field"><label for="ped-nombre">Nombre</label><input id="ped-nombre" value="${esc(nom)}" autocomplete="name"></div>
        <div class="field"><label for="ped-comuna">Comuna / ciudad</label><input id="ped-comuna" value="${esc(com)}" autocomplete="address-level2"></div>
      </div>
      <div class="total"><span class="mono muted">Total estimado</span><b>${clp(total())}</b></div>
      <a class="btn btn--wa btn--block" id="send-cart" href="#" target="_blank" rel="noopener">${I.wa} Enviar pedido por WhatsApp</a>
      <p class="drawer__note">Todo se fabrica a pedido. Confirmamos plazo (${T.plazoGeneral}), despacho y forma de pago por WhatsApp antes de empezar a imprimir.</p>`;
    $$("[data-q]", body).forEach(b => b.addEventListener("click", () => {
      const l = cart[+b.dataset.q]; l.qty += +b.dataset.d; if (l.qty < 1) cart.splice(+b.dataset.q, 1); save(); renderCart();
    }));
    $$("[data-rm]", body).forEach(b => b.addEventListener("click", () => { cart.splice(+b.dataset.rm, 1); save(); renderCart(); }));
    const send = $("#send-cart");
    const upd = () => {
      send.href = waLink(cartMessage());
      try { localStorage.setItem("3ds-datos", JSON.stringify({ n: $("#ped-nombre").value, c: $("#ped-comuna").value })); } catch {}
    };
    upd(); $("#ped-nombre").addEventListener("input", upd); $("#ped-comuna").addEventListener("input", upd);
  }

  let toastT;
  function toast(msg, btn, fn) {
    const t = $("#toast"); if (!t) return;
    t.querySelector("span").textContent = msg;
    const b = t.querySelector("button"); b.textContent = btn || ""; b.style.display = btn ? "" : "none"; b.onclick = () => { t.classList.remove("on"); fn && fn(); };
    t.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 3600);
  }

  /* ---------------- tarjeta de producto ---------------- */
  function href(p) { return p.enlace ? BASE + p.enlace : `${BASE}producto.html?id=${p.id}`; }
  function card(p, i = 0) {
    const desde = p.cotizar || (p.opciones || []).some(o => o.valores.some(v => v.precio != null || v.x)) ? "desde" : "";
    const img = p.fotos
      ? (p.fotos[1]
        ? `<img class="card__img card__img--1" src="${foto(p.fotos[0], 1)}" alt="${esc(p.nombre)} impreso en 3D" loading="lazy" decoding="async" width="640" height="640"><img class="card__img card__img--2" src="${foto(p.fotos[1], 1)}" alt="" loading="lazy" decoding="async" width="640" height="640">`
        : `<img class="card__img card__img--only" src="${foto(p.fotos[0], 1)}" alt="${esc(p.nombre)} impreso en 3D" loading="lazy" width="640" height="640">`)
      : `<div class="arte">${arte(p.arte)}</div>`;
    return `<article class="card rv" style="--d:${(i % 4) * 0.07}s" data-cat="${p.categoria}">
      <a href="${href(p)}" class="card__link" aria-label="${esc(p.nombre)}">
        <div class="card__stage">${p.etiqueta ? `<span class="tag">${esc(p.etiqueta)}</span>` : ""}<div class="card__shadow"></div>${img}</div>
      </a>
      <button class="card__quick" data-quick="${p.id}" aria-label="${p.cotizar ? "Cotizar" : "Agregar al pedido"}: ${esc(p.nombre)}">${p.cotizar ? I.arrow : I.plus}</button>
      <div class="card__info">
        <a href="${href(p)}" class="card__name">${esc(p.nombre)}</a>
        <span class="card__price">${p.precio == null ? `A cotizar${p.unidad ? ` <small>por ${p.unidad}</small>` : ""}` : `${desde ? `<small>${desde}</small>` : ""}${clp(precioDesde(p))}${p.unidad ? ` <small>${p.unidad}</small>` : ""}`}</span>
        <p class="card__sum">${esc(p.resumen)}</p>
      </div></article>`;
  }

  function bindCards(root = document) {
    $$("[data-quick]", root).forEach(b => {
      if (b.dataset.bound) return; b.dataset.bound = 1;
      b.addEventListener("click", e => {
        e.preventDefault();
        const p = byId(b.dataset.quick);
        if (p.cotizar) openCotizar(TIPO_DE[p.id] ?? 6); else addToCart(p.id, (p.opciones || []).map(() => 0));
      });
    });
    if (matchMedia("(hover: hover)").matches) $$(".card__stage", root).forEach(tilt);
    observe(root);
  }
  window.bindCards = bindCards;

  function tilt(el) {
    if (el.dataset.tilt) return; el.dataset.tilt = 1;
    el.addEventListener("pointermove", e => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.setProperty("--ry", (x - .5) * 14 + "deg"); el.style.setProperty("--rx", (.5 - y) * 12 + "deg");
      el.style.setProperty("--mx", x * 100 + "%"); el.style.setProperty("--my", y * 100 + "%");
    });
    el.addEventListener("pointerleave", () => { el.style.setProperty("--ry", "0deg"); el.style.setProperty("--rx", "0deg"); });
  }

  /* ---------------- grilla de colección ---------------- */
  function mountGrid() {
    const grid = $("#grid"), filt = $("#filters");
    if (!grid) return;
    const lim = grid.dataset.cat, ids = grid.dataset.ids; // data-ids="a,b,c": muestra solo esas piezas, en ese orden
    // sin data-ids, las piezas siguen el orden de CATEGORIAS en catalogo.js (y dentro de cada una, el de PRODUCTOS)
    const ordenCat = id => { const i = CATS.findIndex(c => c.id === id); return i < 0 ? 99 : i; };
    const list = ids ? ids.split(",").map(byId).filter(Boolean) : P.filter(p => !lim || p.categoria === lim).sort((a, b) => ordenCat(a.categoria) - ordenCat(b.categoria));
    grid.innerHTML = list.map(card).join("");
    if (filt) {
      const cats = CATS.filter(c => list.some(p => p.categoria === c.id));
      filt.innerHTML = `<button class="chip" aria-pressed="true" data-f="">Todo <span class="n">${list.length}</span></button>` +
        cats.map(c => `<button class="chip" aria-pressed="false" data-f="${c.id}">${c.nombre} <span class="n">${list.filter(p => p.categoria === c.id).length}</span></button>`).join("");
      $$("[data-f]", filt).forEach(b => b.addEventListener("click", () => {
        $$("[data-f]", filt).forEach(x => x.setAttribute("aria-pressed", x === b));
        const f = b.dataset.f;
        $$(".card", grid).forEach((c, i) => {
          const show = !f || c.dataset.cat === f;
          c.classList.toggle("hidden", !show);
          if (show) { c.classList.remove("in"); requestAnimationFrame(() => setTimeout(() => c.classList.add("in"), 20)); }
        });
        if (history.replaceState) history.replaceState(null, "", f ? `#${f}` : "#coleccion");
      }));
      const h = location.hash.slice(1); const pre = $(`[data-f="${h}"]`, filt); if (h && pre) pre.click();
    }
    bindCards(grid);
  }

  /* ---------------- ficha de producto ---------------- */
  function mountPDP() {
    const root = $("#pdp"); if (!root) return;
    const id = new URLSearchParams(location.search).get("id");
    const p = byId(id);
    if (!p) { root.innerHTML = `<div class="wrap" style="padding:120px 0;text-align:center"><h1 class="h-lg">Esta pieza no está <span class="it">impresa</span> aún.</h1><p class="lead" style="margin:20px auto 30px">Puede que el enlace haya cambiado.</p><a class="btn" href="${BASE}index.html#coleccion">Ver la colección</a></div>`; return; }
    if (p.enlace) { location.replace(BASE + p.enlace); return; }
    const cat = CATS.find(c => c.id === p.categoria);
    const sel = (p.opciones || []).map(() => 0);
    let qty = 1;

    // SEO dinámico
    const url = `${T.urlSitio}/producto.html?id=${p.id}`;
    document.title = `${p.nombre} · Impresión 3D | ${T.marca} Chile`;
    const setMeta = (sel, attr, v) => { let m = $(sel); if (!m) { m = document.createElement("meta"); m.setAttribute(attr.split("=")[0], attr.split("=")[1]); document.head.appendChild(m); } m.setAttribute("content", v); };
    setMeta('meta[name="description"]', "name=description", `${p.nombre}: ${p.resumen} ${p.digital ? `Archivos de producción de ${T.marca}, entrega digital el mismo día hábil.` : `Fabricado a pedido en Santiago por ${T.marca}. Envíos a todo Chile.`}`);
    setMeta('meta[property="og:title"]', "property=og:title", `${p.nombre} · ${T.marca}`);
    setMeta('meta[property="og:description"]', "property=og:description", p.resumen);
    if (p.fotos) setMeta('meta[property="og:image"]', "property=og:image", `${T.urlSitio}/img/p/${p.fotos[0]}.webp`);
    const can = $('link[rel="canonical"]'); if (can) can.href = url;
    const ld = document.createElement("script"); ld.type = "application/ld+json";
    ld.textContent = JSON.stringify([{
      "@context": "https://schema.org", "@type": "Product", name: p.nombre, description: p.descripcion,
      image: (p.fotos || []).map(f => `${T.urlSitio}/img/p/${f}.webp`), brand: { "@type": "Brand", name: T.marca }, sku: p.id, category: cat?.nombre,
      ...(p.precio == null ? {} : { offers: { "@type": "Offer", url, priceCurrency: "CLP", price: precioDesde(p), availability: "https://schema.org/PreOrder", itemCondition: "https://schema.org/NewCondition", seller: { "@type": "Organization", name: T.razonSocial } } }),
      ...(p.precio == null ? { "@type": "Service", brand: undefined, image: undefined, sku: undefined, provider: { "@type": "Organization", name: T.razonSocial, url: T.urlSitio }, areaServed: "CL" } : {}),
    }, {
      "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Tienda", item: T.urlSitio + "/" },
        { "@type": "ListItem", position: 2, name: cat?.nombre, item: `${T.urlSitio}/#${p.categoria}` },
        { "@type": "ListItem", position: 3, name: p.nombre, item: url }],
    }]);
    document.head.appendChild(ld);

    const fotos = p.fotos || [];
    const selector = (p.opciones || []).some(o => o.tipo === "foto"); // diseños con miniatura: la galería sigue al diseño elegido
    // "Más en <categoría>": la misma línea a la vista, sin bajar (la pieza actual va primero y marcada)
    function hermanos(p, cat) {
      const sib = P.filter(x => x.categoria === p.categoria && !x.enlace);
      if (sib.length < 2) return "";
      // orden fijo del catálogo (sirve como selector); si la pieza actual quedaría oculta, pasa al frente
      const MAX = 6, extra = sib.length - MAX, vis = extra > 0 ? MAX - 1 : MAX;
      const orden = sib.indexOf(p) < vis ? sib : [p, ...sib.filter(x => x.id !== p.id)];
      const corto = x => { const [a, b] = x.nombre.split(" · "); return esc(b && a === cat?.nombre ? b : a); }; // "Tapas de válvula · Comida" -> "Comida"
      return `<div class="sib"><div class="sib__label">Más en ${esc(cat?.nombre)}</div><div class="sib__row">${orden.slice(0, extra > 0 ? MAX - 1 : MAX).map(x => `
        <a class="sib__it" href="${BASE}producto.html?id=${x.id}"${x.id === p.id ? ' aria-current="page"' : ""} title="${esc(x.nombre)}">
          <span class="sib__img">${x.fotos ? `<img src="${foto(x.fotos[0], 1)}" alt="" loading="lazy">` : `<span class="arte">${arte(x.arte)}</span>`}</span><span class="sib__name">${corto(x)}</span></a>`).join("")}
        ${extra > 0 ? `<a class="sib__it sib__more" href="${BASE}index.html#${p.categoria}"><span class="sib__img">+${extra + 1}</span><span class="sib__name">Ver todas</span></a>` : ""}</div></div>`;
    }
    root.innerHTML = `<div class="wrap">
      <nav class="crumbs" aria-label="Migas"><a href="${BASE}index.html">Tienda</a><span aria-hidden="true">/</span><a href="${BASE}index.html#${p.categoria}">${esc(cat?.nombre)}</a><span aria-hidden="true">/</span><span>${esc(p.nombre)}</span></nav>
      <div class="pdp__grid">
        <div class="gallery">
          <div class="gallery__stage" id="stage">
            ${fotos.length ? fotos.map((f, i) => `<img src="${foto(f)}" alt="${esc(p.nombre)} — vista ${i + 1}" class="${i === 0 ? "on" : ""}" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} width="1400" height="1400" draggable="false">`).join("") : `<div class="arte">${arte(p.arte)}</div>`}
            ${fotos.length > 1 ? `<div class="gallery__hint">${I.rotate} ${selector ? "Desliza para ver los diseños" : "Arrastra para girar"}</div>` : ""}
          </div>
          ${fotos.length > 1 && !selector ? `<div class="thumbs">${fotos.map((f, i) => `<button aria-label="Vista ${i + 1}" aria-current="${i === 0}" data-i="${i}"><img src="${foto(f, 1)}" alt="" loading="lazy"></button>`).join("")}</div>` : ""}
          ${hermanos(p, cat)}
        </div>
        <div class="pdp__info">
          <div class="capa pdp__cat"><b>${esc(cat?.nombre)}</b> · ${p.digital ? "Archivo digital" : "Fabricado a pedido"}</div>
          <h1>${esc(p.nombre)}</h1>
          <div class="pdp__price">${p.precio == null
            ? `<b id="pp">A cotizar</b><small>según tu proyecto</small>`
            : `<b id="pp">${clp(p.cotizar ? p.precio : precio(p, sel))}</b><small>${p.cotizar ? `desde · ${p.unidad || ""}` : `${p.unidad ? `${esc(p.unidad)} · ` : ""}IVA incluido`}</small>`}</div>
          <p class="pdp__sum">${esc(p.resumen)}</p>
          <div id="opts">${(p.opciones || []).map((o, i) => `
            <div class="opt" data-o="${i}"><div class="opt__label">${esc(o.nombre)} <b data-ol>${esc(o.valores[0].txt)}</b></div>
              <div class="opt__vals${o.tipo === "foto" ? " opt__vals--foto" : ""}">${o.valores.map((v, j) => o.tipo === "color"
                ? `<button class="swatch" aria-pressed="${j === 0}" data-v="${j}" aria-label="${esc(v.txt)}" title="${esc(v.txt)}"><i style="background:${v.hex}"></i></button>`
                : o.tipo === "foto"
                ? `<button class="mini" aria-pressed="${j === 0}" data-v="${j}" aria-label="${esc(v.txt)}" title="${esc(v.txt)}"><img src="${foto(v.mini)}" alt="" loading="lazy" width="240" height="240"></button>`
                : `<button class="chip" aria-pressed="${j === 0}" data-v="${j}">${esc(v.txt)}${v.suma ? ` <small>+${clp(v.suma)}</small>` : ""}</button>`).join("")}</div>
              ${o.valores.some(v => v.pideTexto) ? `<input type="text" maxlength="40" placeholder="Escribe el nombre o frase (máx. 40)" data-texto hidden>` : ""}
            </div>`).join("")}</div>
          <div class="buy">
            ${p.cotizar
              ? `<button class="btn btn--block" style="grid-column:1/-1" id="cot">${I.arrow} Cotizar este proyecto</button>`
              : `<div class="qty"><button data-dq="-1" aria-label="Menos">${I.minus}</button><span id="qn">1</span><button data-dq="1" aria-label="Más">${I.plusS}</button></div>
                 <button class="btn btn--block" id="add">${I.bag} Agregar al pedido</button>
                 <a class="btn btn--wa" id="now" href="#" target="_blank" rel="noopener">${I.wa} Pedir ahora por WhatsApp</a>`}
          </div>
          <ul class="assure">${p.digital ? `
            <li>${I.clock}<span><b>Entrega digital:</b> el mismo día hábil, por correo o WhatsApp.</span></li>
            <li>${I.hand}<span><b>Probados en impresora real:</b> holguras calibradas y piezas sin soportes.</span></li>
            <li>${I.wa}<span><b>Soporte de impresión</b> por WhatsApp si algo no calza.</span></li>` : `
            <li>${I.clock}<span><b>Fabricación:</b> ${T.plazoGeneral}. Cada pieza se imprime para ti.</span></li>
            <li>${I.hand}<span><b>Control 1 a 1:</b> revisamos y terminamos a mano cada pieza antes de enviarla.</span></li>
            <li>${I.truck}<span>${T.envios}.</span></li>`}
            <li>${I.layers}<span><b>${p.digital ? "¿Otro deporte o tu logo?" : "¿Otro color o tamaño?"}</b> ${p.digital ? "Lo modelamos." : "Lo hacemos."} <a href="#" data-cot-link style="color:var(--gold);text-decoration:underline">Pídelo a medida</a>.</span></li>
          </ul>
          ${p.specs ? `<dl class="specs">${Object.entries(p.specs).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl>` : ""}
          <p class="pdp__desc">${esc(p.descripcion)}</p>
        </div>
      </div>
    </div>`;

    // galería: thumbs + arrastrar para girar
    const imgs = $$("#stage img"), th = $$(".thumbs button");
    let cur = 0;
    const show = i => { cur = (i + imgs.length) % imgs.length; imgs.forEach((im, k) => im.classList.toggle("on", k === cur)); th.forEach((b, k) => b.setAttribute("aria-current", k === cur)); };
    th.forEach(b => b.addEventListener("click", () => { show(+b.dataset.i); fotoAOpcion(cur); }));
    const st = $("#stage");
    if (imgs.length > 1) {
      let sx = null, si = 0;
      st.addEventListener("pointerdown", e => { sx = e.clientX; si = cur; st.setPointerCapture(e.pointerId); st.classList.add("used"); });
      st.addEventListener("pointermove", e => { if (sx === null) return; const d = Math.round((e.clientX - sx) / 70); show(si - d); });
      const end = () => { if (sx !== null && cur !== si) fotoAOpcion(cur); sx = null; }; // al soltar, la opción sigue a la foto
      st.addEventListener("pointerup", end); st.addEventListener("pointercancel", end);
    }

    // opciones
    const pp = $("#pp"), now = $("#now"), txt = $("[data-texto]");
    const msgNow = () => {
      const l = { id: p.id, sel, texto: txt && !txt.hidden ? txt.value.trim() : "", qty };
      let m = `Hola ${T.marca}! Quiero pedir:\n\n${p.nombre} ×${qty} — ${clp(precio(p, sel) * qty)}\n`;
      optsTxt(l).forEach(t => (m += `   · ${t}\n`));
      m += `\n${T.urlSitio}/producto.html?id=${p.id}`;
      return m;
    };
    const upd = () => {
      if (!p.cotizar) pp.textContent = clp(precio(p, sel) * qty);
      if (now) now.href = waLink(msgNow());
      // el "+$" de cada chip sigue a la combinación elegida
      $$(".opt").forEach(o => $$("[data-v]", o).forEach(b => { const v = p.opciones[+o.dataset.o].valores[+b.dataset.v], s = $("small", b); if (s && v.suma) s.textContent = "+" + clp(sumaDe(v, sel)); }));
    };
    $$(".opt").forEach(o => {
      const oi = +o.dataset.o;
      $$("[data-v]", o).forEach(b => b.addEventListener("click", () => {
        sel[oi] = +b.dataset.v;
        $$("[data-v]", o).forEach(x => x.setAttribute("aria-pressed", x === b));
        $("[data-ol]", o).textContent = p.opciones[oi].valores[sel[oi]].txt;
        const fv = p.opciones[oi].valores[sel[oi]].foto; if (fv != null && imgs[fv]) show(fv); // la galería muestra la variante elegida
        const t = $("[data-texto]", o); if (t) { t.hidden = !p.opciones[oi].valores[sel[oi]].pideTexto; if (!t.hidden) t.focus(); }
        pp.animate([{ opacity: .3, transform: "translateY(4px)" }, { opacity: 1, transform: "none" }], { duration: 400, easing: "cubic-bezier(.16,1,.3,1)" });
        upd();
      }));
    });
    // foto → opción: si la foto vista corresponde a una variante (foto: N en catalogo.js), se elige esa variante y su precio
    function fotoAOpcion(i) {
      (p.opciones || []).forEach((o, oi) => {
        const vi = o.valores.findIndex(v => v.foto === i);
        if (vi >= 0 && sel[oi] !== vi) $(`.opt[data-o="${oi}"] [data-v="${vi}"]`)?.click();
      });
    }
    txt && txt.addEventListener("input", upd);
    $$("[data-dq]").forEach(b => b.addEventListener("click", () => { qty = Math.max(1, qty + +b.dataset.dq); $("#qn").textContent = qty; upd(); }));
    $("#add")?.addEventListener("click", () => {
      const t = txt && !txt.hidden ? txt.value.trim() : "";
      if (txt && !txt.hidden && !t) { txt.focus(); toast("Escribe el texto del grabado"); return; }
      addToCart(p.id, [...sel], t, qty);
    });
    $("#cot")?.addEventListener("click", () => openCotizar(TIPO_DE[p.id] ?? 6));
    $("[data-cot-link]")?.addEventListener("click", e => { e.preventDefault(); openCotizar(TIPO_DE[p.id] ?? 6); });
    upd();
    // la burbuja flotante de WhatsApp se esconde mientras el botón "Pedir ahora por WhatsApp" está a la vista (no se tapan)
    const wf = $(".wa-float");
    if (now && wf) new IntersectionObserver(([e]) => wf.classList.toggle("off", e.isIntersecting)).observe(now);

    // relacionados
    const rel = $("#rel");
    if (rel) {
      const list = P.filter(x => x.id !== p.id && x.categoria === p.categoria).concat(P.filter(x => x.id !== p.id && x.categoria !== p.categoria && x.destacado)).slice(0, 4);
      rel.innerHTML = list.map(card).join(""); bindCards(rel);
    }
  }

  /* ---------------- Líneas de trofeos: vitrina (data-linea="raqueta" | "pro") ---------------- */
  const HEX_MET = {
    grupo: "conic-gradient(from 200deg,#f2f2f2 0 33%,#f0b83c 0 66%,#c8764a 0)",
    oro: "linear-gradient(135deg,#f7d774,#c98a12 55%,#ffe7a0)",
    plata: "linear-gradient(135deg,#f2f2f2,#8d9096 55%,#ffffff)",
    bronce: "linear-gradient(135deg,#f0a77a,#9c4a22 55%,#ffc9a6)",
  };
  const LINEAS = {
    raqueta: {
      nombre: "Línea Raqueta", hud: "Render · Blender Cycles", stl: "stl-linea-raqueta",
      DEP: [
        { id: "padel", nombre: "Pádel", rasgo: "Pala calada con perforaciones como la real, encajada entre dos alas metálicas." },
        { id: "tenis", nombre: "Tenis", rasgo: "Raqueta con encordado calado y garganta abierta en V." },
        { id: "squash", nombre: "Squash", rasgo: "Cabeza en gota con encordado calado, la silueta inconfundible del squash." },
      ],
      MET: [
        { id: "grupo", nombre: "Podio", op: 3, alto: "Set 1.º · 2.º · 3.º" },
        { id: "oro", nombre: "Oro", op: 0, alto: "Alto 200 mm · base 55 mm" },
        { id: "plata", nombre: "Plata", op: 1, alto: "Alto 193 mm · base 53 mm" },
        { id: "bronce", nombre: "Bronce", op: 2, alto: "Alto 185 mm · base 51 mm" },
      ],
      img: (dep, met) => `${BASE}img/trofeos/${dep.id}-${met.id}.webp`,
      feat: [["4 piezas", "encajes calibrados, sin tornillos"], ["140°", "de giro en el tallo de 8 estrías"], ["PLA Silk", "reflejo metálico + negro profundo"], ["Tu torneo", "nombre y año grabados en la base"]],
    },
    pro: {
      nombre: "Línea PRO", hud: "Render de estudio", stl: "stl-linea-pro", recorte: true,
      DEP: [
        { id: "futbol", nombre: "Fútbol", rasgo: "La pelota clásica flota sobre 6 cintas metálicas que se abren sin tocarla." },
        { id: "basquetbol", nombre: "Básquetbol", rasgo: "Balón naranjo con sus canales, coronando la flama metálica." },
        { id: "voleibol", nombre: "Vóleibol", rasgo: "Balón en blanco, amarillo y azul sobre la flama de cintas." },
        { id: "rugby", nombre: "Rugby", rasgo: "Pelota ovalada blanca, lista para el kick sobre su tee de pateo." },
        { id: "americano", nombre: "Americano", rasgo: "Balón café con cordones blancos apoyado en el tee metálico." },
        { id: "beisbol", nombre: "Béisbol", rasgo: "Bate metálico y pelota con costuras rojas sobre el home plate." },
        { id: "pingpong", nombre: "Ping pong", rasgo: "Dos paletas cruzadas, roja y negra, con la pelota en lo alto." },
      ],
      MET: [
        { id: "grupo", nombre: "Podio", op: 3, alto: "Set 1.º · 2.º · 3.º", n: 4 },
        { id: "oro", nombre: "Oro", op: 0, alto: "1.er lugar · el más alto", n: 1 },
        { id: "plata", nombre: "Plata", op: 1, alto: "2.º lugar", n: 2 },
        { id: "bronce", nombre: "Bronce", op: 2, alto: "3.er lugar", n: 3 },
      ],
      img: (dep, met) => `${BASE}img/p/copa-${dep.id}/${met.n}.webp`,
      feat: [["7 deportes", "fútbol, básquet, vóley, rugby y más"], ["Pelota", "a color, como la real"], ["PLA Silk", "reflejo metálico + negro profundo"], ["Tu torneo", "nombre y año grabados en la base"]],
    },
  };
  function mountLinea() {
    $$("[data-linea]").forEach(root => {
      const L = LINEAS[root.dataset.linea] || LINEAS.raqueta, DEP = L.DEP, MET = L.MET.map(x => ({ ...x, hex: HEX_MET[x.id] }));
      root.classList.toggle("linea--pro", !!L.recorte);
      let d = 0, m = 1;
      root.innerHTML = `<div class="linea__grid">
        <div class="linea__stage">
          <div class="viewport__frame" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
          <div class="linea__hud linea__hud--t" aria-hidden="true"><span>● ${L.hud}</span><span data-l="dims"></span></div>
          <div class="linea__hud linea__hud--b" aria-hidden="true"><span>${L.nombre} · Diseño 3DS</span><span>Modelo <b data-l="sku"></b></span></div>
        </div>
        <div class="linea__panel">
          <div class="linea__tabs" role="tablist" aria-label="Deporte">${DEP.map((x, i) => `<button role="tab" aria-selected="${i === d}" data-d="${i}">${x.nombre}</button>`).join("")}<i class="linea__ink"></i></div>
          <h3 class="linea__name" data-l="name"></h3>
          <p class="linea__rasgo" data-l="rasgo"></p>
          <div class="linea__row">
            <div class="linea__pick">
              <div class="opt__label">Puesto <b data-l="met"></b></div>
              <div class="linea__mets">${MET.map((x, i) => `<button class="linea__met" aria-pressed="${i === m}" data-m="${i}"><i style="background:${x.hex}"></i><span>${x.nombre}</span></button>`).join("")}</div>
            </div>
            <div class="linea__price"><b data-l="precio"></b><small data-l="unidad"></small></div>
          </div>
          <div class="linea__cta">
            <button class="btn btn--gold" data-l="add">Agregar al pedido ${I.plus}</button>
            <a class="btn btn--ghost" data-l="ficha" href="#">Ver ficha</a>
          </div>
          <p class="linea__alt"><a href="#" data-cotizar="0">¿Otro deporte o con tu logo? Lo diseñamos →</a><a href="${BASE}producto.html?id=${L.stl}">Comprar el archivo STL →</a></p>
          <ul class="linea__feat">${L.feat.map(([b, t]) => `<li><b>${b}</b><span>${t}</span></li>`).join("")}</ul>
        </div>
      </div>`;
      const stage = $(".linea__stage", root), q = k => $(`[data-l="${k}"]`, root);
      const tabs = $$("[data-d]", root), mets = $$("[data-m]", root), ink = $(".linea__ink", root);
      const moverInk = () => { const t = tabs[d]; ink.style.width = t.offsetWidth + "px"; ink.style.transform = `translate(${t.offsetLeft}px, ${t.offsetTop - 5}px)`; };
      function pintar(anim = true) {
        const dep = DEP[d], met = MET[m], prod = byId("copa-" + dep.id);
        tabs.forEach((t, i) => t.setAttribute("aria-selected", i === d));
        mets.forEach((b, i) => b.setAttribute("aria-pressed", i === m));
        moverInk();
        q("name").innerHTML = `Copa ${dep.nombre} <span class="it gold">${met.id === "grupo" ? "· podio" : "· " + met.nombre.toLowerCase()}</span>`;
        q("rasgo").textContent = dep.rasgo;
        q("met").textContent = met.nombre;
        q("dims").textContent = met.alto;
        q("sku").textContent = `${dep.id.slice(0, 3).toUpperCase()}-${met.id === "grupo" ? "SET" : met.id.slice(0, 2).toUpperCase()}`;
        if (prod) {
          q("precio").textContent = clp(precio(prod, [met.op, 0]));
          q("unidad").textContent = met.id === "grupo" ? "las 3 copas · IVA incluido" : "IVA incluido · hecho a pedido";
          q("ficha").href = `${BASE}producto.html?id=${prod.id}`;
        }
        // imagen nueva que se "imprime" encima de la anterior
        const img = new Image();
        img.className = "linea__img"; img.decoding = "async";
        img.alt = `Copa de ${dep.nombre.toLowerCase()} 3DS ${met.id === "grupo" ? "en oro, plata y bronce" : "en " + met.nombre.toLowerCase()}, render de estudio`;
        img.src = L.img(dep, met);
        const viejas = $$(".linea__img", stage);
        const entrar = () => {
          if (L.recorte) {
            // fotos transparentes: la anterior (y cualquier armado a medias) se va al instante, sin quedar detrás de la nueva
            [...$$(".linea__img", stage), ...$$(".ens", stage)].forEach(v => {
              v.style.pointerEvents = "none";
              if (!anim || !v.animate) return v.remove();
              v.animate([{ opacity: getComputedStyle(v).opacity }, { opacity: 0 }], { duration: 140, easing: "ease-out", fill: "forwards" }).finished.then(() => v.remove(), () => v.remove());
            });
            stage.insertBefore(img, $(".viewport__frame", stage));
            if (anim) ensamble(img, { n: 6, abre: 0.04, dur: 640 });
            return;
          }
          stage.insertBefore(img, $(".viewport__frame", stage));
          if (anim) ensamble(img, { n: 6, abre: 0.04, dur: 640 }).then(() => viejas.forEach(v => v.remove()));
          else viejas.forEach(v => v.remove());
        };
        img.complete ? entrar() : (img.onload = entrar);
      }
      tabs.forEach(t => t.addEventListener("click", () => { d = +t.dataset.d; pintar(); }));
      mets.forEach(b => b.addEventListener("click", () => { m = +b.dataset.m; pintar(); }));
      q("add").addEventListener("click", () => addToCart("copa-" + DEP[d].id, [MET[m].op, 0]));
      addEventListener("resize", moverInk);
      pintar(false);
      // precarga liviana de las demás vistas cuando la sección se acerca
      new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); DEP.forEach(x => MET.forEach(y => (new Image().src = L.img(x, y)))); } }, { rootMargin: "400px" }).observe(root);
    });
  }

  /* ---------------- efecto "ensamble" ----------------
     La imagen aparece COMPLETA al instante, pero en láminas horizontales separadas (vista explotada,
     con costuras doradas) que se juntan con un pequeño rebote. Usa clones de la misma imagen ya cargada:
     sin librerías ni descargas extra, y al terminar se borran. */
  const quieto = matchMedia("(prefers-reduced-motion: reduce)");
  function ensamble(img, { n = 7, abre = 0.055, dur = 820 } = {}) {
    if (!img || quieto.matches || !img.animate) return Promise.resolve();
    img.style.visibility = "hidden";
    const listo = img.complete && img.naturalWidth ? Promise.resolve() : (img.decode ? img.decode() : Promise.resolve());
    return listo.catch(() => {}).then(() => {
      const w = img.offsetWidth, h = img.offsetHeight;
      if (!w || !h) { img.style.visibility = ""; return; }
      const box = document.createElement("div"); box.className = "ens"; box.setAttribute("aria-hidden", "true");
      box.style.cssText = `left:${img.offsetLeft}px;top:${img.offsetTop}px;width:${w}px;height:${h}px`;
      const gap = Math.max(10, h * abre), c = (n - 1) / 2, anims = [];
      const ease = "cubic-bezier(.2,1.25,.32,1)";
      for (let k = 0; k < n; k++) {
        const s = img.cloneNode(); s.removeAttribute("loading"); s.removeAttribute("id"); s.alt = "";
        s.classList.add("ens__s"); s.style.visibility = ""; s.style.clipPath = `inset(${(k * 100) / n}% 0 ${((n - 1 - k) * 100) / n}% 0)`;
        box.appendChild(s);
        const dy = (k - c) * gap, dx = (k % 2 ? 1 : -1) * w * 0.014, delay = Math.abs(k - c) * 45;
        anims.push(s.animate([{ transform: `translate(${dx}px,${dy}px)`, opacity: 0 }, { opacity: 1, offset: 0.12 }, { transform: "none", opacity: 1 }], { duration: dur, delay, easing: ease, fill: "both" }));
      }
      for (let k = 1; k < n; k++) { // costuras doradas que se cierran con las láminas
        const l = document.createElement("i"); l.className = "ens__seam"; l.style.top = `${(k * 100) / n}%`; box.appendChild(l);
        l.animate([{ transform: `translateY(${(k - 0.5 - c) * gap}px)`, opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 0.9, offset: 0.55 }, { transform: "none", opacity: 0 }], { duration: dur, easing: ease, fill: "both" });
      }
      img.parentElement.appendChild(box);
      return Promise.all(anims.map(a => a.finished)).then(() => { img.style.visibility = ""; box.remove(); });
    });
  }

  /* ---------------- efectos globales ---------------- */
  let io;
  function observe(root = document) {
    // .rv-layer se recorta con clip-path (área visible 0), así que se observa su contenedor
    if (!io) io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const t = e.target._layer || [e.target];
      t.forEach(x => { x.classList.add("in"); if (x.matches(".rv-layer, .manifesto__img")) ensamble(x.querySelector(":scope > img")); }); io.unobserve(e.target);
    }), { threshold: .12, rootMargin: "0px 0px -6% 0px" });
    $$(".rv, .step", root).forEach(el => { if (!el.classList.contains("in")) io.observe(el); });
    $$(".rv-layer, .manifesto__img", root).forEach(el => {
      if (el.classList.contains("in")) return;
      const p = el.parentElement; (p._layer = p._layer || []).push(el); io.observe(p);
    });
  }

  function chrome() {
    // header: ocultar al bajar
    const top = $(".top"); let ly = scrollY;
    const hz = $("#hud-z"), hc = $("#hud-c"), hb = $(".hud__bar i");
    const onScroll = () => {
      const y = scrollY;
      if (top) top.classList.toggle("hide", y > 200 && y > ly && !$(".nav.open"));
      ly = y;
      const max = document.documentElement.scrollHeight - innerHeight || 1, f = Math.min(1, y / max);
      const z = f * 180;
      if (hb) hb.closest(".hud").classList.toggle("on", y > innerHeight * 0.6); // aparece después del hero
      if (hz) { hz.textContent = z.toFixed(2).padStart(6, "0"); hc.textContent = String(Math.round(z / 0.12)).padStart(4, "0"); hb.style.height = f * 100 + "%"; }
    };
    addEventListener("scroll", onScroll, { passive: true }); onScroll();
    // menú móvil
    const bg = $(".burger"), nav = $(".nav");
    bg && bg.addEventListener("click", () => { const o = nav.classList.toggle("open"); bg.setAttribute("aria-expanded", o); });
    $$(".nav a").forEach(a => a.addEventListener("click", () => nav.classList.remove("open")));
    // botones globales
    $$("[data-open-cart]").forEach(b => b.addEventListener("click", e => { e.preventDefault(); openCart(); }));
    $$("[data-cotizar]").forEach(b => b.addEventListener("click", e => { e.preventDefault(); openCotizar(+(b.dataset.cotizar || 0)); }));
    $$("[data-wa]").forEach(a => { a.href = waLink(a.dataset.wa || `Hola ${T.marca}!`); a.target = "_blank"; a.rel = "noopener"; });
    $$("[data-precio]").forEach(el => { const p = byId(el.dataset.precio); if (p) el.textContent = p.precio == null ? "A cotizar" : clp(precioDesde(p)); });
    // precio con opciones elegidas: data-precio-sel="producto:0,1" (ej. archivo + licencia comercial = total)
    $$("[data-precio-sel]").forEach(el => { const [id, s] = el.dataset.precioSel.split(":"); const p = byId(id); if (p) el.textContent = clp(precio(p, s.split(",").map(Number))); });
    // precio de una opción puntual: data-precio-op="producto:opcion:valor" (muestra su suma o su precio)
    $$("[data-precio-op]").forEach(el => { const [id, o, v] = el.dataset.precioOp.split(":"); const val = byId(id)?.opciones?.[+o]?.valores?.[+v]; if (val) el.textContent = clp(val.suma ?? val.precio ?? 0); });
    $$("[data-servicio]").forEach(el => { const v = (window.PRECIOS_SERVICIOS || {})[el.dataset.servicio]; if (v) el.textContent = clp(v); });
    $$("[data-arte]").forEach(el => (el.innerHTML = arte(el.dataset.arte)));
    $$("[data-form-cotizar]").forEach(el => { el.innerHTML = formCotizar("f" + Math.random().toString(36).slice(2, 6), +(el.dataset.formCotizar || 0)); });
    $$("[data-form-mascota]").forEach(el => { el.innerHTML = formMascota("m" + Math.random().toString(36).slice(2, 6), +(el.dataset.formMascota || 0)); });
    // botones "Elegir" de los niveles: marcan la pieza en el formulario y bajan hasta él
    $$("[data-pieza]").forEach(b => b.addEventListener("click", () => { const r = $$('[data-form-mascota] input[name="tipo"]')[+b.dataset.pieza]; if (r) r.checked = true; }));
    bindForms();
    const yr = $("#yr"); if (yr) yr.textContent = new Date().getFullYear();
  }

  /* hero: "a capa." se arma con láminas que entran desde lados alternos (sin la línea de escaneo, que es del trofeo) */
  function mountHero() {
    const pr = $(".hero__print");
    if (pr && !pr.classList.contains("is-sliced")) {
      const txt = pr.dataset.text || pr.textContent, N = 5;
      const sr = document.createElement("span"); sr.className = "sr"; sr.textContent = txt;
      const vis = document.createElement("span"); vis.setAttribute("aria-hidden", "true"); vis.className = "hl";
      [...txt].forEach((ch, i) => {
        if (ch === " ") { vis.append(" "); return; }
        const c = document.createElement("span"); c.className = "hl__c"; c.style.setProperty("--i", i);
        c.dataset.c = ch; // la letra se dibuja con CSS (attr): no suma texto repetido al <h1>
        c.innerHTML = Array.from({ length: N }, (_, k) => `<span class="hl__s" data-c="${ch}" style="--k:${k};--n:${N};--d:${k % 2 ? 1 : -1}"></span>`).join("");
        vis.append(c);
      });
      pr.textContent = ""; pr.append(sr, vis); pr.classList.add("is-sliced");
    }
    // celular: el botón "Ver productos" se ubica exactamente sobre la línea "Capa"
    const poster = $(".hero__poster"), w1 = $(".hero__w--1");
    if (poster && w1) {
      const place = () => { const a = poster.getBoundingClientRect(), b = w1.getBoundingClientRect(); poster.style.setProperty("--morph-y", (b.top - a.top + b.height / 2).toFixed(1) + "px"); };
      place(); addEventListener("resize", place); if (document.fonts) document.fonts.ready.then(place);
    }
    const n = $("[data-n-piezas]");
    if (n && window.PRODUCTOS) n.textContent = "· " + window.PRODUCTOS.filter(p => p.categoria !== "a-pedido").length + " piezas";
  }

  /* portada: vitrina centrada de productos reales.
     Cada producto muestra sus fotos (variantes) en su turno; luz de estudio por producto, brillo que barre la pieza. */
  function mountVitrina() {
    const root = $("[data-vitrina]"); if (!root) return;
    const items = root.dataset.vitrina.split(",").map(byId).filter(p => p && p.fotos && p.fotos.length);
    if (!items.length) return;
    const frame = $(".hv__frame", root), stage = $(".hv__stage", root), nav = $(".hv__nav", root), info = $(".hv__info", root);
    const q = k => $(`[data-hv="${k}"]`, root);
    const T_FOTO = 1900, T_MIN = 3200;            // ms por foto · mínimo por producto
    // color de la luz de estudio según el producto (p.luz en catalogo.js lo puede cambiar: "r, g, b")
    const LUZ = { trofeos: "255, 200, 105", esculturas: "255, 232, 200", mapas: "205, 222, 255", tecnico: "220, 235, 255" };
    const src = f => `${BASE}img/p/${f}.webp`;
    root.style.setProperty("--hv-foto", T_FOTO + 1200 + "ms");
    nav.innerHTML = items.map((p, k) => `<button role="tab" aria-selected="${k === 0}" aria-label="${p.nombre}"><i></i></button>`).join("");
    const bars = $$("button", nav);
    let i = 0, j = 0, timer = 0, pausa = false, turno = 0;
    const quieto2 = quieto.matches;

    // fotos que se pueden mostrar en la vitrina: solo las con fondo transparente (se revisan las esquinas)
    const fotosOk = new Map();
    const transparente = f => new Promise(res => {
      const im = new Image();
      im.onload = () => {
        try {
          const c = document.createElement("canvas"); c.width = c.height = 24;
          const x = c.getContext("2d"); x.drawImage(im, 0, 0, 24, 24);
          const d = x.getImageData(0, 0, 24, 24).data;
          res([0, 23, 552, 575].every(k => d[k * 4 + 3] < 16));
        } catch { res(false); }
      };
      im.onerror = () => res(false);
      im.src = src(f);
    });
    const fotosDe = p => {
      if (!fotosOk.has(p.id)) fotosOk.set(p.id, Promise.all(p.fotos.map(transparente)).then(ok => { const l = p.fotos.filter((_, k) => ok[k]); return l.length ? l : [p.fotos[0]]; }));
      return fotosOk.get(p.id);
    };
    let lista = [items[0].fotos[0]];             // fotos del producto actual
    fotosDe(items[0]).then(l => { if (i === 0) lista = l; });

    // variante de cada foto (opciones con foto: N, p. ej. Oro / Plata / Bronce / Podio) y su precio
    function variante(p, f) {
      const n = p.fotos.indexOf(f);
      let out = null;
      (p.opciones || []).forEach((o, oi) => o.valores.forEach((v, vi) => {
        if (v.foto === n && n >= 0 && !out) { const sel = (p.opciones || []).map(() => 0); sel[oi] = vi; out = { txt: v.txt.split(" ")[0], precio: precio(p, sel) }; }
      }));
      return out;
    }
    function datos(p, f) {
      q("name").textContent = p.nombre.split(" · ")[0];
      const v = variante(p, f);
      q("var").textContent = v ? v.txt : "";
      if (p.cotizar) q("price").textContent = "A cotizar";
      else if (v) q("price").textContent = clp(v.precio);
      else {
        const multi = (p.opciones || []).some(o => o.valores.some(x => x.precio != null || x.suma));
        q("price").textContent = `${multi ? "desde " : ""}${clp(precioDesde(p))}`;
      }
      stage.href = `${BASE}producto.html?id=${p.id}`;
      stage.setAttribute("aria-label", `Ver ${p.nombre}`);
      frame.style.setProperty("--luz", p.luz || LUZ[p.categoria] || "255, 236, 205");
    }
    const reflejo = img => { const r = img.cloneNode(); r.className = "hv__ref"; r.alt = ""; r.removeAttribute("fetchpriority"); r.setAttribute("aria-hidden", "true"); return r; };
    function brillo(url) {
      const b = document.createElement("i"); b.className = "hv__brillo"; b.setAttribute("aria-hidden", "true");
      b.style.setProperty("--m", `url("${url}")`);
      return b;
    }

    // muestra una foto: "producto" = cambio de pieza (entra con luz); "variante" = misma pieza, otra foto (fundido)
    function mostrar(p, f, tipo) {
      const img = new Image();
      img.className = "hv__img"; img.decoding = "async"; img.width = 1400; img.height = 1400;
      img.alt = `${p.nombre}, impresa en 3D por 3DS`;
      img.src = src(f);
      const mio = ++turno; // si cambian rápido, solo entra la última pieza pedida
      const entrar = () => {
        if (mio !== turno) return;
        const anim = !quieto2;
        const viejos = $$(".hv__img:not(.is-out), .hv__ref:not(.is-out), .hv__brillo:not(.is-out)", stage);
        viejos.forEach(v => { if (!anim) return v.remove(); v.classList.add("is-out"); setTimeout(() => v.remove(), 300); });
        // cambio de producto: la pieza anterior sale primero y recién después entra la nueva (sin superponerse)
        const espera = anim && tipo === "producto" && viejos.length ? 300 : 0;
        setTimeout(() => { if (mio === turno) poner(anim); }, espera);
      };
      const poner = anim => {
        $$(".hv__img.is-out, .hv__ref.is-out, .hv__brillo.is-out", stage).forEach(v => { if (tipo === "producto") v.remove(); });
        const ref = reflejo(img), br = brillo(img.src);
        stage.append(ref, img, br);
        if (anim) {
          img.classList.add(tipo === "producto" ? "is-in" : "fade", "vivo");
          ref.classList.add(tipo === "producto" ? "is-in" : "fade");
          br.classList.add("run");
          if (tipo === "producto") { frame.classList.remove("flash"); void frame.offsetWidth; frame.classList.add("flash"); }
        }
        info.classList.remove("swap"); void info.offsetWidth; if (anim) info.classList.add("swap");
        datos(p, f);
      };
      img.complete ? entrar() : (img.onload = entrar, img.onerror = entrar);
    }
    function barra(k, ms) {
      bars.forEach((b, n) => { b.setAttribute("aria-selected", n === k); const ii = $("i", b); ii.style.animation = "none"; void ii.offsetWidth; ii.style.animation = ""; ii.style.animationDuration = n === k ? ms + "ms" : ""; });
    }
    const tiempoFoto = () => Math.max(T_FOTO, lista.length === 1 ? T_MIN : 0);
    function ir(n) {
      i = (n + items.length) % items.length; j = 0;
      const p = items[i];
      lista = [p.fotos[0]];
      mostrar(p, lista[0], "producto");
      fotosDe(p).then(l => { if (items[i] === p) { lista = l; barra(i, l.length > 1 ? l.length * T_FOTO : T_MIN); programar(); } });
      barra(i, T_MIN);
      programar();
    }
    function siguiente() {
      if (j + 1 < lista.length) { j++; mostrar(items[i], lista[j], "variante"); programar(); }
      else ir(i + 1);
    }
    function programar() { clearTimeout(timer); if (!pausa && !quieto2) timer = setTimeout(siguiente, tiempoFoto()); }

    bars.forEach((b, k) => b.addEventListener("click", () => ir(k)));
    $(".hv__arrow--prev", root).addEventListener("click", () => ir(i - 1));
    $(".hv__arrow--next", root).addEventListener("click", () => ir(i + 1));
    // teclado: flechas izquierda / derecha cuando el foco está en la vitrina
    root.addEventListener("keydown", e => { if (e.key === "ArrowLeft") { e.preventDefault(); ir(i - 1); } if (e.key === "ArrowRight") { e.preventDefault(); ir(i + 1); } });
    // celular: deslizar la pieza para cambiar (y que el deslizamiento no abra la ficha)
    let x0 = null, y0 = 0, deslizo = false;
    stage.addEventListener("pointerdown", e => { x0 = e.clientX; y0 = e.clientY; deslizo = false; });
    stage.addEventListener("pointerup", e => {
      if (x0 == null) return;
      const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { deslizo = true; ir(i + (dx < 0 ? 1 : -1)); }
    });
    stage.addEventListener("click", e => { if (deslizo) { e.preventDefault(); deslizo = false; } });
    stage.addEventListener("dragstart", e => e.preventDefault());
    // pausa solo con el mouse sobre la pieza
    frame.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") { pausa = true; root.classList.add("pausa"); clearTimeout(timer); } });
    frame.addEventListener("pointerleave", e => {
      if (e.pointerType !== "mouse") return;
      pausa = false; root.classList.remove("pausa");
      barra(i, (lista.length - j) * T_FOTO || T_MIN); // la barra muestra lo que le queda a este producto
      programar();
    });
    document.addEventListener("visibilitychange", () => { if (document.hidden) clearTimeout(timer); else programar(); });

    // la primera foto ya viene en el HTML (carga rápida): se le suma su reflejo, brillo y datos
    const first = $(".hv__img", stage);
    if (first) { stage.insertBefore(reflejo(first), first); const br = brillo(first.currentSrc || first.src); stage.appendChild(br); if (!quieto2) { first.classList.add("vivo"); br.classList.add("run"); } }
    datos(items[0], items[0].fotos[0]);
    barra(0, T_MIN);
    fotosDe(items[0]).then(l => { if (i === 0 && j === 0) { lista = l; barra(0, l.length > 1 ? l.length * T_FOTO : T_MIN); programar(); } });
    programar();
    // precarga de las primeras fotos de los demás productos cuando el navegador está libre
    (window.requestIdleCallback || (f => setTimeout(f, 1200)))(() => items.slice(1).forEach(p => fotosDe(p)));
  }
  document.addEventListener("DOMContentLoaded", () => {
    mountVitrina();
    mountHero();
    mountChrome();
    mountLinea();
    chrome();
    mountGrid();
    mountPDP();
    $$(".rv-layer img").forEach(() => {});
    observe();
  });
})();
