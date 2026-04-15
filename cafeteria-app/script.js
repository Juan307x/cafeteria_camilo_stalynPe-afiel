
let step = "login";          
let cart = [];
let selectedSlot = null;
let currentUser = null;      
let isAdminView = false;
let pendingRole = null;      


const products = [
  { id: 1, name: "☕ Café solo", price: 1.2, category: "bebida", healthy: false, stock: 20 },
  { id: 2, name: "🥤 Zumo de naranja", price: 1.5, category: "bebida", healthy: true, stock: 15 },
  { id: 3, name: "🥪 Bocadillo mixto", price: 2.5, category: "bocadillo", healthy: false, stock: 10 },
  { id: 4, name: "🥗 Ensalada completa", price: 3.0, category: "ensalada", healthy: true, stock: 8 },
  { id: 5, name: "🍎 Pieza de fruta", price: 0.8, category: "snack", healthy: true, stock: 25 },
  { id: 6, name: "🥐 Croissant", price: 1.3, category: "bollería", healthy: false, stock: 12 },
  { id: 7, name: "🍔 Hamburguesa", price: 2.5, category: "bollería", healthy: false, stock: 6 },
  { id: 8, name: "🥔 Cuarto de tortilla de patata", price: 2.0, category: "Fritos", healthy: true, stock: 9 },
];

const timeSlots = [
  { id: "9-9_30", label: "09:00 - 09:30" },
  { id: "9_30-10", label: "09:30 - 10:00" },
  { id: "10-10_30", label: "10:00 - 10:30" },
  { id: "10_30-11", label: "10:30 - 11:00" }
];


const cafeteriaOpen = true;          
const minHoursBefore = 1;           


const LS_HISTORY_KEY = "cafeteria_history";
const LS_FAVS_KEY = "cafeteria_favs";
const LS_ORDERS_KEY = "cafeteria_orders";
const LS_STOCK_KEY = "cafeteria_stock";

function getHistory() {
  return JSON.parse(localStorage.getItem(LS_HISTORY_KEY) || "[]");
}
function setHistory(h) {
  localStorage.setItem(LS_HISTORY_KEY, JSON.stringify(h));
}
function getFavs() {
  return JSON.parse(localStorage.getItem(LS_FAVS_KEY) || "[]");
}
function setFavs(f) {
  localStorage.setItem(LS_FAVS_KEY, JSON.stringify(f));
}
function getOrders() {
  return JSON.parse(localStorage.getItem(LS_ORDERS_KEY) || "[]");
}
function setOrders(o) {
  localStorage.setItem(LS_ORDERS_KEY, JSON.stringify(o));
}

function getStock() {
  const saved = JSON.parse(localStorage.getItem(LS_STOCK_KEY) || "{}");
  
  products.forEach(p => {
    if (saved[p.id] === undefined) saved[p.id] = p.stock;
  });
  return saved;
}
function setStock(s) {
  localStorage.setItem(LS_STOCK_KEY, JSON.stringify(s));
}


function formatPrice(n) {
  return n.toFixed(2) + "€";
}
function generateCode() {
  return "#" + Math.floor(100000 + Math.random() * 900000);
}


function render() {
  const app = document.getElementById("app");
  const userInfo = document.getElementById("user-info");
  const btnAdminToggle = document.getElementById("btn-admin-toggle");

  if (currentUser) {
    userInfo.textContent = `${currentUser.name} (${currentUser.role})`;
    btnAdminToggle.style.display = "inline-block";
  } else {
    userInfo.textContent = "";
    btnAdminToggle.style.display = "none";
  }

  if (isAdminView && step !== "stock") {
    step = "admin";
  } else if (step === "admin" && !isAdminView) {
    step = "menu";
  }

  if (step === "login")  { renderLogin(app); return; }
  if (step === "auth")   { renderAuth(app); return; }
  if (step === "menu")   { renderMenu(app); return; }
  if (step === "time")   { renderTime(app); return; }
  if (step === "pay")    { renderPay(app); return; }
  if (step === "done")   { renderDone(app); return; }
  if (step === "admin")  { renderAdmin(app); return; }
  if (step === "stock")  { renderStock(app); return; }
}


