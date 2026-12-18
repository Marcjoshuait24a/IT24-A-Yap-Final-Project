/* =====================================================
   script.js - shared JavaScript for ALL pages
   Each feature first checks that its element exists, so the same
   file safely runs on every page.
   ===================================================== */

/* ---------- 1. MOBILE MENU ---------- */
const menuBtn = document.getElementById("menuBtn");
const navLinks = document.getElementById("navLinks");
if (menuBtn && navLinks) {
  menuBtn.addEventListener("click", () => navLinks.classList.toggle("open")); // show/hide menu on phones
}

/* ---------- 2. TYPING EFFECT ---------- */
// Reads words from data-words="A|B|C" and types them one by one
function startTyping() {
  const el = document.getElementById("typing");
  if (!el) return;
  const words = el.dataset.words.split("|");
  let w = 0, c = 0, deleting = false;
  el.classList.add("cursor");
  function tick() {
    const word = words[w];
    el.textContent = word.slice(0, c);
    if (!deleting && c < word.length) c++;             // typing
    else if (!deleting) { deleting = true; setTimeout(tick, 1200); return; } // pause at end
    else if (c > 0) c--;                                // deleting
    else { deleting = false; w = (w + 1) % words.length; } // next word
    setTimeout(tick, deleting ? 40 : 80);
  }
  tick();
}
startTyping();

/* ---------- 3. SCROLL ANIMATIONS ---------- */
// IntersectionObserver tells us when an element enters the screen
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");                                        // fade in
      entry.target.querySelectorAll(".bar").forEach(b => b.classList.add("show")); // fill skill bars
    }
  });
}, { threshold: 0.15 });
document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

/* ---------- 4. PORTFOLIO (portfolio.html) ---------- */
/* TO ADD A PROJECT: copy one block, paste it, and edit it.
   link  = page that opens in a NEW TAB
   image = optional screenshot inside images/ (leave "" for none) */
const projects = [
  {
    title: "Activity 1: Introduction",
    category: "Web Development",
    description: "A simple HTML page introducing myself using basic tags and inline styles.",
    link: "activities/activity-1/index.html",
    image: ""
  },
  {
    title: "Activity 2: Ordered & Unordered Lists",
    category: "Web Development",
    description: "An HTML page demonstrating ordered and unordered lists.",
    link: "activities/activity-2/index.html",
    image: ""
  }
  // ,{ title: "Activity 3", category: "Web Development", description: "...", link: "activities/activity-3/index.html", image: "" }
];

const grid = document.getElementById("projectGrid");
const filters = document.getElementById("filters");

// Builds the cards (optionally only one category)
function renderProjects(category = "All") {
  grid.innerHTML = "";
  projects
    .filter(p => category === "All" || p.category === category)
    .forEach(p => {
      const card = document.createElement("div");
      card.className = "card project";
      card.innerHTML = `
        ${p.image ? `<img src="${p.image}" alt="${p.title}">` : `<div class="thumb">${p.title}</div>`}
        <span class="tag">${p.category}</span>
        <h3>${p.title}</h3>
        <p>${p.description}</p>
        <!-- target="_blank" = opens in a NEW TAB (required by the exam) -->
        <a class="btn" href="${p.link}" target="_blank" rel="noopener">VIEW PROJECT</a>`;
      grid.appendChild(card);
    });
}

if (grid && filters) {
  const categories = ["All", ...new Set(projects.map(p => p.category))];
  categories.forEach((cat, i) => {
    const btn = document.createElement("button");
    btn.textContent = cat;
    if (i === 0) btn.classList.add("active");
    btn.addEventListener("click", () => {
      filters.querySelectorAll("button").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      renderProjects(cat);
    });
    filters.appendChild(btn);
  });
  renderProjects();
}

/* ---------- 5. LEAFLET MAP (leaflet.html and contact.html) ---------- */
/* NOTE: most coordinates below are exact. Use ?edit mode to drag a pin if one looks off.
   To fix a pin: click the real place on the map -> a popup shows lat/lng ->
   paste the numbers below. "home: true" makes that pin bigger. */
const locations = [
  { name: "Mr. Wok Eatery (My Home / Workplace)", icon: "🍜", lat: 8.36790, lng: 124.86103, info: "My home and workplace, Tankulan.", home: true },
  { name: "NBSC - Northern Bukidnon State College", icon: "🎓", lat: 8.36024, lng: 124.86842, info: "My college." },
  { name: "Jollibee",                icon: "🍔", lat: 8.36744, lng: 124.86530, info: "Fast food stop." },
  { name: "Immaculate Conception Church", icon: "⛪", lat: 8.36855, lng: 124.86580, info: "Parish church." },
  { name: "Manolo Fortich Municipal Police Station", icon: "🚓", lat: 8.36951, lng: 124.86807, info: "Police station." },
  { name: "Manolo Fortich Fire Department",      icon: "🚒", lat: 8.36932, lng: 124.86796, info: "Bureau of Fire Protection." },
  { name: "Manolo Fortich Municipal Hall", icon: "🏛️", lat: 8.37165, lng: 124.85652, info: "Local government office." },
  { name: "Manolo Fortich Public Market", icon: "🛒", lat: 8.36572, lng: 124.86501, info: "Fresh goods market." },
  { name: "Phillips Memorial Hospital", icon: "🏥", lat: 8.32573, lng: 124.81743, info: "Hospital." },
  { name: "Manolo Fortich National High School", icon: "🏫", lat: 8.36921, lng: 124.86279, info: "My junior and senior high school." },
  { name: "Manolo Fortich Central Elementary School", icon: "📚", lat: 8.36966, lng: 124.86434, info: "My elementary school." },
  { name: "Fuel Master (Gas Station)", icon: "⛽", lat: 8.36596, lng: 124.86575, info: "Fuel stop." }
];

