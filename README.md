# Agenda Panamá: app de actividades de la ciudad de Panamá

App para **Android y iPhone** (Expo / React Native) con la agenda de eventos y lugares de la ciudad de Panamá, en español e inglés.

- **Contenido actualizable sin publicar una versión nueva:** la app descarga los eventos de una hoja de Google Sheets. Tú editas la hoja cada mes y los teléfonos ven los cambios la próxima vez que abren la app o deslizan hacia abajo para actualizar.
- **Funciona sin internet:** guarda la última copia descargada. Si nunca se conectó, muestra los datos incluidos en `src/data/seed.ts`.
- **Lista para vender publicidad:**
  - **Eventos destacados:** pon `destacado = si` y el evento sale de primero, con borde dorado.
  - **Banners:** pestaña `anuncios` con fecha de inicio y fin. La app muestra un banner cada 4 eventos.
  - **"Anúnciate aquí":** si no hay anuncios vigentes, aparece este espacio con tu correo, para conseguir clientes.
- **Funciones:** filtros por fecha (hoy, fin de semana, 7 días, mes), categoría, zona y "solo gratis"; búsqueda; favoritos guardados en el teléfono; "Cómo llegar" con Google Maps; compartir un evento.

---

## 1. Crear la hoja de Google Sheets (una sola vez)

1. Crea una hoja nueva en Google Sheets con **tres pestañas** llamadas `eventos`, `lugares` y `anuncios`.
2. Importa en cada pestaña su plantilla de la carpeta `plantillas/` con *Archivo → Importar → Subir → Reemplazar hoja actual*:
   - `eventos.csv`
   - `lugares.csv`
   - `anuncios.csv`
3. Publica cada pestaña así: *Archivo → Compartir → Publicar en la web*. Elige la pestaña, luego **Valores separados por comas (.csv)**, y pulsa **Publicar**. Copia el enlace que sale. Son 3 enlaces, uno por pestaña.
4. Pega los 3 enlaces y tu correo de contacto en `eas.json`, en lugar de los textos `PEGA_AQUI_...`.

> La hoja publicada la puede leer cualquiera que tenga el enlace. Es información pública, igual que en la app, pero **no pongas datos privados** en ella (teléfonos personales, precios negociados con anunciantes, etc.). Lleva eso en otra hoja aparte.

## 2. Actualizar las actividades cada mes

Edita la pestaña `eventos`. Una fila es un evento:

| Columna | Qué poner |
|---|---|
| `id` | Un código único y corto, sin espacios (por ejemplo `jazz-ene-27`). No lo cambies después, porque los favoritos se guardan con él. |
| `titulo`, `titulo_en` | Nombre en español y en inglés. Si dejas el inglés vacío, se muestra el español. |
| `descripcion`, `descripcion_en` | Texto corto. |
| `fecha_inicio`, `fecha_fin` | Formato `2027-01-15` (también acepta `15/01/2027`). Si `fecha_fin` va vacía, el evento dura un día. |
| `hora` | Texto libre: `8:00 p.m.`, `Todo el día`… |
| `lugar` | Nombre que se busca en Google Maps (por ejemplo `Teatro Nacional, Panamá`). |
| `zona` | Una de estas: Toda la ciudad, Casco Antiguo, Cinta Costera, Calzada de Amador, Canal / Miraflores, Ancón, Panamá Viejo, Ciudad del Saber, Obarrio / Bella Vista, Costa del Este, San Francisco, Otra. |
| `categoria` | navidad, cultura, musica, gastronomia, naturaleza, familia, deporte, tour, feriado u otro (con o sin tilde). |
| `gratis` | `si` / `no` |
| `precio` | Texto libre: `$15`, `Desde $10`… |
| `enlace` | Página del evento. Debe empezar por `https://`. |
| `destacado` | `si` para un **evento patrocinado**: sale primero y con borde dorado. |
| `imagen` | Enlace `https://` a una foto (opcional). |
| `por_confirmar` | `si` muestra la etiqueta "Por confirmar". |
| `publicado` | `no` oculta la fila sin borrarla. Sirve para preparar el mes siguiente por adelantado. |

- Los eventos que ya terminaron desaparecen solos de la app, así que no necesitas borrarlos.
- Google tarda unos **5 minutos** en actualizar la hoja publicada. Después, la app toma los cambios al abrirse (si su última descarga tiene más de 6 horas) o cuando el usuario desliza hacia abajo en la lista.

