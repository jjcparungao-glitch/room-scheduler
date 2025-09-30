
import { Post } from "./api.js";

// --- Auth ---
export async function login() {
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;
  const errorEl = document.getElementById("error-message");
  const loginBtn = document.getElementById("login-btn");
  const btnText = loginBtn.querySelector(".btn-text");
  const btnLoading = loginBtn.querySelector(".btn-loading");

  // Show loading state
  if (btnText && btnLoading) {
    btnText.style.display = "none";
    btnLoading.style.display = "inline";
  }
  loginBtn.disabled = true;

  try {
    const data = await Post("/auth/login", { username, password });

    localStorage.setItem("token", data.access_token);
    localStorage.setItem("refresh", data.refresh_token);
    localStorage.setItem("role", data.role);
    localStorage.setItem("username", data.username || username);

    if (data.role === "admin") location = "admin.html";
    else location = "teacher.html";
  } catch (err) {
    const message = err.response?.data?.error || "Login failed";
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.classList.add("show");
    } else {
      alert(message);
    }
  } finally {
    // Reset loading state
    if (btnText && btnLoading) {
      btnText.style.display = "inline";
      btnLoading.style.display = "none";
    }
    loginBtn.disabled = false;
  }
}

export function logout() {
  localStorage.clear();
  location = "login.html";
}

// --- Module Loader ---
let currentModule = null;

export async function loadModule(name) {
  if (currentModule === name) return;

  const contentEl = document.getElementById("module-content");
  if (!contentEl) return;

  try {

    const token = localStorage.getItem("token");
    const htmlResponse = await axios.get(`/modules/${name}.html`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    contentEl.innerHTML = htmlResponse.data;
    currentModule = name;

    // load related JS with token too
    const scriptSrc = `/modules/${name}.js`;
    document.querySelectorAll(`script[src="${scriptSrc}"]`).forEach(s => s.remove());

    const script = document.createElement("script");
    script.type = "module";
    script.src = scriptSrc;

    // ⬇️ pass JWT for JS too
    script.setAttribute("data-token", token);

    script.onload = () => {
      console.log(`Loaded module script: ${name}.js`);
      if (typeof window[`${name}Init`] === "function") {
        window[`${name}Init`]();
      }
    };
    document.body.appendChild(script);
  } catch (error) {
    console.error(`loadModule failed for ${name}:`, error);
    contentEl.innerHTML = `<h3>Error Loading "${name}"</h3>`;
    currentModule = null;
  }
}




// --- Auth Guard ---

export async function requireAuth(expectedRole = null) {
  const token = localStorage.getItem("token");
  if (!token) {
    window.location = "login.html";
    return false; // ⬅️ explicitly return
  }

  try {
    const data = await Post("/auth/me", {});

    if (expectedRole && data.role !== expectedRole) {
      if (data.role === "admin") window.location = "admin.html";
      else if (data.role === "teacher") window.location = "teacher.html";
      else window.location = "login.html";
      return false; // ⬅️ fail early
    }

    return true; // ⬅️ success
  } catch (err) {
    console.error("Auth failed:", err);
    logout();
    return false; // ⬅️ fail
  }
}

// Expose functions globally for inline HTML usage
window.login = login;
window.logout = logout;
window.loadModule = loadModule;
window.requireAuth = requireAuth;
