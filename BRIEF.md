# BRIEF para Claude Code: news_405 con eve

Leé este archivo entero antes de tocar nada. Después leé `AGENTS.md` (reglas de eve) y `README.md`.

## Contexto

news_405 es el diario interno del estudio mthd_405 (Cifu y Santi). Las ediciones 000 a 004 se hicieron a mano con Claude y funcionaron, pero había que corregir todo el tiempo qué información sirve. Este proyecto convierte el diario en una redacción de tres agentes de eve que trabajan solos, aprenden de las correcciones del equipo y publican con el OK de una persona.

Va a la **eve Builder Challenge** de Vercel: cierra el **jueves 11 de diciembre de 2026**. Repo público en el GitHub del estudio, post en X desde la cuenta de mthd_405 etiquetando a @eve y mencionando el Builder Challenge, video demo en YouTube (le dan prioridad). Juzgan complejidad técnica, utilidad y creatividad.

Las personas del estudio no programan. Explicá todo en español rioplatense, corto, y hacé vos lo que se pueda hacer desde la terminal. Lo que requiera un login, una clave o un clic en una web, pedíselo paso por paso y esperá.

## Qué ya está hecho y probado

- Proyecto eve 1.10 creado con `eve init`, compila con 0 errores (`eve info`) y pasa `npm run typecheck`.
- **Editor** (`agent/`), **cronista** y **curador** (`agent/subagents/`), con instrucciones en español y el perfil editorial sacado de las ediciones 000 a 004.
- Herramientas: bandeja de links del equipo, lecciones (el "aprender"), estado de la redacción, borrador, publicar con aprobación obligatoria, lectores de fuentes gratis, Are.na.
- Canal web `agent/channels/diario.ts`: portada, ediciones, archivo, página Redacción en vivo y vista previa de borradores con clave. Probado en `eve dev`: todas las rutas responden y el flujo guardar link → borrador → publicar → portada funciona.
- Diseño: el de la edición 004, tal cual, más botón ES/EN y sección de inspiración. Las ediciones 000 a 004 originales se sirven igual en el archivo.
- Tarea programada `agent/schedules/edicion-diaria.ts`: 7:00 de Buenos Aires, todos los días, arranca la edición en el grupo de Telegram.
- Canal de Telegram con filtro: solo el grupo del estudio, y en el grupo solo despierta con links, menciones, comandos o respuestas al bot.

## Lo que NO se pudo probar (el entorno donde se armó no tenía internet abierto)

1. Que los modelos `anthropic/claude-opus-5.5` (editor) y `anthropic/claude-sonnet-5.5` (cronista y curador) existan con ese nombre en el AI Gateway. Corré `npx eve info`; si falla por el modelo, usá `/model` en `eve dev` para elegir el equivalente y actualizá los tres `agent.ts`.
2. Las fuentes RSS, Reddit, Hacker News y Are.na (solo GitHub respondió). Corré `npm run probar-fuentes` y arreglá o sacá de `agent/lib/fuentes.ts` las que fallen. Si Reddit bloquea, sacalo: no insistas ni lo esquives.
3. Una corrida completa con el modelo.

## Orden de trabajo

### 1. Verificar (sin claves)
```bash
npm install
npm run typecheck
npx eve info
npm run probar-fuentes
npm run vista-previa     # abre .data/vista-previa.html
```

### 2. Conectar cuentas (pedírselas al usuario, de a una)
- **Vercel**: `npx eve link` con la cuenta del estudio (equipo mthd2, ya tienen proyectos ahí). Proyecto nuevo `news405`.
- **Modelo**: AI Gateway del mismo equipo. En el dashboard del AI Gateway, poner un tope de gasto mensual (sugerido: USD 40) antes de correr nada.
- **Blob**: conectar un Blob store nuevo al proyecto desde el dashboard de Vercel (Storage). Eso crea `BLOB_READ_WRITE_TOKEN`.
- **Telegram**: el usuario crea el bot con @BotFather (`/newbot`, nombre sugerido `news_405`), y le apaga el group privacy (`/setprivacy` → Disable) para que vea los links. Después `npx eve add channel/telegram`. Crear el grupo con Cifu y Santi, sumar el bot, y sacar el id del grupo (mandá un mensaje y leelo de los logs, o usá getUpdates) para `TELEGRAM_CHATS` y `TELEGRAM_EDICION_CHAT`.
- **Are.na**: token personal de la cuenta Pro del estudio (dev.are.na → personal access tokens). Que lo pegue el usuario directo en Vercel como `ARENA_TOKEN`; no lo pidas por el chat.
- **Variables**: completar el resto según `.env.example` (`DIARIO_URL`, `PREVIEW_TOKEN` con cualquier texto largo al azar).

### 3. Deploy y primera edición
```bash
npm run deploy
```
Después, en el grupo: `/edicion`. Seguí la corrida en `/eve/v1/diario/redaccion` y en Agent Runs del dashboard de Vercel. Corregí lo que falle hasta que salga una edición 005 publicada de punta a punta. Mirá el costo de esa corrida y ajustá `TOPE_USD_POR_EDICION` si hace falta.

### 4. Pulir para el challenge (miércoles)
- Correr dos o tres ediciones reales para que el archivo tenga contenido.
- Que el dominio raíz del deploy lleve al diario (redirect de `/` a `/eve/v1/diario` en la config de Vercel; `/` lo ocupa la home por defecto de eve, ver `docs/guides/deployment/vercel.mdx`).
- Completar `BLUESKY` en `agent/lib/fuentes.ts` con cuentas que el estudio siga de verdad (preguntales).
- Opcional si sobra tiempo: integración `Self-Improvement` de eve (revisa resultados y propone mejoras como pull requests). Leé su doc antes; no es necesaria para entregar.

### 5. Entrega (jueves temprano)
- Repo público en el GitHub del estudio. Antes de publicar, revisá que no haya claves, ids de chat ni datos de clientes en el código ni en el historial de git.
- Video de 60 a 90 segundos, en inglés: mandar un link al grupo → la página Redacción con los agentes trabajando → el borrador en Telegram con los botones → aprobar → la edición publicada con el swap ES/EN. Sin voz en off está bien; texto en pantalla.
- Post en X desde @mthd_405: qué es en una línea, link al repo, link al video, tag a @eve, "Builder Challenge". Mostráselo completo al usuario y esperá su OK antes de que lo publique él.

## Reglas
- Nunca publiques, postees ni mandes nada en nombre del estudio sin mostrar el texto y esperar el OK.
- No metas claves en el código ni en el chat.
- No pagues ni agregues servicios pagos: el único gasto es el modelo, con tope.
- Si algo no funciona después de dos intentos, pará y explicá qué pasa en dos líneas.
