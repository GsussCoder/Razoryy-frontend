/**
 * Cliente HTTP centralizado. La cookie HttpOnly administra la sesión JWT.
 * No se almacena el token en el navegador.
 */
import { ENV } from "../config/env";

const base = ENV.API_URL;

/** Error HTTP con el código de estado, para poder distinguir p. ej. 404 (sin caja abierta) de un fallo real. */
export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

/** Arma un query string ignorando valores vacíos: buildQuery({ a: 1, b: "" }) -> "?a=1" */
export function buildQuery(params = {}) {
  const query = Object.entries(params)
    .filter(
      ([, value]) => value !== undefined && value !== null && value !== "",
    )
    .map(
      ([key, value]) =>
        `${encodeURIComponent(key)}=${encodeURIComponent(value)}`,
    )
    .join("&");
  return query ? `?${query}` : "";
}

// --- Refresh token state ---
let isRefreshing = false;
let failedQueue = [];

function processQueue(error, success) {
  failedQueue.forEach(({ resolve, reject }) => {
    if (success) resolve();
    else reject(error);
  });
  failedQueue = [];
}

async function refreshSession() {
  const response = await fetch(`${base}/api/auth/refresh`, {
    method: "POST",
    credentials: "include",
  });

  if (!response.ok) {
    throw new ApiError("Refresh falló", response.status);
  }

  return true;
}

async function parseResponse(response) {
  if (response.status === 204) return null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) return response.json();
  const text = await response.text();
  return text || null;
}

async function request(endpoint, options = {}, isFormData = false) {
  const headers = { ...options.headers };
  if (!isFormData) headers["Content-Type"] = "application/json";

  const config = { ...options, headers, credentials: "include" };
  if (
    config.body &&
    typeof config.body === "object" &&
    !(config.body instanceof FormData)
  ) {
    config.body = JSON.stringify(config.body);
  }

  const response = await fetch(`${base}${endpoint}`, config);

  // Si es 401 y no es el propio refresh → intentar refrescar
  const isAuthEndpoint =
    endpoint.startsWith("/api/auth/") && endpoint !== "/api/auth/me";

  if (response.status === 401 && !isAuthEndpoint) {
    if (isRefreshing) {
      await new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      });

      const retryResponse = await fetch(`${base}${endpoint}`, config);

      if (!retryResponse.ok) {
        throw new ApiError(
          `Error ${retryResponse.status}`,
          retryResponse.status,
        );
      }

      return parseResponse(retryResponse);
    }

    isRefreshing = true;

    try {
      await refreshSession();
      processQueue(null, true);
    } catch (refreshError) {
      processQueue(refreshError, false);

      sessionStorage.removeItem("authUser");

      isRefreshing = false;
      
      if (window.location.pathname !== "/login") {
        window.location.replace("/login");
      }

      throw refreshError;
    }

    isRefreshing = false;

    // Importante: el reintento está fuera del try/catch.
    const retryResponse = await fetch(`${base}${endpoint}`, config);

    if (!retryResponse.ok) {
      const contentType = retryResponse.headers.get("content-type") || "";

      const payload = contentType.includes("application/json")
        ? await retryResponse.json().catch(() => ({}))
        : await retryResponse.text().catch(() => "");

      const message =
        (typeof payload === "string" && payload) ||
        payload?.message ||
        payload?.error ||
        `Error ${retryResponse.status}`;

      throw new ApiError(message, retryResponse.status);
    }

    return parseResponse(retryResponse);
  }

  if (!response.ok) {
    const contentType = response.headers.get("content-type") || "";
    const payload = contentType.includes("application/json")
      ? await response.json().catch(() => ({}))
      : await response.text().catch(() => "");
    const message =
      (typeof payload === "string" && payload) ||
      payload?.message ||
      payload?.error ||
      `Error ${response.status}: ${response.statusText}`;
    throw new ApiError(message, response.status);
  }

  return parseResponse(response);
}

export const apiClient = {
  get: (endpoint) => request(endpoint, { method: "GET" }),
  post: (endpoint, body, isFormData = false) =>
    request(endpoint, { method: "POST", body }, isFormData),
  put: (endpoint, body) => request(endpoint, { method: "PUT", body }),
  patch: (endpoint, body) => request(endpoint, { method: "PATCH", body }),
  delete: (endpoint) => request(endpoint, { method: "DELETE" }),
};
