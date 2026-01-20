/*
  Galaxy's Hats
  - Catálogo estático (sin backend)
  - Carrito con cantidades
  - Botón de WhatsApp que genera el mensaje con productos + links a imágenes

  Cambia esto:
*/
const STORE = {
  whatsappPhoneE164: "522311087897", // formato: 52 + número (sin +, sin espacios). Ej: 521234567890
  email: "kosmoblume@gmail.com",
  city: "Tlapacoyan, Veracruz",
  deliveryNote: "Entrega en ciudad / punto de encuentro (a coordinar)."
};

const productos = [
  {
    id: "nebula-snapback",
    nombre: "Nebula Snapback",
    marca: "Galaxy's Original",
    precio: 499,
    stock: 12,
    imagen: "img/gorra1.jpeg",
    detalles: ["Cierre snapback ajustable", "Bordado frontal", "Visera plana", "Color: negro con acentos morados"]
  },
  {
    id: "orion-trucker",
    nombre: "Orion Trucker",
    marca: "Stellar Co.",
    precio: 459,
    stock: 7,
    imagen: "img/gorra2.jpeg",
    detalles: ["Malla trasera (trucker)", "Visera curva", "Ligera y ventilada", "Color: negro/gris"]
  },
  {
    id: "lunar-beanie",
    nombre: "Lunar Beanie",
    marca: "Nightwear",
    precio: 329,
    stock: 16,
    imagen: "img/gorra3.jpeg",
    detalles: ["Tejido suave", "Talla única", "Ideal para frío", "Color: negro"]
  },
  {
    id: "stellar-dad-hat",
    nombre: "Stellar Dad Hat",
    marca: "Orbit",
    precio: 399,
    stock: 9,
    imagen: "img/gorra4.jpeg",
    detalles: ["Ajuste relajado", "Cinta trasera metálica", "Bordado minimal", "Color: negro"]
  },
  {
    id: "cosmic-5panel",
    nombre: "Cosmic 5-Panel",
    marca: "Nova",
    precio: 479,
    stock: 5,
    imagen: "img/gorra5.jpeg",
    detalles: ["5 paneles", "Tela resistente", "Estilo street", "Color: negro/azul"]
  },
  {
    id: "meteor-visor",
    nombre: "Meteor Visor",
    marca: "Runner",
    precio: 289,
    stock: 10,
    imagen: "img/gorra6.jpeg",
    detalles: ["Visera deportiva", "Banda absorbente", "Ligera", "Color: negro"]
  },
  {
    id: "andromeda-bucket",
    nombre: "Andromeda Bucket",
    marca: "Deep Space",
    precio: 519,
    stock: 4,
    imagen: "img/gorra7.jpeg",
    detalles: ["Tipo bucket", "Protección solar", "Unisex", "Color: negro"]
  },
  // {
  //   id: "eclipse-flatcap",
  //   nombre: "Eclipse Flat Cap",
  //   marca: "Classic",
  //   precio: 549,
  //   stock: 3,
  //   imagen: "img/eclipse_flatcap.png",
  //   detalles: ["Estilo flat cap", "Acabado premium", "Silueta clásica", "Color: negro"]
  // }
];

// -----------------------------
// Helpers
// -----------------------------
const fmtMXN = (n) => n.toLocaleString("es-MX", { style: "currency", currency: "MXN" });
const byId = (id) => document.getElementById(id);

function imageUrl(path){
  // Si está hosteado, window.location.origin sirve perfecto.
  // Si lo abres como archivo local, origin suele ser "null"; regresamos ruta relativa.
  try{
    if (window.location.origin && window.location.origin !== "null") return `${window.location.origin}/${path}`;
  }catch(_){/* noop */}
  return path;
}

function escapeHtml(str){
  return String(str)
    .replaceAll("&","&amp;")
    .replaceAll("<","&lt;")
    .replaceAll(">","&gt;")
    .replaceAll('"',"&quot;")
    .replaceAll("'","&#039;");
}

// -----------------------------
// State (cart)
// -----------------------------
const CART_KEY = "galaxysHats.cart.v1";
let cart = loadCart(); // { [id]: {qty:number} }

