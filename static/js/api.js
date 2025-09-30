
const API = "/api"; 

// Axios instance
const api = axios.create({
  baseURL: API,
  headers: { "Content-Type": "application/json" }
});

// Attach token automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Wrappers
export async function Get(path) {
  const res = await api.get(path);
  return res.data;
}

export async function Post(path, payload = {}) {
  const res = await api.post(path, payload);
  return res.data;
}

export async function Put(path, payload = {}) {
  const res = await api.put(path, payload);
  return res.data;
}

export async function Delete(path, payload = {}) {
  const res = await api.delete(path, { data: payload });
  return res.data;
}
