const installBtn = document.getElementById("installBtn");
const locateBtn = document.getElementById("locateBtn");
const statusText = document.getElementById("status");
const emailInput = document.getElementById("emailInput");
const passwordInput = document.getElementById("passwordInput");
const signupBtn = document.getElementById("signupBtn");
const loginBtn = document.getElementById("loginBtn");
const logoutBtn = document.getElementById("logoutBtn");
const authStatusText = document.getElementById("authStatus");
const userNameText = document.querySelector(".user-card strong");

let deferredInstallPrompt = null;
let map = null;
let userMarker = null;
let currentUser = null;

const defaultView = [48.8566, 2.3522];
const USERS_KEY = "geo_test_users";
const SESSION_KEY = "geo_test_current_user";

function setStatus(message) {
  statusText.textContent = `Etat: ${message}`;
}

function initMap() {
  map = L.map("map").setView(defaultView, 6);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "&copy; OpenStreetMap contributors",
  }).addTo(map);
}

function readUsers() {
  const raw = localStorage.getItem(USERS_KEY);
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

function writeUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function setAuthStatus(message) {
  authStatusText.textContent = `Session: ${message}`;
}

function updateAuthUi() {
  const connected = Boolean(currentUser);
  logoutBtn.hidden = !connected;
  locateBtn.disabled = !connected;
  if (connected) {
    userNameText.textContent = currentUser;
    setAuthStatus(`connecte (${currentUser})`);
  } else {
    userNameText.textContent = "Utilisateur demo";
    setAuthStatus("non connecte.");
  }
}

function drawUser(lat, lon) {
  if (userMarker) {
    userMarker.setLatLng([lat, lon]);
  } else {
    userMarker = L.marker([lat, lon]).addTo(map);
  }

  userMarker.bindPopup("Position utilisateur (consentement ok)").openPopup();
  map.setView([lat, lon], 14);
}

locateBtn.addEventListener("click", () => {
  if (!currentUser) {
    setStatus("connexion requise avant geoloc.");
    return;
  }

  if (!("geolocation" in navigator)) {
    setStatus("geoloc non supportee sur cet appareil.");
    return;
  }

  setStatus("demande permission geoloc...");
  navigator.geolocation.getCurrentPosition(
    (position) => {
      const { latitude, longitude } = position.coords;
      drawUser(latitude, longitude);
      setStatus(`position recue: ${latitude.toFixed(5)}, ${longitude.toFixed(5)}`);
    },
    (error) => {
      setStatus(`permission/refus/erreur: ${error.message}`);
    },
    {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 0,
    }
  );
});

signupBtn.addEventListener("click", () => {
  const email = emailInput.value.trim().toLowerCase();
  const password = passwordInput.value;
  if (!email || !password) {
    setAuthStatus("email + mot de passe requis.");
    return;
  }

  const users = readUsers();
  if (users[email]) {
    setAuthStatus("compte existe deja.");
    return;
  }

  users[email] = password;
  writeUsers(users);
  setAuthStatus("compte cree, connecte-toi.");
});

loginBtn.addEventListener("click", () => {
  const email = emailInput.value.trim().toLowerCase();
  const password = passwordInput.value;
  const users = readUsers();
  if (!users[email] || users[email] !== password) {
    setAuthStatus("identifiants invalides.");
    return;
  }

  currentUser = email;
  localStorage.setItem(SESSION_KEY, email);
  updateAuthUi();
  setStatus("connecte, geoloc disponible.");
});

logoutBtn.addEventListener("click", () => {
  currentUser = null;
  localStorage.removeItem(SESSION_KEY);
  updateAuthUi();
  setStatus("deconnecte.");
});

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
  installBtn.hidden = false;
});

installBtn.addEventListener("click", async () => {
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null;
  installBtn.hidden = true;
});

window.addEventListener("appinstalled", () => {
  installBtn.hidden = true;
  setStatus("app installee.");
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", async () => {
    try {
      await navigator.serviceWorker.register("./sw.js");
    } catch {
      setStatus("service worker non enregistre.");
    }
  });
}

initMap();
currentUser = localStorage.getItem(SESSION_KEY);
updateAuthUi();
