import { apiClient } from "../../../lib/apiClient";

const BASE_PATH = "/api/v1/telegram";

export const telegramApi = {
  createLink: async () => {
    const res = await apiClient.post(`${BASE_PATH}/link`);
    const payload = res?.data ?? res;

    if (typeof payload !== "string" || !payload.startsWith("https://t.me/")) {
      throw new Error("Respuesta inesperada al generar el enlace de Telegram.");
    }

    return payload;
  },
};
