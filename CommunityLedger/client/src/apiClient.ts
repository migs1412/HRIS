const API_BASE = "https://localhost:44333"; // change if your API port differs

export function getAccessToken() {
    return sessionStorage.getItem("accessToken");
}
export function setAccessToken(token: string) {
    sessionStorage.setItem("accessToken", token);
}

export function getRefreshToken() {
    return localStorage.getItem("refreshToken");
}
export function setRefreshToken(token: string) {
    localStorage.setItem("refreshToken", token);
}

export function clearTokens() {
    sessionStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
}

// Your backend refresh endpoint expects a raw JSON string body: "token"
async function refreshAccessToken() {
    const refreshToken = getRefreshToken();
    if (!refreshToken) throw new Error("No refresh token");

    const res = await fetch(`${API_BASE}/Auth/refresh-token`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(refreshToken),
    });

    if (!res.ok) throw new Error("Refresh failed");

    const data = await res.json();
    setAccessToken(data.token);
    setRefreshToken(data.refreshToken);
    return data.token as string;
}

export async function apiFetch(path: string, options: RequestInit = {}) {
    const url = `${API_BASE}${path}`;
    const token = getAccessToken();

    const headers: HeadersInit = {
        ...(options.headers || {}),
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };

    let res = await fetch(url, { ...options, headers });

    if (res.status === 401) {
        const newToken = await refreshAccessToken();

        const retryHeaders: HeadersInit = {
            ...(options.headers || {}),
            "Content-Type": "application/json",
            Authorization: `Bearer ${newToken}`,
        };

        res = await fetch(url, { ...options, headers: retryHeaders });
    }

    return res;
}

export async function login(username: string, password: string) {
    const res = await fetch(`${API_BASE}/api/Auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
    });

    if (!res.ok) throw new Error(await res.text());

    const data = await res.json();
    localStorage.setItem("token", data.token);
    setAccessToken(data.token);
    setRefreshToken(data.refreshToken);
    return data;
}

export async function logout() {
    const refreshToken = getRefreshToken();
    const accessToken = getAccessToken();

    clearTokens();

    // optional: revoke refresh token
    if (refreshToken && accessToken) {
        try {
            await fetch(`${API_BASE}/Auth/revoke-token`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${accessToken}`,
                },
                body: JSON.stringify(refreshToken),
            });
        } catch {
            // ignore
        }
    }
}
export async function getNavigation() {
    const token = localStorage.getItem("token");

    const res = await fetch("/api/navigation", {
        headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
    });

    if (!res.ok) throw new Error(`Failed nav: ${res.status}`);
    return await res.json();
}