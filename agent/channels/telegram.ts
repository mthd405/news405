// El grupo de Telegram del estudio con el bot del diario.
// - Cualquier mensaje con un link despierta al agente: lo guarda en la bandeja y contesta corto.
// - Una mención (@bot), un comando (/edicion, /lecciones) o una respuesta a un mensaje del bot
//   también lo despiertan.
// - El resto de la charla del grupo se ignora.
// Solo atiende los chats listados en TELEGRAM_CHATS (ids separados por coma).
// En BotFather hay que apagar el "group privacy" (/setprivacy → Disable) para que vea los links.

import { defaultTelegramAuth, telegramChannel } from "eve/channels/telegram";

const permitidos = () =>
  new Set(
    (process.env.TELEGRAM_CHATS ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
  );

const URL_RE = /https?:\/\/\S+/i;

export default telegramChannel({
  botUsername: process.env.TELEGRAM_BOT_USERNAME ?? "news_405_bot",
  onMessage(_ctx, message) {
    const chat = String(message.chat.id);
    const lista = permitidos();
    // Sin lista configurada, solo se aceptan chats privados (para probar el bot).
    if (lista.size > 0 ? !lista.has(chat) : message.chat.type !== "private") return null;

    const texto = `${message.text ?? ""} ${message.caption ?? ""}`;
    const bot = (process.env.TELEGRAM_BOT_USERNAME ?? "news_405_bot").toLowerCase();
    const mencion = texto.toLowerCase().includes(`@${bot}`);
    const comando = texto.trim().startsWith("/");
    const respuestaAlBot = Boolean(
      message.replyToMessage?.from?.isBot &&
        message.replyToMessage?.from?.username?.toLowerCase() === bot,
    );
    const link = URL_RE.test(texto);

    if (message.chat.type === "private" || mencion || comando || respuestaAlBot || link) {
      const auth = defaultTelegramAuth(message);
      return auth ? { auth } : null;
    }
    return null;
  },
});
