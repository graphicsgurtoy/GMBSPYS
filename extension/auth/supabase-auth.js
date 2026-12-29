const GMBSPYS_AUTH = {
  async refreshSession() {
    const refresh = async () => {
      const session = await this.getSession();
      if (!session?.refresh_token) throw new Error("Session expired. Please login again.");
      const response = await fetch(`${GMBSPYS_SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {
        method: "POST", headers: {"Content-Type": "application/json", apikey: GMBSPYS_SUPABASE_KEY},
        body: JSON.stringify({refresh_token: session.refresh_token})
      });
      const data = await response.json();
      if (!response.ok || !data.access_token || !data.refresh_token) throw new Error("Session refresh failed. Please login again or retry if offline.");
      const current = await this.getSession();
      if (current?.refresh_token !== session.refresh_token) throw new Error("Session changed. Please retry.");
      return this.saveSession(data);
    };
    if (this._refreshPromise) return this._refreshPromise;
    this._refreshPromise = (async () => {
      const before = await this.getSession();
      const run = async () => {
        const current = await this.getSession();
        if (current?.access_token && current.refresh_token !== before?.refresh_token) return current;
        return refresh();
      };
      return globalThis.navigator?.locks ? navigator.locks.request("gmbspys-auth-refresh", run) : run();
    })();
    try { return await this._refreshPromise; } finally { this._refreshPromise = null; }
  },

  async signUp(email, password) {
    const response = await fetch(`${GMBSPYS_SUPABASE_URL}/auth/v1/signup`, {
      method: "POST", headers: {"Content-Type":"application/json", apikey:GMBSPYS_SUPABASE_KEY},
      body: JSON.stringify({email:email.trim(), password})
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.msg || data.message || "Signup failed");
    if (data.access_token) await this.saveSession(data);
    return data;
  },
  async signIn(email, password) {
    const response = await fetch(
      `${GMBSPYS_SUPABASE_URL}/auth/v1/token?grant_type=password`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "apikey": GMBSPYS_SUPABASE_KEY
        },
        body: JSON.stringify({ email: email.trim(), password })
      }
    );
    const data = await response.json();
    if (!response.ok) {
      throw new Error(
        data.msg || data.message || data.error_description || data.error ||
        "Login failed"
      );
    }
    await this.saveSession(data);
    return data;
  },

  async saveSession(data) {
    const session = {
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      expires_in: data.expires_in,
      expires_at: data.expires_at || (Math.floor(Date.now() / 1000) + (data.expires_in || 3600)),
      user: data.user || null
    };
    await chrome.storage.local.set({ gmbspys_session: session });
    return session;
  },

  async getSession() {
    const result = await chrome.storage.local.get("gmbspys_session");
    return result.gmbspys_session || null;
  },

  async getUser() {
    const session = await this.getSession();
    if (!session?.access_token) return null;
    const response = await fetch(`${GMBSPYS_SUPABASE_URL}/auth/v1/user`, {
      headers: {
        "apikey": GMBSPYS_SUPABASE_KEY,
        "Authorization": `Bearer ${session.access_token}`
      }
    });
    if (response.status === 401 || response.status === 403) return null;
    if (!response.ok) throw new Error(`User verification failed (${response.status}). Please retry.`);
    return await response.json();
  },

  async logout() {
    const session = await this.getSession();
    if (session?.access_token) {
      try {
        await fetch(`${GMBSPYS_SUPABASE_URL}/auth/v1/logout`, {
          method: "POST",
          headers: {
            "apikey": GMBSPYS_SUPABASE_KEY,
            "Authorization": `Bearer ${session.access_token}`
          }
        });
      } catch (_) {}
    }
    await chrome.storage.local.remove("gmbspys_session");
  }
};