function renderLogin(app) {
  app.innerHTML = `
    <h1>Cafetería IES</h1>
    <p class="muted">Inicio de sesión obligatorio. Simulamos "Login con Google".</p>
    <button onclick="startAuth('alumno')">Entrar como Alumno (Google)</button>
    <button onclick="startAuth('admin')" class="secondary">Entrar como Admin (Google)</button>
  `;
}

function startAuth(role) {
  pendingRole = role;
  step = "auth";
  render();
}

function renderAuth(app) {
  app.innerHTML = `
    <h2>Autenticación</h2>
    <p class="muted">Introduce tus credenciales para continuar.</p>

    <div id="auth-error" class="auth-error" style="display:none;">
      Usuario o contraseña incorrectos.
    </div>

    <label class="label">Usuario</label>
    <input type="text" id="auth-user" placeholder="usuario" autocomplete="username">

    <label class="label">Contraseña</label>
    <input type="password" id="auth-pass" placeholder="contraseña" autocomplete="current-password"
      onkeydown="if(event.key==='Enter') submitAuth()">

    <button onclick="submitAuth()">Entrar</button> 
    <button onclick="cancelAuth()" class="secondary">Volver</button>
  `;
  
  setTimeout(() => document.getElementById("auth-user")?.focus(), 50);
}

function submitAuth() {
  const user = document.getElementById("auth-user")?.value.trim();
  const pass = document.getElementById("auth-pass")?.value;
  const errorEl = document.getElementById("auth-error");

  if (user === "user" && pass === "user") {
    const role = pendingRole;
    currentUser = {
      name: role === "admin" ? "Admin Cafetería" : "Alumno IES",
      email: role === "admin" ? "admin@ies.es" : "alumno@ies.es",
      role
    };
    pendingRole = null;
    step = "menu";
    render();
  } else {
    errorEl.style.display = "block";
    document.getElementById("auth-pass").value = "";
    document.getElementById("auth-pass").focus();
  }
}

function cancelAuth() {
  pendingRole = null;
  step = "login";
  render();
}


function goTime() {
  if (cart.length === 0) return;
  step = "time";
  render();
}

function renderMenu(app) {
  const favs = getFavs();
  const history = getHistory();

  const categories = ["todos", "bebida", "bocadillo", "ensalada", "snack", "bollería", "saludable", "Fritos"];
  let html = `
    <h2>Menú</h2>
    <p class="muted">Estilo "comida rápida" pero promoviendo opciones saludables.</p>

    <div class="label">Filtros</div>
    <div class="chips">
      ${categories.map(c => `
        <div class="chip" onclick="filterByCategory('${c}')" id="chip-${c}">
          ${c === "saludable" ? "Opciones saludables" : c.charAt(0).toUpperCase() + c.slice(1)}
        </div>
      `).join("")}
    </div>

    <div class="label">Buscar producto</div>
    <input type="text" id="search-input" placeholder="Ej. bocadillo, café..." oninput="renderMenuFiltered()">

    <div class="label">Productos</div>
    <div class="list" id="product-list"></div>

    <button onclick="goTime()" ${cart.length === 0 ? "disabled" : ""}>
      Carrito (${cart.length}) · Continuar
    </button>

    <hr>

    <h3>Mis Favoritos</h3>
    <div class="list">
      ${favs.length === 0 ? "<p class='muted'>Todavía no has marcado favoritos.</p>" :
        favs.map(id => {
          const p = products.find(pr => pr.id === id);
          return p ? `<div class="card">
                        <div class="card-info">
                          <div>${p.name}</div>
                          <div class="muted">${formatPrice(p.price)}</div>
                        </div>
                        <button class="small" onclick="addProduct(${p.id})">Añadir</button>
                      </div>` : "";
        }).join("")
      }
    </div>

    <h3>Historial de pedidos</h3>
    <div class="list">
      ${history.length === 0 ? "<p class='muted'>Sin historial todavía.</p>" :
        history.slice(-5).reverse().map(h => `
          <div class="card">
            <div class="card-info">
              <div>${h.date}</div>
              <div class="muted">${h.items.length} productos · ${formatPrice(h.total)}</div>
            </div>
            <button class="small" onclick='repeatOrder(${JSON.stringify(h.itemsIds)})'>
              Repetir
            </button>
          </div>
        `).join("")
      }
    </div>
  `;

  app.innerHTML = html;
  setActiveChip("todos");
  renderMenuFiltered();
}

