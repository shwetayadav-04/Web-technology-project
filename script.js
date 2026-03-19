var seedProperties = [
  {
    id        : "s1",
    owner     : "seed",
    title     : "Delhi City Room",
    category  : "Rooms",
    location  : "New Delhi, India",
    price     : 1200,
    guests    : 2,
    amenities : "WiFi, AC, TV",
    desc      : "A cozy, clean room in central Delhi. Perfect for solo travellers or couples exploring the capital.",
    img       : "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?q=80&w=800&auto=format&fit=crop"
  },
  {
    id        : "s2",
    owner     : "seed",
    title     : "Goa Beach House",
    category  : "Beach",
    location  : "Goa, India",
    price     : 3500,
    guests    : 4,
    amenities : "Kitchen, Pool, WiFi",
    desc      : "Wake up to ocean waves in this stunning beachfront property with a private pool and sun deck.",
    img       : "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?q=80&w=800&auto=format&fit=crop"
  },
  {
    id        : "s3",
    owner     : "seed",
    title     : "Shimla Mountain Retreat",
    category  : "Mountain",
    location  : "Shimla, Himachal Pradesh",
    price     : 2800,
    guests    : 5,
    amenities : "Fireplace, Garden, WiFi",
    desc      : "A peaceful hideaway surrounded by cedar forests and sweeping Himalayan views.",
    img       : "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?q=80&w=800&auto=format&fit=crop"
  },
  {
    id        : "s4",
    owner     : "seed",
    title     : "Rajasthan Heritage Villa",
    category  : "Villas",
    location  : "Jaipur, Rajasthan",
    price     : 5500,
    guests    : 8,
    amenities : "Pool, Chef, AC, WiFi",
    desc      : "Live like royalty in this ornate heritage villa with a private chef and rooftop terrace.",
    img       : "https://images.unsplash.com/photo-1601918774516-4d9c6b9b11a8?q=80&w=800&auto=format&fit=crop"
  },
  {
    id        : "s5",
    owner     : "seed",
    title     : "Coorg Coffee Farmhouse",
    category  : "Farmhouse",
    location  : "Coorg, Karnataka",
    price     : 4200,
    guests    : 6,
    amenities : "Coffee Estate, Trekking, WiFi",
    desc      : "Nestled in a working coffee estate. Fresh air, bird songs, and farm-fresh meals included.",
    img       : "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=800&auto=format&fit=crop"
  },
  {
    id        : "s6",
    owner     : "seed",
    title     : "Mumbai Studio Apartment",
    category  : "Rooms",
    location  : "Mumbai, Maharashtra",
    price     : 2100,
    guests    : 2,
    amenities : "WiFi, AC, Gym, Metro Access",
    desc      : "Modern studio in Bandra, walking distance from cafes, beaches, and the metro.",
    img       : "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?q=80&w=800&auto=format&fit=crop"
  }
];




var defaultImages = {
  "Rooms"     : "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?q=80&w=800&auto=format&fit=crop",
  "Villas"    : "https://images.unsplash.com/photo-1601918774516-4d9c6b9b11a8?q=80&w=800&auto=format&fit=crop",
  "Farmhouse" : "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=800&auto=format&fit=crop",
  "Beach"     : "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?q=80&w=800&auto=format&fit=crop",
  "Mountain"  : "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?q=80&w=800&auto=format&fit=crop"
};

function getDefaultImage(category) {
  return defaultImages[category] || defaultImages["Rooms"];
}




function getUserProperties() {
  return JSON.parse(localStorage.getItem("wl_props") || "[]");
}

function saveUserProperties(arr) {
  localStorage.setItem("wl_props", JSON.stringify(arr));
}

function getAllProperties() {
  return seedProperties.concat(getUserProperties());
}

function getUsers() {
  return JSON.parse(localStorage.getItem("wl_users") || "[]");
}

function saveUsers(arr) {
  localStorage.setItem("wl_users", JSON.stringify(arr));
}

function getSession() {
  return JSON.parse(localStorage.getItem("wl_session") || "null");
}

function saveSession(user) {
  localStorage.setItem("wl_session", JSON.stringify(user));
}

function clearSession() {
  localStorage.removeItem("wl_session");
}

