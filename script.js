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
  document.querySelectorAll("[data-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      activeFilter = button.dataset.filter;
      renderCatalog();
      $("#catalog").scrollIntoView({ behavior: "smooth" });
    });
  });

  function renderCatalog() {
    $("#catalogTitle").textContent = activeFilter === "all" ? "Popular near you" : `${activeFilter[0].toUpperCase()}${activeFilter.slice(1)} picks`;
  }
  renderCatalog();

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
