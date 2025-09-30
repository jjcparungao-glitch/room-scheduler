// static/modules/users.js
import { Post } from "../static/js/api.js";

let editingId = null;

export async function loadUsers() {
  try {
    const data = await Post("/admin/users/list");
    console.log("Users loaded:", data);

    const tbody = document.querySelector("#users-table tbody");
    tbody.innerHTML = "";

    data.forEach(u => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${u.id}</td>
        <td>${u.username}</td>
        <td>${u.role}</td>
        <td>${u.full_name || ""}</td>
        <td>
          <button onclick="startEdit(${u.id}, '${u.username}', '${u.role}', '${u.full_name || ""}')">Edit</button>
          <button onclick="deleteUser(${u.id})">Delete</button>
        </td>`;
      tbody.appendChild(tr);
    });
  } catch (err) {
    console.error("Error loading users:", err);
    document.getElementById("users-error").textContent =
      err.response?.data?.error || "Failed to load users";
  }
}

export async function createUser() {
  try {
    await Post("/admin/users/create", {
      username: document.getElementById("u_name").value,
      password: document.getElementById("u_pass").value,
      role: document.getElementById("u_role").value,
      full_name: document.getElementById("u_full").value
    });
    await loadUsers();
  } catch (err) {
    document.getElementById("users-error").textContent =
      err.response?.data?.error || "Failed to create user";
  }
}

export async function deleteUser(id) {
  try {
    await Post("/admin/users/delete", { id });
    await loadUsers();
  } catch (err) {
    document.getElementById("users-error").textContent =
      err.response?.data?.error || "Failed to delete user";
  }
}

// --- Edit functions ---
export function startEdit(id, username, role, full_name) {
  editingId = id;
  document.getElementById("edit-box").style.display = "block";
  document.getElementById("e_name").value = username;
  document.getElementById("e_role").value = role;
  document.getElementById("e_full").value = full_name;
  document.getElementById("e_pass").value = ""; // clear password field
}

export async function saveEdit() {
  try {
    await Post("/admin/users/update", {
      id: editingId,
      username: document.getElementById("e_name").value,
      password: document.getElementById("e_pass").value,
      role: document.getElementById("e_role").value,
      full_name: document.getElementById("e_full").value
    });
    cancelEdit();
    await loadUsers();
  } catch (err) {
    document.getElementById("users-error").textContent =
      err.response?.data?.error || "Failed to update user";
  }
}

export function cancelEdit() {
  editingId = null;
  document.getElementById("edit-box").style.display = "none";
}

// expose globally
window.usersInit = loadUsers;
window.createUser = createUser;
window.deleteUser = deleteUser;
window.startEdit = startEdit;
window.saveEdit = saveEdit;
window.cancelEdit = cancelEdit;
