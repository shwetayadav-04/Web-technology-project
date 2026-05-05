/*
  Wanderlust frontend script
  - auth functions
  - property functions
  - UI render functions
  - modal helpers
  - general helpers
*/

var API_URL = "http://localhost:5000/api";
var activeProperties = [];
var activeSearch = "";
var activeFilter = "All";
var activeModalPropertyId = null;

var defaultImages = {
  "Rooms": "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?q=80&w=800&auto=format&fit=crop",
  "Villas": "https://images.unsplash.com/photo-1601918774516-4d9c6b9b11a8?q=80&w=800&auto=format&fit=crop",
  "Farmhouse": "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=800&auto=format&fit=crop",
  "Beach": "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?q=80&w=800&auto=format&fit=crop",
  "Mountain": "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?q=80&w=800&auto=format&fit=crop"
};

// ----------------------
// Helper functions
// ----------------------
function parseEnv(text) {
  var env = {};
  text.split(/\r?\n/).forEach(function (line) {
    var trimmed = line.trim();
    if (!trimmed || trimmed.charAt(0) === "#") return;

    var separatorIndex = trimmed.indexOf("=");
    if (separatorIndex === -1) return;

    var key = trimmed.slice(0, separatorIndex).trim();
    var value = trimmed.slice(separatorIndex + 1).trim();

    if (
      (value.charAt(0) === '"' && value.charAt(value.length - 1) === '"') ||
      (value.charAt(0) === "'" && value.charAt(value.length - 1) === "'")
    ) {
      value = value.slice(1, -1);
    }

    env[key] = value;
  });
  return env;
}

async function loadFrontendEnv() {
  try {
    var response = await fetch(".env", { cache: "no-store" });
    if (!response.ok) return;

    var env = parseEnv(await response.text());
    API_URL = (env.API_URL || API_URL).replace(/\/+$/, "");
  } catch (error) {
    // Keep the local fallback when .env is unavailable, such as direct file open.
  }
}

function getDefaultImage(category) {
  return defaultImages[category] || defaultImages["Rooms"];
}

function normalizeUser(user) {
  if (!user) return null;
  if (!user.id) {
    user.id = user._id || user.id;
  }
  return user;
}

function getSession() {
  return JSON.parse(localStorage.getItem("wl_session") || "null");
}

function saveSession(session) {
  if (session && session.user) {
    session.user = normalizeUser(session.user);
  }
  localStorage.setItem("wl_session", JSON.stringify(session));
}

function clearSession() {
  localStorage.removeItem("wl_session");
}

function getUser() {
  var session = getSession();
  return session ? session.user : null;
}

function getAuthToken() {
  var session = getSession();
  return session ? session.token : null;
}

function authHeaders() {
  var headers = {
    "Content-Type": "application/json"
  };
  var token = getAuthToken();
  if (token) {
    headers["Authorization"] = "Bearer " + token;
  }
  return headers;
}

async function fetchJSON(url, options) {
  if (!options) options = {};
  if (options.body && typeof options.body === "object") {
    options.body = JSON.stringify(options.body);
  }

  var response = await fetch(url, options);
  var text = await response.text();
  var data = text ? JSON.parse(text) : {};

  if (!response.ok) {
    var message = data.message || response.statusText || "Request failed.";
    throw new Error(message);
  }

  return data;
}

function showToast(message, type) {
  var toast = document.getElementById("toast");
  if (!toast) return;

  toast.textContent = message;
  toast.className = "show " + (type || "");

  setTimeout(function () {
    toast.className = "";
  }, 3200);
}

function getPropertyId(property) {
  return property.id || property._id || "";
}

function getPropertyOwnerId(property) {
  if (!property.owner) return null;
  if (typeof property.owner === "object") {
    var ownerId = property.owner._id || property.owner.id || null;
    return ownerId ? ownerId.toString() : null;
  }
  return property.owner;
}

function redirectToLogin() {
  window.location.href = "login.html";
}

function redirectToHome() {
  window.location.href = "index.html";
}

// ----------------------
// Auth functions
// ----------------------
async function doSignup() {
  var firstName = document.getElementById("sig-fname").value.trim();
  var lastName = document.getElementById("sig-lname").value.trim();
  var email = document.getElementById("sig-email").value.trim().toLowerCase();
  var password = document.getElementById("sig-pass").value;

  if (!firstName || !lastName || !email || !password) {
    return showToast("Please fill in all fields.", "red");
  }
  if (password.length < 6) {
    return showToast("Password must be at least 6 characters.", "red");
  }

  try {
    var data = await fetchJSON(API_URL + "/auth/signup", {
      method: "POST",
      headers: authHeaders(),
      body: { firstName: firstName, lastName: lastName, email: email, password: password }
    });

    saveSession({ user: data.user, token: data.token });
    showToast("Account created! Welcome, " + data.user.firstName + "!", "green");
    setTimeout(redirectToHome, 1200);
  } catch (error) {
    showToast(error.message, "red");
  }
}