function loadCart(){
  try{ return JSON.parse(localStorage.getItem(CART_KEY)) || {}; }
  catch(_){ return {}; }
}
function saveCart(){
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function cartCount(){
  return Object.values(cart).reduce((acc, item) => acc + (item.qty || 0), 0);
}

function cartLines(){
  return Object.entries(cart)
    .map(([id, item]) => {
      const p = productos.find(x => x.id === id);
      if (!p) return null;
      const qty = Math.max(1, Number(item.qty || 1));
      const subtotal = qty * p.precio;
      return { p, qty, subtotal };
    })
    .filter(Boolean);
}

function cartSubtotal(){
  return cartLines().reduce((acc, l) => acc + l.subtotal, 0);
}

// -----------------------------
// DOM
// -----------------------------
const grid = byId("grid");
const q = byId("q");
const brand = byId("brand");
const sort = byId("sort");

const drawer = byId("drawer");
const openCartBtn = byId("openCartBtn");
const closeCartBtn = byId("closeCartBtn");
const drawerBackdrop = byId("drawerBackdrop");
const cartItems = byId("cartItems");
const cartCountEl = byId("cartCount");
const drawerSubtitle = byId("drawerSubtitle");
const subtotalEl = byId("subtotal");
const totalEl = byId("total");
const deliveryEl = byId("delivery");
const clearCartBtn = byId("clearCartBtn");
const sendWhatsAppBtn = byId("sendWhatsAppBtn");
const noteEl = byId("note");

const modal = byId("modal");
const modalBackdrop = byId("modalBackdrop");
const modalClose = byId("modalClose");
const modalContent = byId("modalContent");

// -----------------------------
// Init static text
// -----------------------------
byId("year").textContent = new Date().getFullYear();

const waNumberEl = byId("waNumber");
const waLinkEl = byId("waLink");
waNumberEl.textContent = STORE.whatsappPhoneE164;
waLinkEl.href = `https://wa.me/${STORE.whatsappPhoneE164}`;
waLinkEl.textContent = "Abrir chat";

const mailLink = byId("mailLink");
mailLink.href = `mailto:${STORE.email}`;
mailLink.textContent = STORE.email;
byId("cityText").textContent = STORE.city;

// -----------------------------
// Filters
// -----------------------------
const marcas = Array.from(new Set(productos.map(p => p.marca))).sort();
marcas.forEach(m => {
  const opt = document.createElement("option");
  opt.value = m;
  opt.textContent = m;
  brand.appendChild(opt);
});

[q, brand, sort].forEach(el => el.addEventListener("input", render));

// -----------------------------
// Render catalog
// -----------------------------
function getFiltered(){
  const query = (q.value || "").trim().toLowerCase();
  const brandValue = brand.value || "";

  let list = productos.filter(p => {
    const matchBrand = !brandValue || p.marca === brandValue;
    const haystack = `${p.nombre} ${p.marca} ${p.detalles.join(" ")}`.toLowerCase();
    const matchQuery = !query || haystack.includes(query);
    return matchBrand && matchQuery;
  });

  switch(sort.value){
    case "priceAsc": list = list.slice().sort((a,b)=>a.precio-b.precio); break;
    case "priceDesc": list = list.slice().sort((a,b)=>b.precio-a.precio); break;
    case "stockDesc": list = list.slice().sort((a,b)=>b.stock-a.stock); break;
    default:
      // "featured" deja el orden original
      break;
  }
  return list;
}

function render(){
  const list = getFiltered();
  grid.innerHTML = "";

  if (!list.length){
    grid.innerHTML = `<div class="empty">No encontré nada. O está agotado, o el buscador te odia.</div>`;
    return;
  }

  for (const p of list){
    const card = document.createElement("article");
    card.className = "card";

    const stockBadge = p.stock > 0
      ? `<span class="badge">Stock: ${p.stock}</span>`
      : `<span class="badge badge--warn">Agotado</span>`;

    card.innerHTML = `
      <div class="card__imgWrap">
        <img class="card__img" src="${escapeHtml(p.imagen)}" alt="${escapeHtml(p.nombre)}" loading="lazy" />
        <div class="card__badges">
          ${stockBadge}
          <span class="badge badge--soft">${escapeHtml(p.marca)}</span>
        </div>
      </div>

      <div class="card__body">
        <div class="card__titleRow">
          <h3 class="card__title">${escapeHtml(p.nombre)}</h3>
          <div class="card__price">${fmtMXN(p.precio)}</div>
        </div>

        <div class="card__desc">${escapeHtml(p.detalles.slice(0,2).join(" · "))}</div>

        <div class="card__actions">
          <button class="btn btn--ghost" data-view="${p.id}">Ver detalles</button>
          <button class="btn btn--primary" data-add="${p.id}" ${p.stock<=0 ? "disabled" : ""}>Agregar</button>
        </div>
      </div>
    `;

    grid.appendChild(card);
  }

  // bind buttons
  grid.querySelectorAll("[data-add]").forEach(btn => {
    btn.addEventListener("click", () => addToCart(btn.dataset.add));
  });
  grid.querySelectorAll("[data-view]").forEach(btn => {
    btn.addEventListener("click", () => openModal(btn.dataset.view));
  });

  renderCartBadge();
}

// -----------------------------
// Modal
// -----------------------------
function openModal(id){
  const p = productos.find(x => x.id === id);
  if (!p) return;

  const details = p.detalles.map(d => `<li>${escapeHtml(d)}</li>`).join("");

  modalContent.innerHTML = `
    <div class="modalGrid">
      <div class="modalImg">
        <img src="${escapeHtml(p.imagen)}" alt="${escapeHtml(p.nombre)}" />
      </div>
      <div>
        <div class="modalTitle">${escapeHtml(p.nombre)}</div>
        <div class="modalMeta">
          <span class="badge badge--soft">${escapeHtml(p.marca)}</span>
          <span class="badge">Stock: ${p.stock}</span>
        </div>
        <div class="modalPrice">${fmtMXN(p.precio)}</div>
        <ul class="modalList">${details}</ul>
        <div class="modalBtns">
          <button class="btn btn--ghost" id="modalClose2">Cerrar</button>
          <button class="btn btn--primary" id="modalAdd" ${p.stock<=0 ? "disabled" : ""}>Agregar al carrito</button>
        </div>
        <div class="tiny muted" style="margin-top:10px">Imagen: ${escapeHtml(imageUrl(p.imagen))}</div>
      </div>
    </div>
  `;

  const close2 = byId("modalClose2");
  const add = byId("modalAdd");
  close2.addEventListener("click", closeModal);
  add.addEventListener("click", () => { addToCart(p.id); closeModal(); openDrawer(); });

  modal.classList.add("isOpen");
  modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("noScroll");
}
function closeModal(){
  modal.classList.remove("isOpen");
  modal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("noScroll");
}
modalBackdrop.addEventListener("click", closeModal);
modalClose.addEventListener("click", closeModal);
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape"){
    if (modal.classList.contains("isOpen")) closeModal();
    if (drawer.classList.contains("isOpen")) closeDrawer();
  }
});

