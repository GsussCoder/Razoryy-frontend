const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:8080";

export const ENV = Object.freeze({
  API_URL: apiUrl.replace(/\/$/, ""),
});