async function doLogin() {
  var email = document.getElementById("login-email").value.trim().toLowerCase();
  var password = document.getElementById("login-pass").value;

  if (!email || !password) {
    return showToast("Please enter email and password.", "red");
  }

  try {
    var data = await fetchJSON(API_URL + "/auth/login", {
      method: "POST",
      headers: authHeaders(),
      body: { email: email, password: password }
    });

    saveSession({ user: data.user, token: data.token });
    showToast("Welcome back, " + data.user.firstName + "!", "green");
    setTimeout(redirectToHome, 1200);
  } catch (error) {
    showToast(error.message, "red");
  }
}

function doLogout() {
  clearSession();
  showToast("Logged out successfully.");
  setTimeout(redirectToHome, 1000);
}

function doSearch() {
  var input = document.getElementById("search-loc");
  if (!input) return;

  activeSearch = input.value.trim().toLowerCase();
  renderCards();
}

function setFilter(clickedChip) {
  document.querySelectorAll(".chip").forEach(function (chip) {
    chip.classList.remove("active");
  });

  clickedChip.classList.add("active");
  activeFilter = clickedChip.dataset.cat;
  renderCards();
}

// ----------------------
// Property API functions
// ----------------------
async function fetchProperties() {
  return await fetchJSON(API_URL + "/properties", {
    method: "GET",
    headers: authHeaders()
  });
}

async function fetchPropertyById(id) {
  return await fetchJSON(API_URL + "/properties/" + id, {
    method: "GET",
    headers: authHeaders()
  });
}

async function fetchMyProperties() {
  return await fetchJSON(API_URL + "/properties/my/listings", {
    method: "GET",
    headers: authHeaders()
  });
}

async function createProperty(data) {
  return await fetchJSON(API_URL + "/properties", {
    method: "POST",
    headers: authHeaders(),
    body: data
  });
}

async function updateProperty(id, data) {
  return await fetchJSON(API_URL + "/properties/" + id, {
    method: "PUT",
    headers: authHeaders(),
    body: data
  });
}

async function deletePropertyApi(id) {
  return await fetchJSON(API_URL + "/properties/" + id, {
    method: "DELETE",
    headers: authHeaders()
  });
}

async function deleteProperty(id) {
  if (!getUser()) {
    redirectToLogin();
    return;
  }

  try {
    await deletePropertyApi(id);
    showToast("Property deleted.", "green");

    if (document.getElementById("my-cards-grid")) {
      await renderMyCards();
    } else {
      activeProperties = await fetchProperties();
      renderCards();
    }
  } catch (error) {
    showToast(error.message, "red");
  }
}

async function createBooking(data) {
  return await fetchJSON(API_URL + "/bookings", {
    method: "POST",
    headers: authHeaders(),
    body: data
  });
}

async function fetchMyBookings() {
  return await fetchJSON(API_URL + "/bookings/my", {
    method: "GET",
    headers: authHeaders()
  });
}