function generateId() {
  return "p_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6);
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




function setupHeader() {
  var user     = getSession();
  var loggedIn = (user !== null);

  var btnLogin    = document.getElementById("btn-login");
  var btnSignup   = document.getElementById("btn-signup");
  var userChip    = document.getElementById("user-chip");
  var btnAddProp  = document.getElementById("btn-add-prop");
  var navMyProps  = document.getElementById("nav-my-props");
  if (btnLogin)  btnLogin.classList.toggle("hidden", loggedIn);
  if (btnSignup) btnSignup.classList.toggle("hidden", loggedIn);

  if (userChip)   userChip.classList.toggle("hidden", !loggedIn);
  if (btnAddProp) btnAddProp.classList.toggle("hidden", !loggedIn);
  if (navMyProps) navMyProps.classList.toggle("hidden", !loggedIn);

  if (loggedIn) {
    var avatarEl   = document.getElementById("avatar-letter");
    var nameEl     = document.getElementById("user-name-chip");
    var emailEl    = document.getElementById("dropdown-email");

    if (avatarEl) avatarEl.textContent = user.firstName[0].toUpperCase();
    if (nameEl)   nameEl.textContent   = user.firstName;
    if (emailEl)  emailEl.textContent  = user.email;
  }
}




function toggleDropdown() {
  var dropdown = document.getElementById("user-dropdown");
  if (dropdown) dropdown.classList.toggle("hidden");
}

function hideDropdown() {
  var dropdown = document.getElementById("user-dropdown");
  if (dropdown) dropdown.classList.add("hidden");
}

document.addEventListener("click", function (e) {
  var dropdown = document.getElementById("user-dropdown");
  var chip     = document.getElementById("user-chip");
  if (!dropdown || !chip) return;

  if (!chip.contains(e.target) && !dropdown.contains(e.target)) {
    hideDropdown();
  }
});




function doSignup() {
  var firstName = document.getElementById("sig-fname").value.trim();
  var lastName  = document.getElementById("sig-lname").value.trim();
  var email     = document.getElementById("sig-email").value.trim().toLowerCase();
  var password  = document.getElementById("sig-pass").value;

  if (!firstName || !lastName || !email || !password) {
    return showToast("Please fill in all fields.", "red");
  }
  if (password.length < 6) {
    return showToast("Password must be at least 6 characters.", "red");
  }

  var users = getUsers();
  var exists = users.find(function (u) { return u.email === email; });
  if (exists) {
    return showToast("Email already registered. Please login.", "red");
  }

  var newUser = {
    id        : generateId(),
    firstName : firstName,
    lastName  : lastName,
    email     : email,
    password  : password
  };
  users.push(newUser);
  saveUsers(users);
  saveSession(newUser);

  showToast("Account created! Welcome, " + firstName + "!", "green");

  setTimeout(function () {
    window.location.href = "index.html";
  }, 1200);
}




function doLogin() {
  var email    = document.getElementById("login-email").value.trim().toLowerCase();
  var password = document.getElementById("login-pass").value;

  if (!email || !password) {
    return showToast("Please enter email and password.", "red");
  }

  var user = getUsers().find(function (u) {
    return u.email === email && u.password === password;
  });

  if (!user) {
    return showToast("Wrong email or password.", "red");
  }

  saveSession(user);
  showToast("Welcome back, " + user.firstName + "!", "green");

  setTimeout(function () {
    window.location.href = "index.html";
  }, 1200);
}




function doLogout() {
  clearSession();
  showToast("Logged out successfully.");

  setTimeout(function () {
    window.location.href = "index.html";
  }, 1000);
}




var activeSearch = "";   

function doSearch() {
  var input = document.getElementById("search-loc");
  if (!input) return;

  activeSearch = input.value.trim().toLowerCase();
  renderCards();  
}




var activeFilter = "All";   
function setFilter(clickedChip) {
  document.querySelectorAll(".chip").forEach(function (chip) {
    chip.classList.remove("active");
  });

  clickedChip.classList.add("active");

  activeFilter = clickedChip.dataset.cat;
  renderCards();
}




function renderCards() {
  var grid      = document.getElementById("cards-grid");
  var emptyMsg  = document.getElementById("empty-msg");
  var countText = document.getElementById("count-text");
  if (!grid) return;

  var user = getSession();
  var list = getAllProperties();

  if (activeFilter !== "All") {
    list = list.filter(function (p) {
      return p.category === activeFilter;
    });
  }

  if (activeSearch) {
    list = list.filter(function (p) {
      return (
        p.title.toLowerCase().includes(activeSearch) ||
        p.location.toLowerCase().includes(activeSearch)
      );
    });
  }

  if (countText) {
    countText.textContent = list.length + " stay" + (list.length !== 1 ? "s" : "") + " found";
  }

  if (list.length === 0) {
    grid.innerHTML = "";
    if (emptyMsg) emptyMsg.classList.remove("hidden");
    return;
  }
  if (emptyMsg) emptyMsg.classList.add("hidden");

  grid.innerHTML = list.map(function (prop) {

    var isOwner = user && prop.owner === user.id;
    var ownerButtons = "";
    if (isOwner) {
      ownerButtons =
        '<div class="card-actions">' +
          '<a class="action-btn" href="add-property.html?id=' + prop.id + '">✏️ Edit</a>' +
          '<button class="action-btn delete" onclick="deleteProperty(\'' + prop.id + '\')">🗑 Delete</button>' +
        '</div>';
    }

    var imgSrc         = prop.img || getDefaultImage(prop.category);
    var formattedPrice = Number(prop.price).toLocaleString("en-IN");

    return (
      '<div class="card">' +
        '<span class="card-tag">' + prop.category + '</span>' +
        ownerButtons +
        '<img src="' + imgSrc + '" alt="' + prop.title + '" ' +
             'onerror="this.src=\'' + getDefaultImage(prop.category) + '\'">' +
        '<div class="card-body">' +
          '<h3>' + prop.title + '</h3>' +
          '<p class="meta">📍 ' + prop.location + '</p>' +
          '<p class="meta">👥 Up to ' + (prop.guests || "?") + ' guests &nbsp;|&nbsp; ✨ ' + (prop.amenities || "—") + '</p>' +
          '<p class="price">₹' + formattedPrice + ' / night</p>' +
          '<button class="view-btn" onclick="openDetail(\'' + prop.id + '\')">View Details</button>' +
        '</div>' +
      '</div>'
    );
  }).join("");
}




function openDetail(propId) {
  var prop = getAllProperties().find(function (p) { return p.id === propId; });
  if (!prop) return;

  document.getElementById("modal-img").src               = prop.img || getDefaultImage(prop.category);
  document.getElementById("modal-title").textContent     = prop.title;
  document.getElementById("modal-location").textContent  = "📍 " + prop.location;
  document.getElementById("modal-amenities").textContent = "✨ " + (prop.amenities || "—") + "  |  👥 Up to " + (prop.guests || "?") + " guests";
  document.getElementById("modal-price").textContent     = "₹" + Number(prop.price).toLocaleString("en-IN") + " / night";
  document.getElementById("modal-desc").textContent      = prop.desc || "No description provided.";

  document.getElementById("detail-overlay").classList.add("open");
}

function closeDetail() {
  document.getElementById("detail-overlay").classList.remove("open");
}

function setupDetailModal() {
  var overlay = document.getElementById("detail-overlay");
  if (!overlay) return;

  overlay.addEventListener("click", function (e) {
    if (e.target === overlay) closeDetail();
  });
}




function doBooking() {
  if (!getSession()) {
    closeDetail();
    window.location.href = "login.html";
    return;
  }

  var checkIn  = document.getElementById("book-in").value;
  var checkOut = document.getElementById("book-out").value;

  if (!checkIn || !checkOut) {
    return showToast("Please select check-in and check-out dates.", "red");
  }
  if (checkIn >= checkOut) {
    return showToast("Check-out must be after check-in.", "red");
  }

  closeDetail();
  showToast("🎉 Booking confirmed! Enjoy your stay.", "green");
}




function renderMyCards() {
  var user     = getSession();
  var grid     = document.getElementById("my-cards-grid");
  var emptyMsg = document.getElementById("my-empty-msg");
  if (!grid) return;

  if (!user) {
    window.location.href = "login.html";
    return;
  }

  var myProps = getUserProperties().filter(function (p) {
    return p.owner === user.id;
  });

  if (myProps.length === 0) {
    grid.innerHTML = "";
    if (emptyMsg) emptyMsg.classList.remove("hidden");
    return;
  }
  if (emptyMsg) emptyMsg.classList.add("hidden");

  grid.innerHTML = myProps.map(function (prop) {
    var imgSrc         = prop.img || getDefaultImage(prop.category);
    var formattedPrice = Number(prop.price).toLocaleString("en-IN");

    return (
      '<div class="card">' +
        '<span class="card-tag">' + prop.category + '</span>' +
        '<div class="card-actions">' +
          '<a class="action-btn" href="add-property.html?id=' + prop.id + '">✏️ Edit</a>' +
          '<button class="action-btn delete" onclick="deleteProperty(\'' + prop.id + '\')">🗑 Delete</button>' +
        '</div>' +
        '<img src="' + imgSrc + '" alt="' + prop.title + '" ' +
             'onerror="this.src=\'' + getDefaultImage(prop.category) + '\'">' +
        '<div class="card-body">' +
          '<h3>' + prop.title + '</h3>' +
          '<p class="meta">📍 ' + prop.location + '</p>' +
          '<p class="meta">👥 ' + (prop.guests || "?") + ' guests &nbsp;|&nbsp; ✨ ' + (prop.amenities || "—") + '</p>' +
          '<p class="price">₹' + formattedPrice + ' / night</p>' +
        '</div>' +
      '</div>'
    );
  }).join("");
}




function deleteProperty(propId) {
  var confirmed = confirm("Are you sure you want to delete this property?");
  if (!confirmed) return;

  var remaining = getUserProperties().filter(function (p) {
    return p.id !== propId;
  });
  saveUserProperties(remaining);

  showToast("Property deleted.");

  if (document.getElementById("my-cards-grid")) {
    renderMyCards();  
  } else {
    renderCards();    
  }
}




function setupAddPropertyPage() {
  var user = getSession();

  if (!user) {
    window.location.href = "login.html";
    return;
  }

  var urlParams = new URLSearchParams(window.location.search);
  var editId    = urlParams.get("id");

  if (editId) {
    prefillEditForm(editId);
  }
}




function prefillEditForm(editId) {
  var prop = getUserProperties().find(function (p) { return p.id === editId; });
  if (!prop) return;

  var heading = document.getElementById("form-heading");
  var subtext = document.getElementById("form-subtext");
  if (heading) heading.textContent = "Edit Property";
  if (subtext) subtext.textContent = "Update your listing details below.";

  document.getElementById("p-title").value     = prop.title;
  document.getElementById("p-cat").value       = prop.category;
  document.getElementById("p-price").value     = prop.price;
  document.getElementById("p-location").value  = prop.location;
  document.getElementById("p-guests").value    = prop.guests || "";
  document.getElementById("p-amenities").value = prop.amenities || "";
  document.getElementById("p-desc").value      = prop.desc || "";
  document.getElementById("p-img").value       = prop.img || "";

  document.getElementById("p-edit-id").value   = editId;
}




function saveProp() {
  var user = getSession();
  if (!user) {
    window.location.href = "login.html";
    return;
  }

  /* Read form values */
  var title     = document.getElementById("p-title").value.trim();
  var category  = document.getElementById("p-cat").value;
  var price     = document.getElementById("p-price").value;
  var location  = document.getElementById("p-location").value.trim();
  var guests    = document.getElementById("p-guests").value || "4";
  var amenities = document.getElementById("p-amenities").value.trim();
  var desc      = document.getElementById("p-desc").value.trim();
  var img       = document.getElementById("p-img").value.trim();
  var editId    = document.getElementById("p-edit-id").value;  /* empty = new */

  if (!title || !category || !price || !location) {
    return showToast("Please fill Title, Category, Price and Location.", "red");
  }

  var allProps = getUserProperties();

  if (editId) {
    var index = allProps.findIndex(function (p) { return p.id === editId; });
    if (index === -1) {
      return showToast("Property not found.", "red");
    }

    allProps[index].title     = title;
    allProps[index].category  = category;
    allProps[index].price     = Number(price);
    allProps[index].location  = location;
    allProps[index].guests    = Number(guests);
    allProps[index].amenities = amenities;
    allProps[index].desc      = desc;
    allProps[index].img       = img;

    saveUserProperties(allProps);
    showToast("Property updated!", "green");

  } else {
    var newProperty = {
      id        : generateId(),
      owner     : user.id,         
      title     : title,
      category  : category,
      price     : Number(price),
      location  : location,
      guests    : Number(guests),
      amenities : amenities,
      desc      : desc,
      img       : img
    };

    allProps.push(newProperty);
    saveUserProperties(allProps);
    showToast("Property listed!", "green");
  }

  setTimeout(function () {
    window.location.href = "my-properties.html";
  }, 1200);
}




window.addEventListener("load", function () {

  
  setupHeader();

  var page = window.location.pathname.split("/").pop();

  if (page === "index.html" || page === "" || page === "/") {
    renderCards();
    setupDetailModal();

    var searchInput = document.getElementById("search-loc");
    if (searchInput) {
      searchInput.addEventListener("keydown", function (e) {
        if (e.key === "Enter") doSearch();
      });
    }

  } else if (page === "login.html") {
    
    if (getSession()) {
      window.location.href = "index.html";
    }

  } else if (page === "my-properties.html") {
    renderMyCards();

  } else if (page === "add-property.html") {
    setupAddPropertyPage();
  }

});