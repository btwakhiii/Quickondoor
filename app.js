import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
  deleteDoc,
  updateDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  query,
  orderBy
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDUXWOIgFzy8PlcTSS6xGK0vzdZQtvTDW8",
  authDomain: "quick-drop-local.firebaseapp.com",
  projectId: "quick-drop-local",
  storageBucket: "quick-drop-local.firebasestorage.app",
  messagingSenderId: "1035987622256",
  appId: "1:1035987622256:web:7cbbfbe2fb96a45daf97b5",
  measurementId: "G-ZD63ENTXLD"
};

const ADMIN_PIN = "8285";
const SESSION_KEY = "quickondoor_user_v1";
const ADMIN_FLAG_KEY = "quickondoor_owner_unlocked_v1";
const MARGIN_GOAL_KEY = "quickondoor_target_margin_v1";
const DELIVERY_FEE = 15;
const FALLBACK_PHOTO = "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80";

const CATEGORIES = [
  "All",
  "Dairy & Bread",
  "Fruits & Veggies",
  "Snacks & Munchies",
  "Cold Drinks & Juice",
  "Atta, Rice & Dal",
  "Daily Essentials"
];

const DEFAULT_PRODUCTS = [
  {
    id: "def-1",
    name: "Farm Fresh Milk 500ml",
    price: 28,
    mrp: 30,
    unit: "500 ml",
    category: "Dairy & Bread",
    badge: "12 MINS",
    imageUrl: "https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "def-2",
    name: "Brown Sandwich Bread",
    price: 45,
    mrp: 50,
    unit: "400 g",
    category: "Dairy & Bread",
    badge: "12 MINS",
    imageUrl: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "def-3",
    name: "Crisp Red Apples",
    price: 110,
    mrp: 130,
    unit: "1 kg",
    category: "Fruits & Veggies",
    badge: "FRESH",
    imageUrl: "https://images.unsplash.com/photo-1567306226416-28f0ebce88ce?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "def-4",
    name: "Fresh Ripe Tomatoes",
    price: 32,
    mrp: 40,
    unit: "500 g",
    category: "Fruits & Veggies",
    badge: "FRESH",
    imageUrl: "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "def-5",
    name: "Salted Potato Chips",
    price: 20,
    mrp: 20,
    unit: "52 g",
    category: "Snacks & Munchies",
    badge: "FAST",
    imageUrl: "https://images.unsplash.com/photo-1566478989037-eec170784d0b?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "def-6",
    name: "Chocolate Cookies Pack",
    price: 35,
    mrp: 40,
    unit: "120 g",
    category: "Snacks & Munchies",
    badge: "POPULAR",
    imageUrl: "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "def-7",
    name: "Chilled Cola Bottle",
    price: 40,
    mrp: 40,
    unit: "750 ml",
    category: "Cold Drinks & Juice",
    badge: "CHILLED",
    imageUrl: "https://images.unsplash.com/photo-1554866585-cd94860890b7?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "def-8",
    name: "Fresh Orange Juice",
    price: 65,
    mrp: 75,
    unit: "1 L",
    category: "Cold Drinks & Juice",
    badge: "12 MINS",
    imageUrl: "https://images.unsplash.com/photo-1600271886742-f049cd451bba?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "def-9",
    name: "Whole Wheat Chakki Atta",
    price: 235,
    mrp: 260,
    unit: "5 kg",
    category: "Atta, Rice & Dal",
    badge: "SAVER",
    imageUrl: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "def-10",
    name: "Basmati Rice Pouch",
    price: 145,
    mrp: 165,
    unit: "1 kg",
    category: "Atta, Rice & Dal",
    badge: "DAILY",
    imageUrl: "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "def-11",
    name: "Dishwash Gel Bottle",
    price: 95,
    mrp: 110,
    unit: "500 ml",
    category: "Daily Essentials",
    badge: "15 MINS",
    imageUrl: "https://images.unsplash.com/photo-1585421514738-01798e348b17?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "def-12",
    name: "Soft Tissue Box",
    price: 75,
    mrp: 90,
    unit: "200 pulls",
    category: "Daily Essentials",
    badge: "HOME",
    imageUrl: "https://images.unsplash.com/photo-1583947581924-860bda6a26df?auto=format&fit=crop&w=600&q=80"
  }
];

