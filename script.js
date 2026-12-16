(() => {
  "use strict";

  const $ = (selector) => document.querySelector(selector);
  const modalBackdrop = $("#modalBackdrop");
  const dialogs = [$("#locationDialog"), $("#loginDialog"), $("#infoDialog")];
  const toast = $("#toast");
  let toastTimer;
  let locationAddress = localStorage.getItem("blinkit-location") || "";
  let loggedInPhone = localStorage.getItem("blinkit-phone") || "";
  let query = "";
  let activeFilter = "all";
  let cart = {};
  const categories = [
    ["Paan Corner", "🌿", "paan"], ["Dairy, Bread & Eggs", "🥛", "dairy"], ["Fruits & Vegetables", "🥑", "produce"],
    ["Cold Drinks & Juices", "🧃", "drinks"], ["Snacks & Munchies", "🍿", "snacks"], ["Breakfast & Instant Food", "🥣", "breakfast"],
    ["Sweet Tooth", "🍫", "sweets"], ["Bakery & Biscuits", "🍪", "bakery"], ["Tea, Coffee & Health Drink", "☕", "beverages"],
    ["Atta, Rice & Dal", "🌾", "staples"], ["Masala, Oil & More", "🫙", "masala"], ["Sauces & Spreads", "🥫", "sauces"],
    ["Chicken, Meat & Fish", "🍗", "meat"], ["Organic & Healthy Living", "🥗", "healthy"], ["Baby Care", "🍼", "baby"],
    ["Pharma & Wellness", "🩺", "pharma"], ["Cleaning Essentials", "🧹", "cleaning"], ["Home & Office", "🧻", "home"],
    ["Personal Care", "🧴", "personal"], ["Pet Care", "🐶", "pet"]
  ].map(([name, icon, key]) => ({ name, icon, key }));
  const products = [
    { id: "milk", name: "Amul Taaza Toned Milk", size: "500 ml", price: 28, mrp: 29, category: "dairy", visual: "🥛", discount: 3 },
    { id: "eggs", name: "Farm Fresh Eggs", size: "6 pieces", price: 54, mrp: 60, category: "dairy", visual: "🥚", discount: 10 },
    { id: "bread", name: "Harvest Gold White Bread", size: "400 g", price: 35, mrp: 40, category: "bakery", visual: "🍞", discount: 12 },
    { id: "curd", name: "Mother Dairy Classic Curd", size: "400 g", price: 35, mrp: 38, category: "dairy", visual: "🥣", discount: 8 },
    { id: "butter", name: "Amul Salted Butter", size: "100 g", price: 58, mrp: 62, category: "dairy", visual: "🧈", discount: 6 },
    { id: "banana", name: "Robusta Banana", size: "6 pieces", price: 42, mrp: 50, category: "produce", visual: "🍌", discount: 16 },
    { id: "tomato", name: "Hybrid Tomato", size: "500 g", price: 24, mrp: 30, category: "produce", visual: "🍅", discount: 20 },
    { id: "potato", name: "Fresh Potato", size: "1 kg", price: 32, mrp: 40, category: "produce", visual: "🥔", discount: 20 },
    { id: "spinach", name: "Fresh Spinach", size: "1 bunch", price: 18, mrp: 22, category: "produce", visual: "🥬", discount: 18 },
    { id: "orange-juice", name: "Real Orange Juice", size: "1 L", price: 110, mrp: 125, category: "drinks", visual: "🧃", discount: 12 },
    { id: "cola", name: "Thums Up Soft Drink", size: "750 ml", price: 40, mrp: 45, category: "drinks", visual: "🥤", discount: 11 },
    { id: "chips", name: "Lay's India's Magic Masala", size: "52 g", price: 20, mrp: 20, category: "snacks", visual: "🍟", discount: 0 },
    { id: "namkeen", name: "Haldiram's Aloo Bhujia", size: "200 g", price: 48, mrp: 55, category: "snacks", visual: "🥨", discount: 13 },
    { id: "noodles", name: "Maggi 2-Minute Noodles", size: "Pack of 2", price: 28, mrp: 30, category: "breakfast", visual: "🍜", discount: 7 },
    { id: "oats", name: "Quaker Oats", size: "400 g", price: 89, mrp: 105, category: "breakfast", visual: "🥣", discount: 15 },
    { id: "chocolate", name: "Cadbury Dairy Milk", size: "50 g", price: 40, mrp: 45, category: "sweets", visual: "🍫", discount: 11 },
    { id: "biscuits", name: "Britannia Good Day Cashew", size: "200 g", price: 35, mrp: 40, category: "bakery", visual: "🍪", discount: 12 },
    { id: "tea", name: "Tata Tea Premium", size: "250 g", price: 125, mrp: 145, category: "beverages", visual: "🍵", discount: 13 },
    { id: "coffee", name: "Nescafe Classic Coffee", size: "50 g", price: 165, mrp: 185, category: "beverages", visual: "☕", discount: 10 },
    { id: "atta", name: "Aashirvaad Shudh Chakki Atta", size: "5 kg", price: 255, mrp: 285, category: "staples", visual: "🌾", discount: 10 },
    { id: "rice", name: "India Gate Basmati Rice", size: "1 kg", price: 145, mrp: 165, category: "staples", visual: "🍚", discount: 12 },
    { id: "oil", name: "Fortune Sunlite Sunflower Oil", size: "1 L", price: 145, mrp: 160, category: "masala", visual: "🫗", discount: 9 },
    { id: "ketchup", name: "Kissan Fresh Tomato Ketchup", size: "500 g", price: 89, mrp: 105, category: "sauces", visual: "🍅", discount: 15 },
    { id: "chicken", name: "Fresh Chicken Curry Cut", size: "500 g", price: 145, mrp: 170, category: "meat", visual: "🍗", discount: 15 },
    { id: "honey", name: "Dabur Honey", size: "250 g", price: 125, mrp: 145, category: "healthy", visual: "🍯", discount: 13 },
    { id: "diapers", name: "Pampers Active Baby Diapers", size: "Pack of 5", price: 75, mrp: 85, category: "baby", visual: "🍼", discount: 11 },
    { id: "vitamin", name: "Vitamin C Chewable Tablets", size: "20 tablets", price: 99, mrp: 120, category: "pharma", visual: "💊", discount: 17 },
    { id: "detergent", name: "Surf Excel Easy Wash", size: "500 g", price: 65, mrp: 75, category: "cleaning", visual: "🧺", discount: 13 },
    { id: "tissue", name: "Origami Kitchen Towels", size: "2 rolls", price: 99, mrp: 120, category: "home", visual: "🧻", discount: 17 },
    { id: "shampoo", name: "Dove Daily Shine Shampoo", size: "180 ml", price: 145, mrp: 170, category: "personal", visual: "🧴", discount: 15 },
    { id: "dog-food", name: "Pedigree Adult Dog Food", size: "400 g", price: 110, mrp: 125, category: "pet", visual: "🐕", discount: 12 },
    { id: "paan", name: "Meetha Paan (Pack of 2)", size: "2 pieces", price: 60, mrp: 70, category: "paan", visual: "🌿", discount: 14 }
  ];

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("visible"), 2500);
  }

  function closeDialogs() {
    modalBackdrop.hidden = true;
    dialogs.forEach((dialog) => { dialog.hidden = true; });
  }

  function openDialog(dialog) {
    closeDialogs();
    modalBackdrop.hidden = false;
    dialog.hidden = false;
  }

  function setLocation(value) {
    locationAddress = value;
    localStorage.setItem("blinkit-location", value);
    $("#headerAddress").innerHTML = `${escapeHtml(value || "Select your location")} <span aria-hidden="true">⌄</span>`;
    closeDialogs();
    showToast(value ? `Delivery location set to ${value}` : "Location cleared");
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[char]);
  }

  $("#headerAddress").innerHTML = `${escapeHtml(locationAddress || "Select your location")} <span aria-hidden="true">⌄</span>`;
  $("#locationTrigger").addEventListener("click", () => openDialog($("#locationDialog")));
  $("#saveLocation").addEventListener("click", () => {
    const city = $("#citySelect").value.trim();
    const address = $("#addressInput").value.trim();
    if (!city && !address) {
      $("#locationMessage").textContent = "Choose a city or enter an address/pincode.";
      return;
    }
    setLocation([address, city].filter(Boolean).join(", "));
  });
  $("#detectLocation").addEventListener("click", () => {
    const message = $("#locationMessage");
    if (!navigator.geolocation) {
      message.textContent = "Location detection is not supported by this browser. Enter your address instead.";
      return;
    }
    message.textContent = "Requesting location permission…";
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const detected = `${coords.latitude.toFixed(3)}, ${coords.longitude.toFixed(3)}`;
        $("#addressInput").value = detected;
        message.textContent = "Location detected. Save to use this delivery area.";
      },
      () => { message.textContent = "Could not detect your location. Please enter it manually."; },
      { timeout: 8000 }
    );
  });

  $("#loginTrigger").addEventListener("click", () => {
    if (loggedInPhone) {
      $("#accountMenu").hidden = !$("#accountMenu").hidden;
    } else {
      $("#otpArea").hidden = true;
      $("#loginMessage").textContent = "";
      $("#loginSubmit").textContent = "Continue";
      openDialog($("#loginDialog"));
    }
  });
  $("#loginForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const phone = $("#phoneInput").value.replace(/\D/g, "");
    if (!/^\d{10}$/.test(phone)) {
      $("#loginMessage").textContent = "Enter a valid 10-digit phone number.";
      return;
    }
    if ($("#otpArea").hidden) {
      $("#otpArea").hidden = false;
      $("#loginSubmit").textContent = "Verify & login";
      $("#loginMessage").textContent = "Demo OTP sent. Use 123456 to continue.";
      return;
    }
    if ($("#otpInput").value !== "123456") {
      $("#loginMessage").textContent = "That OTP doesn't match. Try 123456 for this demo.";
      return;
    }
    loggedInPhone = phone;
    localStorage.setItem("blinkit-phone", phone);
    $("#loginTrigger").textContent = "Account";
    $("#accountName").textContent = `+91 ${phone}`;
    closeDialogs();
    showToast("You're logged in!");
  });
  if (loggedInPhone) {
    $("#loginTrigger").textContent = "Account";
    $("#accountName").textContent = `+91 ${loggedInPhone}`;
  }
  $("#logoutButton").addEventListener("click", () => {
    loggedInPhone = "";
    localStorage.removeItem("blinkit-phone");
    $("#loginTrigger").textContent = "Login";
    $("#accountMenu").hidden = true;
    showToast("Logged out");
  });
  $("#addressesButton").addEventListener("click", () => {
    $("#accountMenu").hidden = true;
    $("#infoTitle").textContent = "Saved addresses";
    $("#infoContent").innerHTML = `<p>${locationAddress ? escapeHtml(locationAddress) : "No saved address yet."}</p><button class="secondary-button" type="button" id="editAddress">Choose delivery location</button>`;
    openDialog($("#infoDialog"));
    $("#editAddress").addEventListener("click", () => openDialog($("#locationDialog")));
  });
  $("#ordersButton").addEventListener("click", () => {
    $("#accountMenu").hidden = true;
    $("#infoTitle").textContent = "Order history";
    $("#infoContent").innerHTML = "<p>Your past orders will appear here.</p>";
    openDialog($("#infoDialog"));
  });
  modalBackdrop.addEventListener("click", (event) => {
    if (event.target === modalBackdrop || event.target.closest("[data-close]")) closeDialogs();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeDialogs();
  });
  document.addEventListener("click", (event) => {
    if (!event.target.closest(".account-area")) $("#accountMenu").hidden = true;
  });

  const hints = ["milk", "bread", "chips", "eggs"];
  let hintIndex = 0;
  setInterval(() => {
    if (document.activeElement !== $("#searchInput") && !$("#searchInput").value) {
      hintIndex = (hintIndex + 1) % hints.length;
      $("#searchInput").placeholder = `Search "${hints[hintIndex]}"`;
    }
  }, 2500);
  $("#searchForm").addEventListener("submit", (event) => event.preventDefault());
  $("#searchInput").addEventListener("input", (event) => {
    query = event.target.value.trim().toLowerCase();
    $("#clearSearch").hidden = !query;
    renderCatalog();
  });
  $("#clearSearch").addEventListener("click", () => {
    $("#searchInput").value = "";
    query = "";
    $("#clearSearch").hidden = true;
    renderCatalog();
    $("#searchInput").focus();
  });
  $("#brandLink").addEventListener("click", (event) => {
    event.preventDefault();
    activeFilter = "all";
    query = "";
    $("#searchInput").value = "";
    renderCatalog();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  $("#categoryGrid").addEventListener("click", (event) => {
    const tile = event.target.closest("[data-category]");
    if (!tile) return;
    activeFilter = activeFilter === tile.dataset.category ? "all" : tile.dataset.category;
    renderCatalog();
    $("#catalog").scrollIntoView({ behavior: "smooth" });
  });
  document.querySelectorAll("[data-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      activeFilter = button.dataset.filter;
      renderCatalog();
      $("#catalog").scrollIntoView({ behavior: "smooth" });
    });
  });

  $("#productRows").addEventListener("click", (event) => {
    const control = event.target.closest("[data-quantity-action]");
    if (!control) return;
    const id = control.dataset.productId;
    setQuantity(id, (cart[id] || 0) + (control.dataset.quantityAction === "add" ? 1 : control.dataset.quantityAction === "increment" ? 1 : -1));
  });

  function setQuantity(id, amount) {
    if (amount > 0) cart[id] = amount;
    else delete cart[id];
    renderCatalog();
    renderCart();
  }

  function productCard(product) {
    const quantity = cart[product.id] || 0;
    return `<article class="product-card">
      <span class="discount-badge">${product.discount ? `${product.discount}% OFF` : "BEST PRICE"}</span>
      <button class="product-visual" type="button" aria-label="View ${product.name}">${product.visual}<span class="delivery-pill">10 MINS</span></button>
      <button class="product-title" type="button">${product.name}</button>
      <span class="product-size">${product.size}</span>
      <div class="product-price"><strong>₹${product.price}</strong><del>₹${product.mrp}</del></div>
      ${quantity ? `<div class="quantity-control"><button type="button" data-quantity-action="decrement" data-product-id="${product.id}" aria-label="Remove one">−</button><strong>${quantity}</strong><button type="button" data-quantity-action="increment" data-product-id="${product.id}" aria-label="Add one">+</button></div>` : `<button class="add-button" type="button" data-quantity-action="add" data-product-id="${product.id}">ADD</button>`}
    </article>`;
  }

  function renderCart() {
    const entries = Object.entries(cart).filter(([, quantity]) => quantity > 0);
    const count = entries.reduce((sum, [, quantity]) => sum + quantity, 0);
    const total = entries.reduce((sum, [id, quantity]) => sum + products.find((product) => product.id === id).price * quantity, 0);
    $("#cartCount").textContent = count;
    $("#cartTotal").textContent = `₹${total}`;
    $("#drawerSubtitle").textContent = count ? `${count} item${count === 1 ? "" : "s"} in your cart` : "Your cart is waiting";
    $("#checkoutTrigger").disabled = count === 0;
    $("#cartItems").innerHTML = entries.length ? entries.map(([id, quantity]) => {
      const product = products.find((item) => item.id === id);
      return `<div class="cart-item"><span class="cart-item-visual">${product.visual}</span><div class="cart-item-info"><strong>${product.name}</strong><small>${product.size} · ₹${product.price}</small></div><div class="quantity-control"><button type="button" data-cart-action="decrement" data-product-id="${id}">−</button><strong>${quantity}</strong><button type="button" data-cart-action="increment" data-product-id="${id}">+</button></div></div>`;
    }).join("") : `<div class="cart-empty"><span>🛒</span><h3>Your cart is empty</h3><p>Add some delicious groceries to get started.</p></div>`;
  }

  $("#cartItems").addEventListener("click", (event) => {
    const control = event.target.closest("[data-cart-action]");
    if (!control) return;
    const amount = (cart[control.dataset.productId] || 0) + (control.dataset.cartAction === "increment" ? 1 : -1);
    setQuantity(control.dataset.productId, amount);
  });

  function renderCatalog() {
    const filtered = products.filter((product) => {
      const matchesFilter = activeFilter === "all" || product.category === activeFilter ||
        (activeFilter === "pharma" && product.category === "pharma");
      const categoryName = categories.find((category) => category.key === product.category)?.name || "";
      const matchesQuery = !query || `${product.name} ${product.size} ${categoryName}`.toLowerCase().includes(query);
      return matchesFilter && matchesQuery;
    });
    const category = categories.find((item) => item.key === activeFilter);
    $("#catalogTitle").textContent = query ? "Search results" : category ? category.name : activeFilter === "all" ? "Popular near you" : `${activeFilter[0].toUpperCase()}${activeFilter.slice(1)} picks`;
    $("#resultsLabel").textContent = query ? `${filtered.length} result${filtered.length === 1 ? "" : "s"} for “${$("#searchInput").value.trim()}”` : `${filtered.length} products available`;
    $("#categoryGrid").innerHTML = categories.map((item) => `<button type="button" class="category-tile${activeFilter === item.key ? " active" : ""}" data-category="${item.key}" aria-pressed="${activeFilter === item.key}"><span class="category-icon">${item.icon}</span><span class="category-name">${item.name}</span></button>`).join("");
    const groups = query || activeFilter !== "all" ? [["", filtered]] : categories.map((item) => [item.name, filtered.filter((product) => product.category === item.key)]).filter(([, items]) => items.length);
    $("#emptyState").hidden = filtered.length !== 0;
    $("#productRows").hidden = filtered.length === 0;
    $("#productRows").innerHTML = groups.map(([title, items]) => `<section class="product-row">
      ${title ? `<div class="row-heading"><h3>${title}</h3><button type="button" class="text-button see-all" data-category="${categories.find((item) => item.name === title).key}" aria-expanded="false">See all →</button></div>` : ""}
      <div class="product-grid">${items.slice(0, title ? 6 : items.length).map(productCard).join("")}</div>
      ${title && items.length > 6 ? `<div class="product-grid extra-products" hidden>${items.slice(6).map(productCard).join("")}</div>` : ""}
    </section>`).join("");
    $("#productRows").querySelectorAll(".see-all").forEach((button) => button.addEventListener("click", () => {
      const extra = button.closest(".product-row").querySelector(".extra-products");
      if (!extra) {
        activeFilter = button.dataset.category;
        query = "";
        $("#searchInput").value = "";
        renderCatalog();
        return;
      }
      const expanded = extra.hidden;
      extra.hidden = !expanded;
      button.textContent = expanded ? "Show less ↑" : "See all →";
      button.setAttribute("aria-expanded", String(expanded));
    }));
  }
  renderCatalog();
  renderCart();

  $("#cartTrigger").addEventListener("click", () => {
    $("#cartDrawer").classList.add("open");
    $("#cartDrawer").setAttribute("aria-hidden", "false");
    document.body.classList.add("drawer-open");
  });
  $("#closeCart").addEventListener("click", () => {
    $("#cartDrawer").classList.remove("open");
    $("#cartDrawer").setAttribute("aria-hidden", "true");
    document.body.classList.remove("drawer-open");
  });
})();