let currentCategoryFilter = "todos";

function filterByCategory(cat) {
  currentCategoryFilter = cat;
  setActiveChip(cat);
  renderMenuFiltered();
}

function setActiveChip(cat) {
  const categories = ["todos", "bebida", "bocadillo", "ensalada", "snack", "bollería", "saludable", "Fritos"];
  categories.forEach(c => {
    const el = document.getElementById("chip-" + c);
    if (el) el.classList.toggle("active", c === cat);
  });
}

function renderMenuFiltered() {
  const list = document.getElementById("product-list");
  if (!list) return;

  const search = (document.getElementById("search-input")?.value || "").toLowerCase();
  const favs = getFavs();
  const stock = getStock();

  let filtered = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(search);
    let matchesCat = true;
    if (currentCategoryFilter === "saludable") {
      matchesCat = p.healthy;
    } else if (currentCategoryFilter !== "todos") {
      matchesCat = p.category === currentCategoryFilter;
    }
    return matchesSearch && matchesCat;
  });

  if (filtered.length === 0) {
    list.innerHTML = "<p class='muted'>No hay productos que coincidan.</p>";
    return;
  }

  list.innerHTML = filtered.map(p => {
    const qty = stock[p.id] ?? 0;
    const agotado = qty === 0;
    return `
      <div class="card ${agotado ? "card-agotado" : ""}">
        <div class="card-info">
          <div>${p.name} ${p.healthy ? '<span class="badge">Saludable</span>' : ""}
            ${agotado ? '<span class="badge badge-agotado">Agotado</span>' : `<span class="stock-qty">Stock: ${qty}</span>`}
          </div>
          <div class="muted">${formatPrice(p.price)}</div>
        </div>
        <div>
          <button class="small" onclick="addProduct(${p.id})" ${agotado ? "disabled" : ""}>+</button>
          <button class="small secondary" onclick="toggleFav(${p.id})">
            ${favs.includes(p.id) ? "★" : "☆"}
          </button>
        </div>
      </div>
    `;
  }).join("");
}

function addProduct(id) {
  const p = products.find(pr => pr.id === id);
  if (!p) return;
  const stock = getStock();
  if ((stock[p.id] ?? 0) === 0) return;
  cart.push(p);
  render();
}

function toggleFav(id) {
  let favs = getFavs();
  if (favs.includes(id)) {
    favs = favs.filter(f => f !== id);
  } else {
    favs.push(id);
  }
  setFavs(favs);
  render();
}

function repeatOrder(itemsIds) {
  cart = [];
  itemsIds.forEach(id => {
    const p = products.find(pr => pr.id === id);
    if (p) cart.push(p);
  });
  render();
}


function renderTime(app) {
  if (!cafeteriaOpen) {
    app.innerHTML = `
      <h2>Horario cerrado</h2>
      <p class="muted">La cafetería no acepta más encargos en este momento.</p>
      <button onclick="backToMenu()" class="secondary">Volver al menú</button>
    `;
    return;
  }

  const total = cart.reduce((s, p) => s + p.price, 0);

  app.innerHTML = `
    <h2>Franja horaria</h2>
    <p class="muted">
      Debes elegir un intervalo de recogida. Pedido con antelación mínima de ${minHoursBefore}h (simulado).
    </p>

    <div class="label">Selecciona franja</div>
    <div class="list">
      ${timeSlots.map(slot => `
        <div class="card">
          <div>${slot.label}</div>
          <button class="small ${selectedSlot === slot.id ? "secondary" : ""}"
                  onclick="selectSlot('${slot.id}')">
            ${selectedSlot === slot.id ? "Seleccionado" : "Elegir"}
          </button>
        </div>
      `).join("")}
    </div>

    <p>Total: <strong>${formatPrice(total)}</strong></p>

    <button onclick="goPay()" ${!selectedSlot ? "disabled" : ""}>Ir a pago</button>
    <button onclick="backToMenu()" class="secondary">Volver al menú</button>
  `;
}