const ORDER_STAGES = [
  "Order Placed",
  "Packed at Store",
  "Out for Delivery",
  "Delivered"
];

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

let currentUser = loadUserSession();
let isAdminUnlocked = localStorage.getItem(ADMIN_FLAG_KEY) === "true";
let targetMarginPct = Number(localStorage.getItem(MARGIN_GOAL_KEY)) || 18;
let firestoreProducts = [];
let allOrders = [];
let cart = {};
let selectedCategory = "All";
let searchQuery = "";
let brandTapCount = 0;
let brandTapTimer = null;

const els = {
  toast: document.getElementById("toast"),
  loginScreen: document.getElementById("loginScreen"),
  loginForm: document.getElementById("loginForm"),
  phoneInput: document.getElementById("phoneInput"),
  nameInput: document.getElementById("nameInput"),
  appShell: document.getElementById("appShell"),
  brandTapZone: document.getElementById("brandTapZone"),
  ordersBtn: document.getElementById("ordersBtn"),
  activeOrderDot: document.getElementById("activeOrderDot"),
  userBadgeBtn: document.getElementById("userBadgeBtn"),
  userPhoneLabel: document.getElementById("userPhoneLabel"),
  searchInput: document.getElementById("searchInput"),
  clearSearchBtn: document.getElementById("clearSearchBtn"),
  categoryBar: document.getElementById("categoryBar"),
  catalogHeading: document.getElementById("catalogHeading"),
  productCount: document.getElementById("productCount"),
  productGrid: document.getElementById("productGrid"),
  liveOrderStrip: document.getElementById("liveOrderStrip"),
  liveOrderTitle: document.getElementById("liveOrderTitle"),
  liveOrderSub: document.getElementById("liveOrderSub"),
  openOrdersFromBanner: document.getElementById("openOrdersFromBanner"),
  floatingCartBar: document.getElementById("floatingCartBar"),
  openCartBtn: document.getElementById("openCartBtn"),
  cartTotalQty: document.getElementById("cartTotalQty"),
  cartItemSummary: document.getElementById("cartItemSummary"),
  cartSubtotal: document.getElementById("cartSubtotal"),
  cartModal: document.getElementById("cartModal"),
  closeCartBtn: document.getElementById("closeCartBtn"),
  cartItemsList: document.getElementById("cartItemsList"),
  checkoutSection: document.getElementById("checkoutSection"),
  addressInput: document.getElementById("addressInput"),
  billItemsTotal: document.getElementById("billItemsTotal"),
  billDeliveryFee: document.getElementById("billDeliveryFee"),
  billGrandTotal: document.getElementById("billGrandTotal"),
  placeOrderBtn: document.getElementById("placeOrderBtn"),
  ordersModal: document.getElementById("ordersModal"),
  closeOrdersBtn: document.getElementById("closeOrdersBtn"),
  ordersList: document.getElementById("ordersList"),
  accountModal: document.getElementById("accountModal"),
  closeAccountBtn: document.getElementById("closeAccountBtn"),
  accountNameText: document.getElementById("accountNameText"),
  accountPhoneText: document.getElementById("accountPhoneText"),
  logoutBtn: document.getElementById("logoutBtn"),
  pinModal: document.getElementById("pinModal"),
  closePinBtn: document.getElementById("closePinBtn"),
  pinForm: document.getElementById("pinForm"),
  pinInput: document.getElementById("pinInput"),
  adminModal: document.getElementById("adminModal"),
  closeAdminBtn: document.getElementById("closeAdminBtn"),
  lockAdminBtn: document.getElementById("lockAdminBtn"),
  tabOrders: document.getElementById("tabOrders"),
  tabProducts: document.getElementById("tabProducts"),
  tabStats: document.getElementById("tabStats"),
  adminOrdersView: document.getElementById("adminOrdersView"),
  adminProductsView: document.getElementById("adminProductsView"),
  adminStatsView: document.getElementById("adminStatsView"),
  addProductForm: document.getElementById("addProductForm"),
  prodName: document.getElementById("prodName"),
  prodPrice: document.getElementById("prodPrice"),
  prodMrp: document.getElementById("prodMrp"),
  prodUnit: document.getElementById("prodUnit"),
  prodCategory: document.getElementById("prodCategory"),
  prodImage: document.getElementById("prodImage"),
  prodBadge: document.getElementById("prodBadge"),
  prodEmoji: document.getElementById("prodEmoji"),
  adminProductList: document.getElementById("adminProductList")
};

