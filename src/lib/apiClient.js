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
    .filter(([, value]) => value !== undefined && value !== null && value !== "")
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
    .join("&");
  return query ? `?${query}` : "";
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

  if (response.status === 204) return null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) return response.json();
  const text = await response.text();
  return text || null;
}

export const apiClient = {
  get: (endpoint) => request(endpoint, { method: "GET" }),
  post: (endpoint, body, isFormData = false) =>
    request(endpoint, { method: "POST", body }, isFormData),
  put: (endpoint, body) => request(endpoint, { method: "PUT", body }),
  patch: (endpoint, body) => request(endpoint, { method: "PATCH", body }),
  delete: (endpoint) => request(endpoint, { method: "DELETE" }),
};
