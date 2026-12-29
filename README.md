# Agenda Panamá: app de actividades de la ciudad de Panamá

App para **Android y iPhone** (Expo / React Native) con la agenda de eventos y lugares de la ciudad de Panamá, en español e inglés.

- **La agenda se actualiza sola, sin publicar una versión nueva de la app.** La app descarga los eventos de la carpeta [`datos/`](datos/) de este repositorio. Claude la actualiza automáticamente el **1 y el 15 de cada mes** siguiendo las reglas de [`datos/INSTRUCCIONES.md`](datos/INSTRUCCIONES.md). Tú solo revisas qué cambió en [`datos/CAMBIOS.md`](datos/CAMBIOS.md).
- **Funciona sin internet:** guarda la última agenda descargada.
- **Lista para vender publicidad:**
  - **Eventos destacados:** salen de primero, con borde dorado.
  - **Banners de anunciantes:** con fecha de inicio y fin.
  - **"Anúnciate aquí":** aparece cuando no hay anuncios vigentes.
  - **Estadísticas anónimas:** vistas y toques de cada anuncio, para mostrárselas a tus clientes.
- **Funciones:** filtros por fecha, categoría, zona y "solo gratis"; búsqueda; favoritos; "Cómo llegar" con Google Maps; compartir; versión en inglés.

---

## Lo que tienes que hacer tú (una sola vez)

### 1. Hacer público el repositorio

Los teléfonos leen la agenda directamente de GitHub. Eso solo funciona si el repositorio es **público**.

En github.com, entra al repositorio y ve a **Settings → General**. Baja hasta **Danger Zone → Change visibility → Make public**.

> El código no contiene claves ni datos privados, así que es seguro hacerlo público. No guardes en este repositorio precios negociados ni datos de tus clientes.

### 2. Activar la página de la política de privacidad

En el repositorio, ve a **Settings → Pages**. En **Source** elige *Deploy from a branch*, luego la rama **main** y la carpeta **/docs**, y pulsa **Save**.

En unos minutos estarán en línea:
- https://enrique0471.github.io/agenda-panama-app/privacidad.html (la exigen Apple y Google)
- https://enrique0471.github.io/agenda-panama-app/ (página de soporte)

### 3. Correo de contacto

Ya está configurado: enriquerivera@hotmail.com (en `eas.json`, la app, la política de privacidad y la página de soporte). Si quieres cambiarlo, pídeselo a Claude.

### 4. Estadísticas (PostHog)

Ya está configurado: proyecto en PostHog (región US) y su clave pública en `eas.json` (`EXPO_PUBLIC_POSTHOG_KEY`). Las estadísticas empiezan a llegar cuando la app compilada para las tiendas se usa en los teléfonos.

### 5. Cuentas de las tiendas y publicación