function showToast(msg) {
  els.toast.textContent = msg;
  els.toast.classList.add("show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => els.toast.classList.remove("show"), 2400);
}

function loadUserSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY)) || null;
  } catch {
    return null;
  }
}

function saveUserSession(user) {
  currentUser = user;
  if (user) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(SESSION_KEY);
  }
}

function syncScreenVisibility() {
  if (currentUser && currentUser.phone) {
    els.loginScreen.classList.add("hidden");
    els.appShell.classList.remove("hidden");
    els.userPhoneLabel.textContent = `+91 ${currentUser.phone}`;
    els.accountNameText.textContent = currentUser.name || "Quick On Door Customer";
    els.accountPhoneText.textContent = `+91 ${currentUser.phone}`;
    if (currentUser.address && !els.addressInput.value) {
      els.addressInput.value = currentUser.address;
    }
  } else {
    els.appShell.classList.add("hidden");
    els.loginScreen.classList.remove("hidden");
  }
}

function getCatalogProducts() {
  return firestoreProducts.length > 0 ? firestoreProducts : DEFAULT_PRODUCTS;
}

function resolvePhoto(item) {
  return item?.imageUrl && String(item.imageUrl).trim() ? String(item.imageUrl).trim() : FALLBACK_PHOTO;
}

function renderCategories() {
  els.categoryBar.innerHTML = "";
  CATEGORIES.forEach((cat) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `cat-pill ${selectedCategory === cat ? "active" : ""}`;
    btn.textContent = cat;
    btn.addEventListener("click", () => {
      selectedCategory = cat;
      renderCategories();
      renderProducts();
    });
    els.categoryBar.appendChild(btn);
  });
}