function selectSlot(id) {
  selectedSlot = id;
  render();
}

function backToMenu() {
  step = "menu";
  render();
}

function goPay() {
  if (!selectedSlot) return;
  step = "pay";
  render();
}


function renderPay(app) {
  const total = cart.reduce((s, p) => s + p.price, 0);
  const slot = timeSlots.find(s => s.id === selectedSlot);

  app.innerHTML = `
    <h2>Pago</h2>
    <p class="muted">Pasarela de pago simulada. En una app real se integraría Stripe, Redsys, etc.</p>

    <p><strong>Resumen:</strong></p>
    <ul class="muted">
      ${cart.map(p => `<li>${p.name} - ${formatPrice(p.price)}</li>`).join("")}
    </ul>
    <p>Franja: <strong>${slot ? slot.label : "-"}</strong></p>
    <p>Total: <strong>${formatPrice(total)}</strong></p>

    <button onclick="confirmPay()">Pagar ahora</button>
    <button onclick="backToTime()" class="secondary">Volver a franja</button>
  `;
}

function backToTime() {
  step = "time";
  render();
}

function confirmPay() {
  const total = cart.reduce((s, p) => s + p.price, 0);
  const slot = timeSlots.find(s => s.id === selectedSlot);
  const code = generateCode();

  
  const stock = getStock();
  cart.forEach(p => {
    if (stock[p.id] !== undefined && stock[p.id] > 0) {
      stock[p.id]--;
    }
  });
  setStock(stock);

  const history = getHistory();
  history.push({
    date: new Date().toLocaleString(),
    total,
    items: cart.map(p => p.name),
    itemsIds: cart.map(p => p.id),
    slot: slot ? slot.label : "",
    code
  });
  setHistory(history);

  const orders = getOrders();
  orders.push({
    code,
    user: currentUser ? currentUser.email : "desconocido",
    items: cart.map(p => p.name),
    total,
    slot: slot ? slot.label : "",
    paid: true,
    delivered: false
  });
  setOrders(orders);

  alert("Pago realizado. Recibirás un recibo digital (simulado).");

  lastOrderCode = code;
  step = "done";
  render();
}

let lastOrderCode = null;


function renderDone(app) {
  const slot = timeSlots.find(s => s.id === selectedSlot);

  app.innerHTML = `
    <h2>Pedido listo</h2>
    <p>Código de recogida:</p>
    <p style="font-size:1.4rem; font-weight:bold;">${lastOrderCode || generateCode()}</p>
    <p>Franja: <strong>${slot ? slot.label : "-"}</strong></p>
    <p class="muted">
      Recibirás recordatorios de recogida (simulado con notificaciones).
    </p>

    <button onclick="newOrder()">Nuevo pedido</button>
  `;
}

function newOrder() {
  cart = [];
  selectedSlot = null;
  step = "menu";
  render();
}


function renderAdmin(app) {
  const orders = getOrders();

  app.innerHTML = `
    <h2>Panel Administración <span class="admin-tag">Admin</span></h2>
    <p class="muted">
      Vista clara para el personal: códigos, franja, estado de pago y entrega.
    </p>

    <button onclick="goStock()">📦 Gestionar Stock</button>

    <div class="list" style="margin-top:10px;">
      ${orders.length === 0 ? "<p class='muted'>No hay pedidos todavía.</p>" :
        orders.slice().reverse().map((o, idx) => `
          <div class="order-row">
            <div class="order-code">${o.code}</div>
            <div class="muted">${o.slot} · ${formatPrice(o.total)}</div>
            <div class="${o.paid ? "order-paid" : "order-unpaid"}">
              ${o.paid ? "Pagado" : "Pendiente"}
              ${o.delivered ? " · Entregado" : ""}
            </div>
            <div class="muted">Usuario: ${o.user}</div>
            <button class="small" onclick="toggleDelivered(${orders.length - 1 - idx})">
              Marcar ${o.delivered ? "como NO entregado" : "como entregado"}
            </button>
          </div>
        `).join("")
      }
    </div>

    <button onclick="toggleAdminView()" class="secondary">Volver a vista cliente</button>
  `;
}