// -----------------------------
// Cart actions
// -----------------------------
function addToCart(id){
  const p = productos.find(x => x.id === id);
  if (!p || p.stock <= 0) return;

  const currentQty = cart[id]?.qty || 0;
  const nextQty = Math.min(p.stock, currentQty + 1);
  cart[id] = { qty: nextQty };
  saveCart();
  renderCart();
  renderCartBadge();
}

function setQty(id, qty){
  const p = productos.find(x => x.id === id);
  if (!p) return;
  const n = Math.max(1, Math.min(p.stock, Number(qty || 1)));
  cart[id] = { qty: n };
  saveCart();
  renderCart();
  renderCartBadge();
}

function removeFromCart(id){
  delete cart[id];
  saveCart();
  renderCart();
  renderCartBadge();
}

function clearCart(){
  cart = {};
  saveCart();
  renderCart();
  renderCartBadge();
}

// -----------------------------
// Drawer open/close
// -----------------------------
function openDrawer(){
  drawer.classList.add("isOpen");
  drawer.setAttribute("aria-hidden","false");
  document.body.classList.add("noScroll");
}
function closeDrawer(){
  drawer.classList.remove("isOpen");
  drawer.setAttribute("aria-hidden","true");
  document.body.classList.remove("noScroll");
}
openCartBtn.addEventListener("click", () => { renderCart(); openDrawer(); });
closeCartBtn.addEventListener("click", closeDrawer);
drawerBackdrop.addEventListener("click", closeDrawer);

clearCartBtn.addEventListener("click", clearCart);

// -----------------------------
// Render cart
// -----------------------------
function renderCartBadge(){
  cartCountEl.textContent = String(cartCount());
}

