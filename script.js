(() => {
  "use strict";

  const $ = (selector) => document.querySelector(selector);
  const storage = {
    get(key) {
      try { return localStorage.getItem(key); } catch (error) { return null; }
    },
    set(key, value) {
      try { localStorage.setItem(key, value); } catch (error) { showToast("Browser storage is unavailable."); }
    },
    remove(key) {
      try { localStorage.removeItem(key); } catch (error) { showToast("Browser storage is unavailable."); }
    }
  };
  const modalBackdrop = $("#modalBackdrop");
  const dialogs = [$("#locationDialog"), $("#loginDialog"), $("#infoDialog"), $("#productDialog"), $("#checkoutDialog"), $("#trackingDialog")];
  const toast = $("#toast");
  let dialogTrigger = null;
  let toastTimer;
  let locationAddress = storage.get("blinkit-location") || "";
  let loggedInPhone = storage.get("blinkit-phone") || "";
  let query = "";
  let activeFilter = "all";
  let cart = {};
  let selectedProductId = "";
  let sortMode = "relevance";
  let appliedCoupon = storage.get("blinkit-coupon") || "";
  let deliveryTip = 0;
  let orderHistory = [];
  let trackingTimer = 0;
  const productDetails = {
    milk: { manufacturer: "Gujarat Cooperative Milk Marketing Federation", shelfLife: "2 days · Keep refrigerated", packs: [["500 ml", 28], ["1 L", 54]], highlights: ["Pasteurised toned milk", "Rich in calcium and protein"] },
    "orange-juice": { manufacturer: "Dabur India Ltd.", shelfLife: "6 months · Refrigerate after opening", packs: [["1 L", 110], ["200 ml", 30]], highlights: ["Made from real fruit juice", "No added preservatives"] },
    eggs: { manufacturer: "Farm Fresh Foods", shelfLife: "14 days · Keep refrigerated", packs: [["6 pieces", 54], ["12 pieces", 102]], highlights: ["Naturally rich in protein", "Farm fresh selection"] },
    banana: { manufacturer: "Sourced from local farms", shelfLife: "3-5 days · Store at room temperature", packs: [["6 pieces", 42], ["12 pieces", 80]], highlights: ["Naturally ripened", "Hand-picked fresh produce"] },
    bread: { manufacturer: "Modern Food Enterprises", shelfLife: "4 days · Store in a cool, dry place", packs: [["400 g", 35], ["700 g", 55]], highlights: ["Soft and fresh", "Great for everyday sandwiches"] }
  };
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
  const catalogShelves = [
    { title: "Daily essentials", categories: ["dairy", "bakery"] },
    { title: "Fresh fruits & vegetables", categories: ["produce"] },
    { title: "Drinks, snacks & treats", categories: ["drinks", "snacks", "sweets"] },
    { title: "Breakfast & beverages", categories: ["breakfast", "beverages"] },
    { title: "Pantry, protein & more", categories: ["staples", "masala", "sauces", "healthy", "meat", "paan"] },
    { title: "Home & personal care", categories: ["cleaning", "home", "personal"] },
    { title: "Baby, wellness & pets", categories: ["baby", "pharma", "pet"] }
  ];
  const savedCart = storage.get("blinkit-cart");
  if (savedCart) {
    try {
      const parsedCart = JSON.parse(savedCart);
      if (parsedCart && typeof parsedCart === "object" && !Array.isArray(parsedCart)) {
        cart = Object.fromEntries(Object.entries(parsedCart).filter(([id, quantity]) =>
          products.some((product) => product.id === id) && Number.isInteger(quantity) && quantity > 0
        ));
      } else {
        throw new TypeError("Saved cart must be an object of product quantities.");
      }
    } catch (error) {
      console.error("Could not restore the saved cart.", error);
      showToast("Saved cart data could not be loaded.");
      storage.remove("blinkit-cart");
    }
  }
  if (appliedCoupon && !["BLINKIT50", "FIRST10"].includes(appliedCoupon)) {
    storage.remove("blinkit-coupon");
    appliedCoupon = "";
  }
  const savedOrders = storage.get("blinkit-orders");
  if (savedOrders) {
    try {
      const parsedOrders = JSON.parse(savedOrders);
      if (!Array.isArray(parsedOrders)) throw new TypeError("Saved order history must be a list.");
      orderHistory = parsedOrders.filter((order) =>
        order &&
        typeof order.id === "string" &&
        Array.isArray(order.items) &&
        typeof order.address === "string" &&
        Number.isFinite(order.createdAt) &&
        Number.isFinite(order.total)
      );
    } catch (error) {
      console.error("Could not restore saved order history.", error);
      showToast("Saved order history could not be loaded.");
      storage.remove("blinkit-orders");
    }
  }
  $("#footerCategories").innerHTML = categories.map((item) => `<a href="#catalog" data-filter="${item.key}">${item.name}</a>`).join("");

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("visible"), 2500);
  }

  function closeDialogs() {
    modalBackdrop.hidden = true;
    dialogs.forEach((dialog) => { dialog.hidden = true; });
    clearInterval(trackingTimer);
    if (dialogTrigger && document.contains(dialogTrigger)) dialogTrigger.focus();
    dialogTrigger = null;
  }

  function openDialog(dialog) {
    const shouldRestoreTrigger = modalBackdrop.hidden;
    const trigger = shouldRestoreTrigger ? document.activeElement : dialogTrigger;
    closeDialogs();
    dialogTrigger = trigger;
    modalBackdrop.hidden = false;
    dialog.hidden = false;
  }

  function setLocation(value) {
    locationAddress = value;
    storage.set("blinkit-location", value);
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
      $("#loginTrigger").setAttribute("aria-expanded", String(!$("#accountMenu").hidden));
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
    storage.set("blinkit-phone", phone);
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
    storage.remove("blinkit-phone");
    $("#loginTrigger").textContent = "Login";
    $("#accountMenu").hidden = true;
    $("#loginTrigger").setAttribute("aria-expanded", "false");
    showToast("Logged out");
  });
  $("#addressesButton").addEventListener("click", () => {
    $("#accountMenu").hidden = true;
    $("#loginTrigger").setAttribute("aria-expanded", "false");
    $("#infoTitle").textContent = "Saved addresses";
    $("#infoContent").innerHTML = `<p>${locationAddress ? escapeHtml(locationAddress) : "No saved address yet."}</p><button class="secondary-button" type="button" id="editAddress">Choose delivery location</button>`;
    openDialog($("#infoDialog"));
    $("#editAddress").addEventListener("click", () => openDialog($("#locationDialog")));
  });
  $("#ordersButton").addEventListener("click", () => {
    $("#accountMenu").hidden = true;
    $("#loginTrigger").setAttribute("aria-expanded", "false");
    $("#infoTitle").textContent = "Order history";
    renderOrderHistory();
    openDialog($("#infoDialog"));
  });
  $("#infoContent").addEventListener("click", (event) => {
    const trackButton = event.target.closest("[data-track-order]");
    if (!trackButton) return;
    const order = orderHistory.find((item) => item.id === trackButton.dataset.trackOrder);
    if (order) openOrderTracking(order);
  });
  modalBackdrop.addEventListener("click", (event) => {
    if (event.target === modalBackdrop || event.target.closest("[data-close]")) closeDialogs();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeDialogs();
      closeCart();
    }
  });
  document.addEventListener("click", (event) => {
    if (!event.target.closest(".account-area")) {
      $("#accountMenu").hidden = true;
      $("#loginTrigger").setAttribute("aria-expanded", "false");
    }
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
    if (control) {
      const id = control.dataset.productId;
      setQuantity(id, (cart[id] || 0) + (control.dataset.quantityAction === "decrement" ? -1 : 1));
      return;
    }
    const detailTrigger = event.target.closest("[data-product-detail]");
    if (detailTrigger) openProductDetail(detailTrigger.dataset.productDetail);
  });

  function setQuantity(id, amount) {
    if (!products.some((product) => product.id === id)) return;
    const quantity = Math.max(0, Math.min(99, Math.floor(Number(amount) || 0)));
    if (quantity > 0) cart[id] = quantity;
    else delete cart[id];
    storage.set("blinkit-cart", JSON.stringify(cart));
    renderCatalog();
    renderCart();
    if (selectedProductId) renderProductDetail(selectedProductId);
  }

  function productCard(product) {
    const quantity = cart[product.id] || 0;
    return `<article class="product-card">
      <span class="discount-badge">${product.discount ? `${product.discount}% OFF` : "BEST PRICE"}</span>
      <button class="product-visual" type="button" data-product-detail="${product.id}" aria-label="View ${product.name}">${product.visual}<span class="delivery-pill">10 MINS</span></button>
      <button class="product-title" type="button" data-product-detail="${product.id}">${product.name}</button>
      <span class="product-size">${product.size}</span>
      <div class="product-price"><strong>₹${product.price}</strong><del>₹${product.mrp}</del></div>
      ${quantity ? `<div class="quantity-control"><button type="button" data-quantity-action="decrement" data-product-id="${product.id}" aria-label="Remove one">−</button><strong>${quantity}</strong><button type="button" data-quantity-action="increment" data-product-id="${product.id}" aria-label="Add one">+</button></div>` : `<button class="add-button" type="button" data-quantity-action="add" data-product-id="${product.id}">ADD</button>`}
    </article>`;
  }

  function getBillTotals() {
    const entries = Object.entries(cart).filter(([, quantity]) => quantity > 0);
    const count = entries.reduce((sum, [, quantity]) => sum + quantity, 0);
    const subtotal = entries.reduce((sum, [id, quantity]) => sum + products.find((product) => product.id === id).price * quantity, 0);
    const savings = entries.reduce((sum, [id, quantity]) => {
      const product = products.find((item) => item.id === id);
      return sum + Math.max(0, product.mrp - product.price) * quantity;
    }, 0);
    const delivery = subtotal >= 199 || subtotal === 0 ? 0 : 25;
    const handling = subtotal ? 4 : 0;
    const smallCart = subtotal > 0 && subtotal < 99 ? 20 : 0;
    let couponDiscount = 0;
    if (appliedCoupon === "BLINKIT50") {
      if (subtotal >= 299) couponDiscount = 50;
    } else if (appliedCoupon === "FIRST10") {
      couponDiscount = Math.round(subtotal * 0.1);
    }
    const grandTotal = Math.max(0, subtotal + delivery + handling + smallCart + deliveryTip - couponDiscount);
    return { entries, count, subtotal, savings, delivery, handling, smallCart, couponDiscount, grandTotal };
  }

  function renderCart() {
    const totals = getBillTotals();
    const couponMessage = appliedCoupon === "BLINKIT50" && !totals.couponDiscount
      ? `Add items worth ₹${299 - totals.subtotal} more to use BLINKIT50.`
      : "";
    const { entries, count, subtotal, savings, delivery, handling, smallCart, couponDiscount, grandTotal } = totals;
    $("#cartCount").textContent = count;
    $("#cartTotal").textContent = `₹${grandTotal}`;
    $("#drawerSubtitle").textContent = count ? `${count} item${count === 1 ? "" : "s"} in your cart` : "Your cart is waiting";
    $("#checkoutTrigger").disabled = count === 0;
    $("#billItemsTotal").textContent = `₹${subtotal}`;
    $("#savingsLabel").textContent = savings ? `You save ₹${savings}` : "";
    $("#deliveryCharge").textContent = delivery ? `₹${delivery}` : "FREE";
    $("#handlingCharge").textContent = `₹${handling}`;
    $("#smallCartRow").hidden = !smallCart;
    $("#smallCartCharge").textContent = `₹${smallCart}`;
    $("#couponDiscountRow").hidden = !couponDiscount;
    $("#couponDiscount").textContent = `−₹${couponDiscount}`;
    $("#tipDisplay").textContent = `₹${deliveryTip}`;
    $("#couponInput").value = appliedCoupon;
    $("#couponMessage").textContent = couponMessage || (appliedCoupon && couponDiscount ? `${appliedCoupon} applied` : "");
    $("#deliveryMessage").textContent = subtotal >= 199 ? "You unlocked free delivery!" : "Free delivery above ₹199";
    $("#deliveryRemaining").textContent = subtotal >= 199 ? "" : `Add ₹${199 - subtotal} more`;
    $("#deliveryProgressBar").style.width = `${Math.min(100, (subtotal / 199) * 100)}%`;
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

  $("#applyCoupon").addEventListener("click", () => {
    const code = $("#couponInput").value.trim().toUpperCase();
    if (!["BLINKIT50", "FIRST10"].includes(code)) {
      appliedCoupon = "";
      storage.remove("blinkit-coupon");
      $("#couponMessage").textContent = "Enter a valid code: BLINKIT50 or FIRST10.";
      renderCart();
      return;
    }
    if (code === "BLINKIT50" && getBillTotals().subtotal < 299) {
      $("#couponMessage").textContent = "BLINKIT50 applies to orders above ₹299.";
      return;
    }
    appliedCoupon = code;
    storage.set("blinkit-coupon", code);
    renderCart();
  });
  $("#couponInput").addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      $("#applyCoupon").click();
    }
  });
  document.querySelector(".tip-options").addEventListener("click", (event) => {
    const button = event.target.closest("[data-tip]");
    if (!button) return;
    deliveryTip = Number(button.dataset.tip);
    document.querySelectorAll("[data-tip]").forEach((option) => option.classList.toggle("selected", option === button));
    renderCart();
  });

  function renderCatalog() {
    const filtered = products.filter((product) => {
      const matchesFilter = activeFilter === "all" || product.category === activeFilter ||
        (activeFilter === "pharma" && product.category === "pharma");
      const categoryName = categories.find((category) => category.key === product.category)?.name || "";
      const matchesQuery = !query || `${product.name} ${product.size} ${categoryName}`.toLowerCase().includes(query);
      return matchesFilter && matchesQuery;
    });
    if (sortMode === "price-low") filtered.sort((a, b) => a.price - b.price);
    if (sortMode === "price-high") filtered.sort((a, b) => b.price - a.price);
    if (sortMode === "discount") filtered.sort((a, b) => b.discount - a.discount);
    const category = categories.find((item) => item.key === activeFilter);
    $("#catalogTitle").textContent = query ? "Search results" : category ? category.name : activeFilter === "all" ? "Popular near you" : `${activeFilter[0].toUpperCase()}${activeFilter.slice(1)} picks`;
    $("#resultsLabel").textContent = query ? `${filtered.length} result${filtered.length === 1 ? "" : "s"} for “${$("#searchInput").value.trim()}”` : `${filtered.length} products available`;
    $("#categoryGrid").innerHTML = categories.map((item) => `<button type="button" class="category-tile${activeFilter === item.key ? " active" : ""}" data-category="${item.key}" aria-pressed="${activeFilter === item.key}"><span class="category-icon">${item.icon}</span><span class="category-name">${item.name}</span></button>`).join("");
    const groups = query || activeFilter !== "all"
      ? [{ title: "", items: filtered }]
      : catalogShelves.map((shelf) => ({
        title: shelf.title,
        items: filtered.filter((product) => shelf.categories.includes(product.category))
      })).filter((group) => group.items.length);
    $("#emptyState").hidden = filtered.length !== 0;
    $("#productRows").hidden = filtered.length === 0;
    $("#productRows").innerHTML = groups.map(({ title, items }) => `<section class="product-row">
      ${title ? `<div class="row-heading"><h3>${title}</h3>${items.length > 4 ? `<button type="button" class="text-button see-all" aria-expanded="false">See all →</button>` : ""}</div>` : ""}
      <div class="product-grid">${items.slice(0, title ? 4 : items.length).map(productCard).join("")}</div>
      ${title && items.length > 4 ? `<div class="product-grid extra-products" hidden>${items.slice(4).map(productCard).join("")}</div>` : ""}
    </section>`).join("");
    $("#productRows").querySelectorAll(".see-all").forEach((button) => button.addEventListener("click", () => {
      const extra = button.closest(".product-row").querySelector(".extra-products");
      const expanded = extra.hidden;
      extra.hidden = !expanded;
      button.textContent = expanded ? "Show less ↑" : "See all →";
      button.setAttribute("aria-expanded", String(expanded));
    }));
  }
  renderCatalog();
  renderCart();
  $("#sortSelect").addEventListener("change", (event) => {
    sortMode = event.target.value;
    renderCatalog();
  });

  function openProductDetail(id) {
    selectedProductId = id;
    renderProductDetail(id);
    openDialog($("#productDialog"));
  }

  function renderProductDetail(id) {
    const product = products.find((item) => item.id === id);
    if (!product) return;
    const details = productDetails[id] || {
      manufacturer: product.name.split(" ").slice(0, 2).join(" "),
      shelfLife: "See pack for best-before date",
      packs: [[product.size, product.price]],
      highlights: ["Quality checked for freshness", "Delivered to you in minutes"]
    };
    const selectedPack = details.packs.find(([size]) => size === product.size) || details.packs[0];
    const quantity = cart[id] || 0;
    $("#productDetailContent").innerHTML = `<span class="detail-visual">${product.visual}</span>
      <span class="eyebrow">${product.category.toUpperCase()} · 10 MIN DELIVERY</span>
      <h2 id="productDetailTitle">${product.name}</h2>
      <p class="detail-manufacturer">Sold by ${details.manufacturer}</p>
      <div class="detail-info"><span>Pack size</span><div class="pack-options">${details.packs.map(([size]) => `<button type="button" class="pack-option${size === selectedPack[0] ? " selected" : ""}" data-pack-size="${size}">${size}</button>`).join("")}</div></div>
      <div class="detail-info"><span>Unit price</span><strong>₹${product.price} / ${product.size}</strong></div>
      <div class="detail-info"><span>Shelf life</span><strong>${details.shelfLife}</strong></div>
      <h3>Highlights</h3><ul class="detail-highlights">${details.highlights.map((highlight) => `<li>${highlight}</li>`).join("")}</ul>
      ${quantity ? `<div class="quantity-control detail-quantity"><button type="button" data-quantity-action="decrement" data-product-id="${id}" aria-label="Remove one">−</button><strong>${quantity}</strong><button type="button" data-quantity-action="increment" data-product-id="${id}" aria-label="Add one">+</button></div>` : `<button class="primary-button detail-add" type="button" data-quantity-action="add" data-product-id="${id}">ADD TO CART</button>`}`;
    $("#productDetailContent").onclick = (event) => {
      const pack = event.target.closest("[data-pack-size]");
      if (pack) {
        $("#productDetailContent").querySelectorAll(".pack-option").forEach((option) => option.classList.toggle("selected", option === pack));
        return;
      }
      const quantityAction = event.target.closest("[data-quantity-action]");
      if (quantityAction) {
        const amount = (cart[id] || 0) + (quantityAction.dataset.quantityAction === "decrement" ? -1 : 1);
        setQuantity(id, amount);
      }
    };
  }

  $("#cartTrigger").addEventListener("click", () => {
    $("#cartDrawer").classList.add("open");
    $("#cartDrawer").setAttribute("aria-hidden", "false");
    $("#cartTrigger").setAttribute("aria-expanded", "true");
    document.body.classList.add("drawer-open");
    $("#drawerBackdrop").hidden = false;
  });
  function closeCart() {
    $("#cartDrawer").classList.remove("open");
    $("#cartDrawer").setAttribute("aria-hidden", "true");
    $("#cartTrigger").setAttribute("aria-expanded", "false");
    document.body.classList.remove("drawer-open");
    $("#drawerBackdrop").hidden = true;
    $("#cartTrigger").focus();
  }
  $("#closeCart").addEventListener("click", closeCart);
  $("#drawerBackdrop").addEventListener("click", closeCart);

  $("#checkoutTrigger").addEventListener("click", () => {
    const totals = getBillTotals();
    $("#checkoutAddress").value = locationAddress;
    $("#checkoutSummary").textContent = `${totals.count} items · Total ₹${totals.grandTotal}`;
    $("#checkoutMessage").textContent = "";
    openDialog($("#checkoutDialog"));
  });
  $("#checkoutForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const address = $("#checkoutAddress").value.trim();
    const totals = getBillTotals();
    if (!totals.count || !address) {
      $("#checkoutMessage").textContent = "Add items and confirm a delivery address before placing your order.";
      return;
    }
    const paymentMethod = new FormData($("#checkoutForm")).get("paymentMethod");
    const order = {
      id: `BLK${Date.now().toString(36).toUpperCase()}`,
      createdAt: Date.now(),
      address,
      paymentMethod,
      subtotal: totals.subtotal,
      total: totals.grandTotal,
      status: "confirmed",
      items: totals.entries.map(([id, quantity]) => {
        const product = products.find((item) => item.id === id);
        return { id, name: product.name, size: product.size, price: product.price, quantity, visual: product.visual };
      })
    };
    orderHistory.unshift(order);
    storage.set("blinkit-orders", JSON.stringify(orderHistory));
    locationAddress = address;
    storage.set("blinkit-location", address);
    $("#headerAddress").innerHTML = `${escapeHtml(address)} <span aria-hidden="true">⌄</span>`;
    cart = {};
    storage.set("blinkit-cart", JSON.stringify(cart));
    appliedCoupon = "";
    storage.remove("blinkit-coupon");
    deliveryTip = 0;
    renderCart();
    closeDialogs();
    closeCart();
    openOrderTracking(order);
    showToast("Order placed successfully!");
  });

  function renderOrderHistory() {
    $("#infoContent").innerHTML = orderHistory.length ? orderHistory.map((order) => {
      const itemSummary = order.items.map((item) => `${escapeHtml(item.name)} × ${item.quantity}`).join(", ");
      const date = new Date(order.createdAt).toLocaleString();
      const delivered = Date.now() - order.createdAt >= 600000;
      return `<article class="order-history-card"><div><strong>Order ${escapeHtml(order.id)}</strong><small>${escapeHtml(date)} · ₹${Number(order.total) || 0}</small></div><p>${itemSummary}</p><span class="order-status">${delivered ? "Delivered" : "In progress"}</span><button class="text-button" type="button" data-track-order="${escapeHtml(order.id)}">${delivered ? "View order" : "Track order"} →</button></article>`;
    }).join("") : "<p>Your past orders will appear here once you place an order.</p>";
  }

  function openOrderTracking(order) {
    openDialog($("#trackingDialog"));
    renderOrderTracking(order);
    clearInterval(trackingTimer);
    if (Date.now() - order.createdAt < 600000) {
      trackingTimer = setInterval(() => renderOrderTracking(order), 1000);
    }
  }

  function renderOrderTracking(order) {
    const elapsed = Math.max(0, Math.floor((Date.now() - order.createdAt) / 1000));
    const remaining = Math.max(0, 600 - elapsed);
    const currentStep = elapsed >= 600 ? 3 : elapsed >= 180 ? 2 : elapsed >= 60 ? 1 : 0;
    const minutes = Math.floor(remaining / 60).toString().padStart(2, "0");
    const seconds = (remaining % 60).toString().padStart(2, "0");
    $("#countdownDisplay").textContent = `${minutes}:${seconds}`;
    $("#trackingOrderNumber").textContent = `Order ${order.id} · ${order.items.length} product${order.items.length === 1 ? "" : "s"} · ₹${order.total}`;
    $("#trackingAddress").textContent = `Delivering to: ${order.address}`;
    $("#trackingTitle").textContent = currentStep === 3 ? "Your order has been delivered!" : "Your order is on its way!";
    const steps = Array.from($("#trackingSteps").querySelectorAll("li"));
    steps.forEach((step, index) => {
      step.classList.toggle("complete", index < currentStep);
      step.classList.toggle("current", index === currentStep);
      step.querySelector(".step-marker").textContent = index < currentStep ? "✓" : String(index + 1);
    });
    order.status = currentStep === 3 ? "delivered" : ["confirmed", "packing", "onway"][currentStep];
    const savedOrder = orderHistory.find((item) => item.id === order.id);
    if (savedOrder && savedOrder.status !== order.status) {
      savedOrder.status = order.status;
      storage.set("blinkit-orders", JSON.stringify(orderHistory));
    }
    if (currentStep === 3) clearInterval(trackingTimer);
  }
})();