function renderProducts() {
  const list = getCatalogProducts();
  const q = searchQuery.trim().toLowerCase();

  const filtered = list.filter((item) => {
    const matchesCat = selectedCategory === "All" || item.category === selectedCategory;
    const matchesQuery =
      !q ||
      (item.name || "").toLowerCase().includes(q) ||
      (item.category || "").toLowerCase().includes(q) ||
      (item.unit || "").toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  els.catalogHeading.textContent = q
    ? `Results for "${searchQuery.trim()}"`
    : selectedCategory === "All"
      ? "All Products"
      : selectedCategory;

  els.productCount.textContent = `${filtered.length} item${filtered.length === 1 ? "" : "s"}`;

  if (filtered.length === 0) {
    els.productGrid.innerHTML = `<div class="empty-state" style="grid-column: 1 / -1;">No matching items found. Try another search or category.</div>`;
    return;
  }

  els.productGrid.innerHTML = "";
  filtered.forEach((item) => {
    const inCart = cart[item.id];
    const qty = inCart ? inCart.qty : 0;
    const photoSrc = resolvePhoto(item);

    const card = document.createElement("article");
    card.className = "product-card";
    card.innerHTML = `
      <div>
        <div class="prod-img-wrap">
          <img class="prod-photo" src="${escapeHtml(photoSrc)}" alt="${escapeHtml(item.name)}" loading="lazy" />
          <span class="prod-badge">${escapeHtml(item.badge || "FAST")}</span>
        </div>
        <h3 class="prod-title">${escapeHtml(item.name)}</h3>
        <div class="prod-unit">${escapeHtml(item.unit || "1 pack")}</div>
      </div>
      <div class="prod-bottom">
        <div>
          <span class="prod-price">₹${Number(item.price || 0)}</span>
          ${item.mrp && Number(item.mrp) > Number(item.price) ? `<span class="prod-mrp">₹${Number(item.mrp)}</span>` : ""}
        </div>
        <div class="action-slot"></div>
      </div>
    `;

    const imgEl = card.querySelector(".prod-photo");
    imgEl.addEventListener("error", () => {
      if (imgEl.src !== FALLBACK_PHOTO) {
        imgEl.src = FALLBACK_PHOTO;
      }
    });

    const slot = card.querySelector(".action-slot");
    if (qty === 0) {
      const addBtn = document.createElement("button");
      addBtn.type = "button";
      addBtn.className = "add-btn";
      addBtn.textContent = "ADD";
      addBtn.addEventListener("click", () => updateQty(item, 1));
      slot.appendChild(addBtn);
    } else {
      const stepper = document.createElement("div");
      stepper.className = "stepper";
      stepper.innerHTML = `
        <button type="button" aria-label="Decrease quantity">−</button>
        <span>${qty}</span>
        <button type="button" aria-label="Increase quantity">+</button>
      `;
      const [minusBtn, , plusBtn] = stepper.children;
      minusBtn.addEventListener("click", () => updateQty(item, qty - 1));
      plusBtn.addEventListener("click", () => updateQty(item, qty + 1));
      slot.appendChild(stepper);
    }

    els.productGrid.appendChild(card);
  });
}

function updateQty(product, nextQty) {
  if (nextQty <= 0) {
    delete cart[product.id];
  } else {
    cart[product.id] = { product, qty: nextQty };
  }
  renderProducts();
  renderCartBar();
  if (!els.cartModal.classList.contains("hidden")) {
    renderCartModal();
  }
}

function getCartSummary() {
  const entries = Object.values(cart);
  const totalQty = entries.reduce((sum, e) => sum + e.qty, 0);
  const itemsTotal = entries.reduce((sum, e) => sum + Number(e.product.price || 0) * e.qty, 0);
  return { entries, totalQty, itemsTotal };
}

function renderCartBar() {
  const { totalQty, itemsTotal } = getCartSummary();
  if (totalQty === 0) {
    els.floatingCartBar.classList.add("hidden");
    return;
  }
  els.floatingCartBar.classList.remove("hidden");
  els.cartTotalQty.textContent = String(totalQty);
  els.cartItemSummary.textContent = `${totalQty} item${totalQty === 1 ? "" : "s"}`;
  els.cartSubtotal.textContent = `₹${itemsTotal}`;
}

function openModal(modalEl) {
  modalEl.classList.remove("hidden");
}

function closeModal(modalEl) {
  modalEl.classList.add("hidden");
}

function renderCartModal() {
  const { entries, itemsTotal } = getCartSummary();
  if (entries.length === 0) {
    els.cartItemsList.innerHTML = `<div class="empty-state">Your cart is empty. Add items from the store!</div>`;
    els.checkoutSection.classList.add("hidden");
    return;
  }

  els.checkoutSection.classList.remove("hidden");
  els.cartItemsList.innerHTML = entries
    .map(
      ({ product, qty }) => `
      <div class="cart-row">
        <div class="cart-item-info">
          <img class="cart-thumb" src="${escapeHtml(resolvePhoto(product))}" alt="${escapeHtml(product.name)}" />
          <div>
            <div style="font-weight:700;font-size:14px;">${escapeHtml(product.name)}</div>
            <div style="font-size:12px;color:var(--muted);">₹${Number(product.price)} × ${qty} = <strong>₹${Number(product.price) * qty}</strong></div>
          </div>
        </div>
        <div class="stepper">
          <button type="button" data-cart-minus="${escapeHtml(product.id)}">−</button>
          <span>${qty}</span>
          <button type="button" data-cart-plus="${escapeHtml(product.id)}">+</button>
        </div>
      </div>
    `
    )
    .join("");

  els.cartItemsList.querySelectorAll("[data-cart-minus]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-cart-minus");
      if (cart[id]) updateQty(cart[id].product, cart[id].qty - 1);
    });
  });

  els.cartItemsList.querySelectorAll("[data-cart-plus]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-cart-plus");
      if (cart[id]) updateQty(cart[id].product, cart[id].qty + 1);
    });
  });

  const grandTotal = itemsTotal + DELIVERY_FEE;
  els.billItemsTotal.textContent = `₹${itemsTotal}`;
  els.billDeliveryFee.textContent = `₹${DELIVERY_FEE}`;
  els.billGrandTotal.textContent = `₹${grandTotal}`;
}

