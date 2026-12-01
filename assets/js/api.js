const API = {
  base: window.APP_CONFIG.API_BASE,

  token() {
    return localStorage.getItem("token") || "";
  },
  setToken(t) {
    if (t) localStorage.setItem("token", t);
    else localStorage.removeItem("token");
  },

  async request(method, path, body) {
    const headers = { "Content-Type": "application/json" };
    const t = this.token();
    if (t) headers["Authorization"] = "Bearer " + t;

    const res = await fetch(this.base + path, {
      method,
      headers,
      credentials: "include",
      body: body ? JSON.stringify(body) : undefined,
    });

    let data = {};
    try { data = await res.json(); } catch (_) {}

    if (res.status === 401) {
      this.setToken(null);
      if (!location.pathname.endsWith("login.html")) location.href = "login.html";
      throw new Error("Unauthorized");
    }
    
    if (!res.ok || data.error) {
        throw new Error(data.error || data.message || ('HTTP ' + res.status));
    }
    return data;
  },

  get:    (p)    => API.request("GET", p),
  post:   (p, b) => API.request("POST", p, b),
  put:    (p, b) => API.request("PUT", p, b),
  delete: (p)    => API.request("DELETE", p),
};