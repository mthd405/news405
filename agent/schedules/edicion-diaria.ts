import { defineSchedule } from "eve/schedules";

import telegram from "../channels/telegram";

// Todas las mañanas a las 7:00 de Buenos Aires el editor arma la edición en el grupo de Telegram.
// Usa una conversación nueva por día para no arrastrar el contexto de días anteriores.
// Si no está configurado el chat (TELEGRAM_EDICION_CHAT), no hace nada.
export default defineSchedule({
  cron: "0 7 * * *",
  timezone: "America/Argentina/Buenos_Aires",
  async run({ to, waitUntil, appAuth }) {
    const chatId = process.env.TELEGRAM_EDICION_CHAT;
    if (!chatId) {
      console.warn("[news_405] Falta TELEGRAM_EDICION_CHAT: no se arma la edición.");
      return;
    }
    const { hoyBA } = await import("../lib/store");
    waitUntil(
      to(telegram, { chatId, conversationId: `edicion-${hoyBA()}` }).send(
        "Buen día. Armá la edición de hoy de news_405 siguiendo tu proceso, y cuando tengas el borrador mandá el resumen con el link de vista previa y pedí el OK para publicar.",
        { auth: appAuth },
      ),
    );
  },
});