async function handlePlaceOrder() {
  if (!currentUser || !currentUser.phone) {
    showToast("Please sign in with +91 mobile first");
    return;
  }
  const { entries, itemsTotal } = getCartSummary();
  if (entries.length === 0) {
    showToast("Cart is empty");
    return;
  }
  const address = els.addressInput.value.trim();
  if (!address) {
    showToast("Please enter delivery address");
    els.addressInput.focus();
    return;
  }

  els.placeOrderBtn.disabled = true;
  els.placeOrderBtn.textContent = "Placing Order...";

  try {
    const itemsPayload = entries.map(({ product, qty }) => ({
      id: product.id,
      name: product.name,
      price: Number(product.price || 0),
      unit: product.unit || "1 pack",
      qty
    }));

    const orderDoc = {
      phone: currentUser.phone,
      customerName: currentUser.name || "Customer",
      address,
      items: itemsPayload,
      itemsTotal,
      deliveryFee: DELIVERY_FEE,
      total: itemsTotal + DELIVERY_FEE,
      status: ORDER_STAGES[0],
      createdAt: serverTimestamp()
    };

    await addDoc(collection(db, "orders"), orderDoc);

    saveUserSession({ ...currentUser, address });
    cart = {};
    renderProducts();
    renderCartBar();
    closeModal(els.cartModal);
    showToast("Order placed! Live tracking active.");
    renderOrdersModal();
    openModal(els.ordersModal);
  } catch (err) {
    console.error(err);
    showToast("Could not place order. Check Firestore rules.");
  } finally {
    els.placeOrderBtn.disabled = false;
    els.placeOrderBtn.textContent = "Place Order • Live Tracking";
  }
}

function getUserOrders() {
  if (!currentUser || !currentUser.phone) return [];
  return allOrders.filter((o) => o.phone === currentUser.phone);
}

function renderLiveBannerAndOrders() {
  const mine = getUserOrders();
  const activeOrder = mine.find((o) => o.status !== "Delivered");

  if (activeOrder) {
    els.activeOrderDot.classList.remove("hidden");
    els.liveOrderStrip.classList.remove("hidden");
    els.liveOrderTitle.textContent = `${activeOrder.status} • ₹${activeOrder.total}`;
    els.liveOrderSub.textContent = `${activeOrder.items?.length || 0} item(s) • ${activeOrder.address}`;
  } else {
    els.activeOrderDot.classList.add("hidden");
    els.liveOrderStrip.classList.add("hidden");
  }

  if (!els.ordersModal.classList.contains("hidden")) {
    renderOrdersModal();
  }
  if (isAdminUnlocked && !els.adminModal.classList.contains("hidden")) {
    renderAdminOrders();
    if (!els.adminStatsView.classList.contains("hidden")) {
      renderAdminStats();
    }
  }
}

function renderOrdersModal() {
  const mine = getUserOrders();
  if (mine.length === 0) {
    els.ordersList.innerHTML = `<div class="empty-state">No orders yet for +91 ${escapeHtml(currentUser?.phone || "")}.</div>`;
    return;
  }

  els.ordersList.innerHTML = mine
    .map((ord) => {
      const stageIdx = Math.max(0, ORDER_STAGES.indexOf(ord.status));
      const isDelivered = ord.status === "Delivered";
      const itemsText = (ord.items || []).map((i) => `${escapeHtml(i.name)} × ${i.qty}`).join(", ");

      return `
        <div class="order-card">
          <div class="order-top">
            <div>
              <div style="font-weight:800;font-size:14px;">Total: ₹${Number(ord.total || 0)}</div>
              <div style="font-size:11px;color:var(--muted);">ID: ${escapeHtml(ord.id.slice(-6).toUpperCase())