function renderCart(){
  const lines = cartLines();
  const count = cartCount();
  drawerSubtitle.textContent = `${count} artículo${count===1?"":"s"}`;

  if (!lines.length){
    cartItems.innerHTML = `
      <div class="cartEmpty">
        <div class="cartEmpty__title">Tu carrito está vacío</div>
        <div class="cartEmpty__text muted">Añade una gorra. O no, y vive sin estilo. Tú decides.</div>
      </div>
    `;
  } else {
    cartItems.innerHTML = lines.map(({p, qty, subtotal}) => {
      return `
        <div class="cartItem">
          <img class="cartItem__img" src="${escapeHtml(p.imagen)}" alt="${escapeHtml(p.nombre)}" />
          <div class="cartItem__info">
            <div class="cartItem__top">
              <div>
                <div class="cartItem__name">${escapeHtml(p.nombre)}</div>
                <div class="cartItem__meta muted">${escapeHtml(p.marca)} · Stock ${p.stock}</div>
              </div>
              <button class="iconbtn" data-remove="${p.id}" aria-label="Quitar">🗑</button>
            </div>

            <div class="cartItem__bottom">
              <div class="qty">
                <button class="qty__btn" data-dec="${p.id}" aria-label="Menos">−</button>
                <input class="qty__input" data-qty="${p.id}" type="number" min="1" max="${p.stock}" value="${qty}" />
                <button class="qty__btn" data-inc="${p.id}" aria-label="Más">+</button>
              </div>
              <div class="cartItem__price">${fmtMXN(subtotal)}</div>
            </div>

            <div class="tiny muted">📷 ${escapeHtml(imageUrl(p.imagen))}</div>
          </div>
        </div>
      `;
    }).join("");

    cartItems.querySelectorAll("[data-remove]").forEach(b => b.addEventListener("click", () => removeFromCart(b.dataset.remove)));

    cartItems.querySelectorAll("[data-dec]").forEach(b => b.addEventListener("click", () => {
      const id = b.dataset.dec;
      const current = cart[id]?.qty || 1;
      setQty(id, current - 1);
    }));
    cartItems.querySelectorAll("[data-inc]").forEach(b => b.addEventListener("click", () => {
      const id = b.dataset.inc;
      const current = cart[id]?.qty || 1;
      setQty(id, current + 1);
    }));
    cartItems.querySelectorAll("[data-qty]").forEach(inp => inp.addEventListener("change", () => setQty(inp.dataset.qty, inp.value)));
  }

  const sub = cartSubtotal();
  subtotalEl.textContent = fmtMXN(sub);
  totalEl.textContent = fmtMXN(sub);
  deliveryEl.textContent = "A coordinar";

  sendWhatsAppBtn.classList.toggle("isDisabled", lines.length === 0);
  sendWhatsAppBtn.href = buildWhatsAppLink();
}

// -----------------------------
// WhatsApp message
// -----------------------------
function buildWhatsAppLink(){
  const lines = cartLines();
  if (!lines.length) return `https://wa.me/${STORE.whatsappPhoneE164}`;

  const note = (noteEl.value || "").trim();

  const header = `Hola Galaxy's Hats 👋\n\nQuiero hacer este pedido:`;
  const items = lines.map(({p, qty, subtotal}) => {
    const link = imageUrl(p.imagen);
    return `\n• ${p.nombre} (${p.marca})\n  Cantidad: ${qty}\n  Precio: ${fmtMXN(p.precio)}\n  Subtotal: ${fmtMXN(subtotal)}\n  Foto: ${link}`;
  }).join("\n");

  const total = `\n\nTotal: ${fmtMXN(cartSubtotal())}`;
  const delivery = `\nEntrega: ${STORE.deliveryNote} (${STORE.city})`;
  const extra = note ? `\n\nNota: ${note}` : "";
  const footer = `\n\nGracias.`;

  const text = `${header}${items}${total}${delivery}${extra}${footer}`;
  return `https://wa.me/${STORE.whatsappPhoneE164}?text=${encodeURIComponent(text)}`;
}

noteEl.addEventListener("input", () => {
  sendWhatsAppBtn.href = buildWhatsAppLink();
});

// -----------------------------
// First paint
// -----------------------------
render();
renderCart();
renderCartBadge();