function formatBookingDate(dateString) {
  var date = new Date(dateString);
  if (isNaN(date.getTime())) return "-";
  return date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

function renderBookingCard(booking) {
  var property = booking.property || {};
  var imgSrc = property.img || getDefaultImage(property.category);
  var totalPrice = booking.totalPrice ? Number(booking.totalPrice).toLocaleString("en-IN") : "—";

  return (
    '<div class="card booking-card">' +
      '<img src="' + imgSrc + '" alt="' + (property.title || "Stay") + '" ' +
           'onerror="this.src=\'' + getDefaultImage(property.category) + '\'">' +
      '<div class="card-body">' +
        '<span class="card-tag">' + (property.category || "Stay") + '</span>' +
        '<h3>' + (property.title || "Untitled stay") + '</h3>' +
        '<p class="meta">' + (property.location || "Unknown location") + '</p>' +
        '<p class="meta">' + formatBookingDate(booking.checkIn) + ' → ' + formatBookingDate(booking.checkOut) + '</p>' +
        '<p class="price">₹' + totalPrice + '</p>' +
      '</div>' +
    '</div>'
  );
}

async function renderMyBookings() {
  var grid = document.getElementById("bookings-grid");
  var emptyMsg = document.getElementById("bookings-empty-msg");
  if (!grid) return;

  if (!getUser()) {
    redirectToLogin();
    return;
  }

  try {
    var bookings = await fetchMyBookings();
    if (!bookings || bookings.length === 0) {
      grid.innerHTML = "";
      if (emptyMsg) emptyMsg.classList.remove("hidden");
      return;
    }

    if (emptyMsg) emptyMsg.classList.add("hidden");
    grid.innerHTML = bookings.map(renderBookingCard).join("");
  } catch (error) {
    showToast("Unable to load bookings. " + error.message, "red");
    grid.innerHTML = "";
    if (emptyMsg) emptyMsg.classList.remove("hidden");
  }
}

function toggleDropdown() {
  var dropdown = document.getElementById("user-dropdown");
  if (!dropdown) return;
  dropdown.classList.toggle("hidden");
}

// ----------------------
// UI render functions
// ----------------------
function setupHeader() {
  var user = getUser();
  var loggedIn = Boolean(user);

  var btnLogin = document.getElementById("btn-login");
  var btnSignup = document.getElementById("btn-signup");
  var userChip = document.getElementById("user-chip");
  var btnAddProp = document.getElementById("btn-add-prop");
  var navMyProps = document.getElementById("nav-my-props");
  var navMyBookings = document.getElementById("nav-my-bookings");

  if (btnLogin) btnLogin.classList.toggle("hidden", loggedIn);
  if (btnSignup) btnSignup.classList.toggle("hidden", loggedIn);
  if (userChip) userChip.classList.toggle("hidden", !loggedIn);
  if (btnAddProp) btnAddProp.classList.toggle("hidden", !loggedIn);
  if (navMyProps) navMyProps.classList.toggle("hidden", !loggedIn);
  if (navMyBookings) navMyBookings.classList.toggle("hidden", !loggedIn);

  if (loggedIn) {
    var avatarEl = document.getElementById("avatar-letter");
    var nameEl = document.getElementById("user-name-chip");
    var emailEl = document.getElementById("dropdown-email");

    if (avatarEl) avatarEl.textContent = user.firstName[0].toUpperCase();
    if (nameEl) nameEl.textContent = user.firstName;
    if (emailEl) emailEl.textContent = user.email;
  }
}

function applyFilters(properties) {
  var filtered = properties;

  if (activeFilter !== "All") {
    filtered = filtered.filter(function (property) {
      return property.category === activeFilter;
    });
  }

  if (activeSearch) {
    filtered = filtered.filter(function (property) {
      return (
        property.title.toLowerCase().includes(activeSearch) ||
        property.location.toLowerCase().includes(activeSearch)
      );
    });
  }

  return filtered;
}

function renderPropertyCard(property, user) {
  var propId = getPropertyId(property);
  var ownerId = getPropertyOwnerId(property);
  var isOwner = user && ownerId === user.id;

  var ownerButtons = "";
  if (isOwner) {
    ownerButtons =
      '<div class="card-actions">' +
        '<a class="action-btn" href="add-property.html?id=' + propId + '"> Edit</a>' +
        '<button class="action-btn delete" onclick="deleteProperty(\'' + propId + '\')">🗑 Delete</button>' +
      '</div>';
  }

  var imgSrc = property.img || getDefaultImage(property.category);
  var formattedPrice = Number(property.price).toLocaleString("en-IN");

  return (
    '<div class="card">' +
      '<span class="card-tag">' + property.category + '</span>' +
      ownerButtons +
      '<img src="' + imgSrc + '" alt="' + property.title + '" ' +
           'onerror="this.src=\'' + getDefaultImage(property.category) + '\'">' +
      '<div class="card-body">' +
        '<h3>' + property.title + '</h3>' +
        '<p class="meta"> ' + property.location + '</p>' +
        '<p class="meta"> Up to ' + (property.guests || "?") + ' guests &nbsp;|&nbsp;  ' + (property.amenities || "—") + '</p>' +
        '<p class="price">₹' + formattedPrice + ' / night</p>' +
        '<button class="view-btn" onclick="openDetail(\'' + propId + '\')">View Details</button>' +
      '</div>' +
    '</div>'
  );
}

function renderCards() {
  var grid = document.getElementById("cards-grid");
  var emptyMsg = document.getElementById("empty-msg");
  var countText = document.getElementById("count-text");
  if (!grid) return;

  var user = getUser();
  var list = applyFilters(activeProperties);

  if (countText) {
    countText.textContent = list.length + " stay" + (list.length !== 1 ? "s" : "") + " found";
  }

  if (list.length === 0) {
    grid.innerHTML = "";
    if (emptyMsg) emptyMsg.classList.remove("hidden");
    return;
  }

  if (emptyMsg) emptyMsg.classList.add("hidden");
  grid.innerHTML = list.map(function (property) {
    return renderPropertyCard(property, user);
  }).join("");
}

function renderMyPropertyCard(property) {
  var propId = getPropertyId(property);
  var imgSrc = property.img || getDefaultImage(property.category);
  var formattedPrice = Number(property.price).toLocaleString("en-IN");

  return (
    '<div class="card">' +
      '<span class="card-tag">' + property.category + '</span>' +
      '<div class="card-actions">' +
        '<a class="action-btn" href="add-property.html?id=' + propId + '"> Edit</a>' +
        '<button class="action-btn delete" onclick="deleteProperty(\'' + propId + '\')">🗑 Delete</button>' +
      '</div>' +
      '<img src="' + imgSrc + '" alt="' + property.title + '" ' +
           'onerror="this.src=\'' + getDefaultImage(property.category) + '\'">' +
      '<div class="card-body">' +
        '<h3>' + property.title + '</h3>' +
        '<p class="meta">' + property.location + '</p>' +
        '<p class="meta"> ' + (property.guests || "?") + ' guests &nbsp;|&nbsp;  ' + (property.amenities || "—") + '</p>' +
        '<p class="price">₹' + formattedPrice + ' / night</p>' +
      '</div>' +
    '</div>'
  );
}

async function renderMyCards() {
  var user = getUser();
  var grid = document.getElementById("my-cards-grid");
  var emptyMsg = document.getElementById("my-empty-msg");
  if (!grid) return;

  if (!user) {
    redirectToLogin();
    return;
  }

  try {
    var properties = await fetchMyProperties();
    if (properties.length === 0) {
      grid.innerHTML = "";
      if (emptyMsg) emptyMsg.classList.remove("hidden");
      return;
    }

    if (emptyMsg) emptyMsg.classList.add("hidden");
    grid.innerHTML = properties.map(renderMyPropertyCard).join("");
  } catch (error) {
    showToast("Unable to load your listings. " + error.message, "red");
    grid.innerHTML = "";
    if (emptyMsg) emptyMsg.classList.remove("hidden");
  }
}

// ----------------------
// Modal functions
// ----------------------
function openDetail(propId) {
  activeModalPropertyId = propId;

  var property = activeProperties.find(function (item) {
    return getPropertyId(item) === propId;
  });

  if (!property) return;

  var modalImg = document.getElementById("modal-img");
  var modalTitle = document.getElementById("modal-title");
  var modalLocation = document.getElementById("modal-location");
  var modalAmenities = document.getElementById("modal-amenities");
  var modalPrice = document.getElementById("modal-price");
  var modalDesc = document.getElementById("modal-desc");

  if (modalImg) modalImg.src = property.img || getDefaultImage(property.category);
  if (modalTitle) modalTitle.textContent = property.title;
  if (modalLocation) modalLocation.textContent = property.location;
  if (modalAmenities) modalAmenities.textContent = " " + (property.amenities || "—") + "  |  Up to " + (property.guests || "?") + " guests";
  if (modalPrice) modalPrice.textContent = "₹" + Number(property.price).toLocaleString("en-IN") + " / night";
  if (modalDesc) modalDesc.textContent = property.desc || "No description provided.";

  var overlay = document.getElementById("detail-overlay");
  if (overlay) overlay.classList.add("open");
}

function closeDetail() {
  activeModalPropertyId = null;
  var overlay = document.getElementById("detail-overlay");
  if (overlay) overlay.classList.remove("open");
}

function setupDetailModal() {
  var overlay = document.getElementById("detail-overlay");
  if (!overlay) return;

  overlay.addEventListener("click", function (e) {
    if (e.target === overlay) closeDetail();
  });
}

async function doBooking() {
  if (!getUser()) {
    closeDetail();
    redirectToLogin();
    return;
  }

  var checkIn = document.getElementById("book-in").value;
  var checkOut = document.getElementById("book-out").value;
  var guests = document.getElementById("book-guests").value;

  if (!activeModalPropertyId) {
    return showToast("Unable to book this stay.", "red");
  }
  if (!checkIn || !checkOut) {
    return showToast("Please select check-in and check-out dates.", "red");
  }
  if (checkIn >= checkOut) {
    return showToast("Check-out must be after check-in.", "red");
  }

  try {
    await createBooking({
      propertyId: activeModalPropertyId,
      checkIn: checkIn,
      checkOut: checkOut,
      guests: Number(guests) || 1
    });

    closeDetail();
    showToast("🎉 Booking confirmed! Enjoy your stay.", "green");
  } catch (error) {
    showToast(error.message, "red");
  }
}

// ----------------------
// Add / edit property functions
// ----------------------
async function setupAddPropertyPage() {
  if (!getUser()) {
    redirectToLogin();
    return;
  }

  var urlParams = new URLSearchParams(window.location.search);
  var editId = urlParams.get("id");

  if (editId) {
    await prefillEditForm(editId);
  }
}

async function prefillEditForm(editId) {
  try {
    var property = await fetchPropertyById(editId);
    var user = getUser();
    var ownerId = getPropertyOwnerId(property);

    if (!user || ownerId !== user.id) {
      showToast("You are not authorized to edit this property.", "red");
      setTimeout(function () {
        window.location.href = "my-properties.html";
      }, 1200);
      return;
    }

    var heading = document.getElementById("form-heading");
    var subtext = document.getElementById("form-subtext");
    if (heading) heading.textContent = "Edit Property";
    if (subtext) subtext.textContent = "Update your listing details below.";

    document.getElementById("p-title").value = property.title;
    document.getElementById("p-cat").value = property.category;
    document.getElementById("p-price").value = property.price;
    document.getElementById("p-location").value = property.location;
    document.getElementById("p-guests").value = property.guests || "";
    document.getElementById("p-amenities").value = property.amenities || "";
    document.getElementById("p-desc").value = property.desc || "";
    document.getElementById("p-img").value = property.img || "";
    document.getElementById("p-edit-id").value = editId;
  } catch (error) {
    showToast("Unable to load property details. " + error.message, "red");
    setTimeout(function () {
      window.location.href = "my-properties.html";
    }, 1200);
  }
}

async function saveProp() {
  if (!getUser()) {
    redirectToLogin();
    return;
  }

  var title = document.getElementById("p-title").value.trim();
  var category = document.getElementById("p-cat").value;
  var price = document.getElementById("p-price").value;
  var location = document.getElementById("p-location").value.trim();
  var guests = document.getElementById("p-guests").value || "4";
  var amenities = document.getElementById("p-amenities").value.trim();
  var desc = document.getElementById("p-desc").value.trim();
  var img = document.getElementById("p-img").value.trim();
  var editId = document.getElementById("p-edit-id").value;

  if (!title || !category || !price || !location) {
    return showToast("Please fill Title, Category, Price and Location.", "red");
  }

  var propertyData = {
    title: title,
    category: category,
    location: location,
    price: Number(price),
    guests: Number(guests),
    amenities: amenities,
    desc: desc,
    img: img || getDefaultImage(category)
  };

  try {
    if (editId) {
      await updateProperty(editId, propertyData);
      showToast("Property updated!", "green");
    } else {
      await createProperty(propertyData);
      showToast("Property listed!", "green");
    }

    setTimeout(function () {
      window.location.href = "my-properties.html";
    }, 1200);
  } catch (error) {
    showToast(error.message, "red");
  }
}

// ----------------------
// Page initialization
// ----------------------
window.addEventListener("load", async function () {
  await loadFrontendEnv();
  setupHeader();

  var page = window.location.pathname.split("/").pop();

  if (page === "index.html" || page === "" || page === "/") {
    await initHomePage();
  } else if (page === "login.html") {
    initLoginPage();
  } else if (page === "my-properties.html") {
    await renderMyCards();
  } else if (page === "my-bookings.html") {
    await renderMyBookings();
  } else if (page === "add-property.html") {
    await setupAddPropertyPage();
  }
});

async function initHomePage() {
  try {
    activeProperties = await fetchProperties();
  } catch (error) {
    showToast("Unable to load properties. " + error.message, "red");
    activeProperties = [];
  }
  renderCards();
  setupDetailModal();

  var searchInput = document.getElementById("search-loc");
  if (searchInput) {
    searchInput.addEventListener("keydown", function (e) {
      if (e.key === "Enter") doSearch();
    });
  }
}

function initLoginPage() {
  // If mode is present, user explicitly wants the auth page (login/signup tab)
  var params = new URLSearchParams(window.location.search);
  var mode = params.get("mode");

  // Redirect only when already logged in and no explicit mode is requested
  if (getSession() && !mode) {
    redirectToHome();
  }
}