// EDIT MODE: open leaflet.html?edit in your browser to drag the pins to the right places
const EDIT_MODE = window.location.search.includes("edit");

// Function 1: creates the map and loads the OpenStreetMap background
function createMap(elementId, centerLat, centerLng, zoom) {
  const map = L.map(elementId).setView([centerLat, centerLng], zoom);
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "&copy; OpenStreetMap contributors"
  }).addTo(map);
  return map;
}

// Function 2: puts ONE emoji marker with a popup on the map
function addMarker(map, loc) {
  const icon = L.divIcon({
    className: "",
    html: `<div class="pin ${loc.home ? "home" : ""}">${loc.icon}</div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15]
  });
  const marker = L.marker([loc.lat, loc.lng], { icon, draggable: EDIT_MODE })
    .addTo(map)
    .bindPopup(`<strong>${loc.name}</strong><br>${loc.info}`);

  // In edit mode: when you drop the pin, remember its new coordinates
  marker.on("dragend", (e) => {
    const p = e.target.getLatLng();
    loc.lat = Number(p.lat.toFixed(5));
    loc.lng = Number(p.lng.toFixed(5));
  });
  return marker;
}

// Edit mode button: copies the updated "locations" list so you can paste it into script.js
function enableCopyButton(mapEl) {
  if (!EDIT_MODE) return;
  const btn = document.createElement("button");
  btn.className = "btn";
  btn.textContent = "COPY NEW COORDINATES";
  btn.addEventListener("click", () => {
    const code = "const locations = " + JSON.stringify(locations, null, 2) + ";";
    navigator.clipboard.writeText(code).then(
      () => alert("Copied! Replace the whole locations list in script.js with it."),
      () => prompt("Copy this code:", code)
    );
  });
  mapEl.parentNode.insertBefore(btn, mapEl);
}

// Function 3: adds a clickable button in the side list that zooms to the marker
function addLocationButton(map, marker, loc, listEl) {
  const btn = document.createElement("button");
  btn.textContent = `${loc.icon}  ${loc.name}`;
  btn.addEventListener("click", () => {
    map.flyTo([loc.lat, loc.lng], 17);
    marker.openPopup();
  });
  listEl.appendChild(btn);
}

// Function 4: click the map to read coordinates (use them to fix your pins)
function enableCoordinatePicker(map) {
  map.on("click", (e) => {
    L.popup()
      .setLatLng(e.latlng)
      .setContent(`lat: ${e.latlng.lat.toFixed(5)}<br>lng: ${e.latlng.lng.toFixed(5)}`)
      .openOn(map);
  });
}

// Function 5: "Find my location" button (asks the browser for GPS permission)
function enableFindMe(map, buttonId) {
  const btn = document.getElementById(buttonId);
  if (!btn) return;
  btn.addEventListener("click", () => map.locate({ setView: true, maxZoom: 17 }));
  map.on("locationfound", (e) => {
    L.circleMarker(e.latlng, { radius: 8, color: "#3fd08a" }).addTo(map).bindPopup("You are here!").openPopup();
  });
  map.on("locationerror", () => alert("Could not get your location."));
}

// MAIN function: runs everything (does nothing on pages without a map)
function initMap() {
  const mapEl = document.getElementById("map");
  if (!mapEl || typeof L === "undefined") return;

  const map = createMap("map", locations[0].lat, locations[0].lng, 16);
  const listEl = document.getElementById("locationList");
  const bounds = [];

  locations.forEach((loc) => {
    const marker = addMarker(map, loc);
    addLocationButton(map, marker, loc, listEl);
    bounds.push([loc.lat, loc.lng]);
  });

  map.fitBounds(bounds, { padding: [30, 30] }); // zoom so every marker is visible
  enableCoordinatePicker(map);
  enableFindMe(map, "findMeBtn");
  enableCopyButton(mapEl); // only appears in edit mode
}
initMap();

/* ---------- 6. CONTACT FORM (contact.html) ---------- */
const form = document.getElementById("contactForm");
if (form) {
  form.addEventListener("submit", (e) => {
    e.preventDefault(); // stop the page from reloading
    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const message = document.getElementById("message").value.trim();
    const status = document.getElementById("formStatus");

    // Simple checks: no empty fields, email must contain @
    if (!name || !email || !message) { status.textContent = "> Please fill in NAME, EMAIL and MESSAGE."; return; }
    if (!email.includes("@")) { status.textContent = "> Please enter a valid EMAIL."; return; }

    // Opens the visitor's email app with the message already written
    const myEmail = "yapmarchjoshua@gmail.com";
    const subject = encodeURIComponent(`Message from ${name}`);
    const body = encodeURIComponent(`${message}\n\nFrom: ${name} (${email})`);
    window.location.href = `mailto:${myEmail}?subject=${subject}&body=${body}`;
    status.textContent = "> Opening your email app...";
    form.reset();
  });
}