**Pestaña `anuncios`:** `anunciante`, `texto`, `texto_en`, `imagen` (banner horizontal 3:1, enlace `https://`), `enlace`, `desde`, `hasta` y `activo` (`si`/`no`). El banner aparece solo entre las fechas `desde` y `hasta`, así que puedes cargar las campañas del mes siguiente por adelantado.

## 3. Probar la app en tu teléfono

Necesitas una computadora con [Node.js](https://nodejs.org) (versión LTS).

```bash
npm install
cp .env.example .env     # y pega en .env los mismos enlaces de eas.json
npx expo start
```

Instala **Expo Go** en tu teléfono (Play Store o App Store) y escanea el código QR que aparece en la terminal.

## 4. Cuentas necesarias para publicar

| Cuenta | Costo | Para qué |
|---|---|---|
| [Apple Developer Program](https://developer.apple.com/programs/) | US$99 al año | Publicar en el App Store |
| [Google Play Console](https://play.google.com/console) | US$25, pago único | Publicar en Google Play |
| [Expo](https://expo.dev/signup) | Gratis (con límite de compilaciones al mes) | Compilar las apps en la nube, sin necesidad de una Mac |

Los precios son los publicados por cada empresa. Verifícalos al registrarte. Si vas a vender publicidad como empresa, regístrate en Apple y Google **como organización** (con tu sociedad y su número D-U-N-S), no como persona: así el nombre del vendedor en la tienda será el de tu empresa.

> **Antes de la primera subida**, cambia `com.agendapanama.app` en `app.json` por un identificador tuyo (por ejemplo `com.tuempresa.agendapanama`). No se puede cambiar después de publicar.

## 5. Compilar y subir a las tiendas

```bash
npx eas-cli@latest login
npx eas-cli@latest build:configure
npx eas-cli@latest build --platform all --profile production
npx eas-cli@latest submit --platform ios      # sube a App Store Connect
npx eas-cli@latest submit --platform android  # sube a Google Play
```

- Si solo quieres un APK para pasarlo a amigos y probar, usa `--profile preview --platform android`.
- Para cada versión nueva que subas a las tiendas, aumenta `version` en `app.json`, junto con `ios.buildNumber` y `android.versionCode`. **No hace falta para actualizar eventos**: eso va por la hoja.

### Lo que piden las tiendas (prepáralo antes)

- **Política de privacidad** publicada en una página web. Ambas tiendas exigen el enlace.
- **Capturas de pantalla:** Apple pide tamaños de iPhone (y de iPad, porque `supportsTablet` está activado). Google pide capturas de teléfono y un banner de 1024×500.
- **Descripción, categoría** (Viajes / Travel & Local) y **clasificación de contenido**.
- **Formularios de datos:** "App Privacy" en Apple y "Seguridad de los datos" en Google. Hoy la app no recoge datos personales: los favoritos quedan solo en el teléfono. Si luego agregas AdMob o analítica, tendrás que actualizar estos formularios.
- **Google Play, cuentas personales nuevas:** Google exige una prueba cerrada con un grupo de testers durante varios días antes de abrir la app al público. Revisa el requisito vigente en tu Play Console. Las cuentas de organización no tienen este paso.

## 6. Cómo cobrar publicidad

1. **Venta directa (ya incluida, recomendada para empezar):** cobra a restaurantes, tours, hoteles y organizadores por:
   - **evento destacado** (`destacado = si`), por semana o por mes;
   - **banner** en la pestaña `anuncios`, con fechas `desde`/`hasta`.

   Todo el dinero es tuyo y no depende de Google.
2. **Google AdMob (más adelante):** anuncios automáticos que pagan por vista o clic. Requiere agregar `react-native-google-mobile-ads`, hacer una *development build* (ya no funciona en Expo Go), pedir consentimiento de rastreo en iPhone (App Tracking Transparency) y actualizar los formularios de privacidad. Conviene cuando la app ya tenga muchos usuarios.
3. **Métricas para tus anunciantes:** para cobrar bien vas a necesitar mostrar cuántas personas vieron o tocaron su anuncio. El siguiente paso recomendado es agregar analítica (por ejemplo Firebase Analytics o PostHog) para contar vistas y toques por anuncio.

## Estructura del proyecto

```
App.tsx                 pantalla principal (agenda, lugares, guardados, detalle)
src/config.ts           enlaces de la hoja, correo de contacto, frecuencia de banners
src/lib/data.ts         descarga, lectura del CSV, caché sin internet, favoritos
src/components/ui.tsx   tarjetas de evento, banners, botones
src/data/seed.ts        datos incluidos en la app (respaldo)
src/i18n.ts             textos en español e inglés, categorías y zonas
plantillas/*.csv        plantillas para la hoja de Google Sheets
```