function toggleDelivered(indexFromEnd) {
  const orders = getOrders();
  const idx = indexFromEnd;
  if (!orders[idx]) return;
  orders[idx].delivered = !orders[idx].delivered;
  setOrders(orders);
  render();
}



function goStock() {
  step = "stock";
  render();
}

function renderStock(app) {
  const stock = getStock();

  const rows = products.map(p => {
    const qty = stock[p.id] ?? 0;
    const lowClass = qty === 0 ? "stock-zero" : qty <= 5 ? "stock-low" : "stock-ok";
    return `
      <div class="stock-row">
        <div class="stock-name">${p.name}</div>
        <div class="stock-controls">
          <button class="small secondary stock-btn" onclick="changeStock(${p.id}, -1)">−</button>
          <input
            type="number"
            class="stock-input"
            id="stock-input-${p.id}"
            value="${qty}"
            min="0"
            onchange="setStockValue(${p.id}, this.value)"
          >
          <button class="small stock-btn" onclick="changeStock(${p.id}, +1)">+</button>
        </div>
        <span class="stock-status ${lowClass}">
          ${qty === 0 ? "Agotado" : qty <= 5 ? "Stock bajo" : "Disponible"}
        </span>
      </div>
    `;
  }).join("");

  app.innerHTML = `
    <h2>Gestión de Stock <span class="admin-tag">Admin</span></h2>
    <p class="muted">
      Ajusta las unidades disponibles de cada producto. Los cambios se reflejan de inmediato en el menú de pedidos.
    </p>

    <div class="stock-legend">
      <span class="stock-dot stock-ok"></span> Disponible &nbsp;
      <span class="stock-dot stock-low"></span> Stock bajo (≤5) &nbsp;
      <span class="stock-dot stock-zero"></span> Agotado
    </div>

    <div class="list stock-list">
      ${rows}
    </div>

    <button onclick="resetStock()" class="secondary" style="margin-top:8px;">
      🔄 Restablecer stock por defecto
    </button>
    <button onclick="backToAdmin()">← Volver al panel admin</button>
  `;
}

function changeStock(id, delta) {
  const stock = getStock();
  const newVal = Math.max(0, (stock[id] ?? 0) + delta);
  stock[id] = newVal;
  setStock(stock);
  // Actualizar solo el input sin re-renderizar toda la pantalla
  const input = document.getElementById("stock-input-" + id);
  if (input) input.value = newVal;
  render();
}

function setStockValue(id, rawValue) {
  const stock = getStock();
  const newVal = Math.max(0, parseInt(rawValue, 10) || 0);
  stock[id] = newVal;
  setStock(stock);
  render();
}

function resetStock() {
  const stock = {};
  products.forEach(p => { stock[p.id] = p.stock; });
  setStock(stock);
  render();
}

function backToAdmin() {
  step = "admin";
  render();
}


document.getElementById("btn-admin-toggle").addEventListener("click", toggleAdminView);

function toggleAdminView() {
  if (!currentUser || currentUser.role !== "admin") {
    alert("Solo el rol Admin puede ver esta vista (simulado).");
    return;
  }
  isAdminView = !isAdminView;
  if (!isAdminView) step = "menu";
  render();
}


function goBack() {
  if (step === "auth")   { pendingRole = null; step = "login"; }
  else if (step === "menu")   { step = "login"; }
  else if (step === "time")  { step = "menu"; }
  else if (step === "pay")   { step = "time"; }
  else if (step === "done")  { step = "menu"; }
  else if (step === "stock") { step = "admin"; }
  else if (step === "admin") { isAdminView = false; step = "menu"; }
  render();
}


render();