| Cuenta | Costo | Para qué |
|---|---|---|
| [Apple Developer Program](https://developer.apple.com/programs/) | US$99 al año | App Store |
| [Google Play Console](https://play.google.com/console) | US$25, pago único | Google Play |
| [Expo](https://expo.dev/signup) | Gratis (con límite de compilaciones al mes) | Compilar en la nube, sin necesidad de una Mac |

Verifica los precios al registrarte. Si vas a vender publicidad como empresa, regístrate en Apple y Google **como organización** (necesitas el número D-U-N-S de tu sociedad).

Después, desde una computadora con [Node.js](https://nodejs.org):

```bash
npm install
npx eas-cli@latest login
npx eas-cli@latest build --platform all --profile production
npx eas-cli@latest submit --platform ios
npx eas-cli@latest submit --platform android
```

Los textos de las fichas, las respuestas de los formularios de privacidad y la clasificación por edad están listos en [`docs/tiendas.md`](docs/tiendas.md).

> El identificador `com.agendapanama.app` de `app.json` **no se puede cambiar después de la primera subida**. Si quieres otro (por ejemplo, con el nombre de tu empresa), cámbialo antes.

Para probar en tu teléfono antes de publicar, ejecuta `npx expo start` y escanea el código QR con la app **Expo Go**.

---

## Vender publicidad

### Banners: `datos/anuncios.csv`

Edítalo en github.com: abre el archivo, pulsa el lápiz ✏️ y luego **Commit changes**. Una fila es un anuncio:

| Columna | Qué poner |
|---|---|
| `id` | Código único, por ejemplo `restaurante-x-ene27` |
| `anunciante` | Nombre del negocio |
| `texto`, `texto_en` | Mensaje en español y en inglés |
| `imagen` | Banner horizontal 3:1, enlace `https://` (opcional) |
| `enlace` | Web, Instagram o WhatsApp del negocio (`https://wa.me/507...`) |
| `desde`, `hasta` | Fechas de la campaña, `AAAA-MM-DD` |
| `activo` | `si` / `no` |

### Eventos destacados

En `datos/eventos.csv`, pon `destacado = si` en la fila del evento que te pagó. La actualización automática **nunca** marca ni desmarca destacados.

### Reportes para tus clientes

En PostHog, crea un gráfico ("Insight") del evento `ad_view` (vistas) y otro de `ad_click` (toques), filtrados por la propiedad `advertiser`. Para los eventos destacados, usa `featured_view` y `featured_open`. Cada vista se cuenta una vez por persona y por uso de la app, y solo cuando el anuncio estuvo al menos 60 % visible durante casi un segundo.

---

## Actualización automática

- **Cuándo:** el día 1 y el día 15 de cada mes, a la 1:17 p.m. (hora de Panamá).
- **Qué hace:** busca eventos de las 6 semanas siguientes en fuentes confiables, agrega los nuevos, corrige los cambios y retira los que pasaron hace más de 30 días.
- **Antes de publicar:** valida los datos con `npm run validar`, registra los cambios en `datos/CAMBIOS.md` y publica en `main`. Los teléfonos ven la agenda nueva en minutos.
- **Para revisar:** consulta `datos/CAMBIOS.md` o el historial de commits del repositorio. Si algo no te gusta, edita el archivo en GitHub o pídeselo a Claude.
- **Para cambiar las reglas:** edita `datos/INSTRUCCIONES.md`.

### Segunda opinión de ChatGPT

`npm run revisar` le pide a ChatGPT que busque en la web los eventos de las próximas 6 semanas (60 como máximo) y verifique fechas, lugares, precios y textos. Escribe sus sugerencias en `datos/REVISION-CHATGPT.md`; **nunca cambia la agenda**. Claude comprueba cada sugerencia antes de aplicarla.

- **Clave:** crea una en platform.openai.com. La API se paga aparte de ChatGPT Plus. Guárdala como secreto de red para `api.openai.com` en el entorno de Claude Code, o en tu computadora como variable `OPENAI_API_KEY`. No la pongas en el repositorio ni en el chat.
- **Ver qué revisaría, sin gastar:** `npm run revisar -- --simular`
- **Opciones:** `--dias 60`, `--limite 100`, `--ids jazz-2027`, `--modelo <nombre>`.

Si editas los datos a mano, ejecuta `npm run validar` para comprobar que no haya errores.

## Estructura del proyecto

```
App.tsx                    pantalla principal (agenda, lugares, guardados, detalle)
src/config.ts              de dónde lee los datos, correo, privacidad, estadísticas
src/lib/data.ts            descarga, lectura del CSV, caché sin internet, favoritos
src/lib/analytics.ts       estadísticas anónimas de anuncios (PostHog)
src/components/ui.tsx      tarjetas de evento, banners, botones
src/data/seed.ts           datos incluidos en la app (respaldo sin internet)
src/i18n.ts                textos en español e inglés, categorías y zonas
datos/                     agenda que leen los teléfonos + reglas + historial de cambios
docs/                      política de privacidad, página de soporte, textos de tiendas
scripts/validar-datos.ts   validador de datos/ (npm run validar)
scripts/revisar-chatgpt.ts segunda opinión de ChatGPT (npm run revisar)
```

## Actualizaciones por internet (sin build)

La app usa **EAS Update**. Cada vez que se guarda en `main` un cambio en `App.tsx`, `src/` o `assets/`,
el flujo `.eas/workflows/publicar-actualizacion.yml` lo publica en los canales `preview` y `production`.
Los teléfonos lo descargan al abrir la app y lo muestran la siguiente vez que la abren.

Sigue haciendo falta un **build nuevo** (y subir `version` en `app.json`) solo si cambia algo nativo:
el ícono, el nombre, permisos, o se agrega un paquete con código nativo.
Los cambios en `datos/` no necesitan ni build ni actualización.
