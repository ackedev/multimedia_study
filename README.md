# Estudio Multimedia

[English version](README.en.md)

![Portada de Estudio Multimedia: tres pantallas de la app en iPhone con estilo cartoon](docs/portada/portada.png)

| Galería | Procesador | Audio | Vídeo |
| :---: | :---: | :---: | :---: |
| <img src="docs/portada/02-galeria.jpg" width="190" alt="Galería de la app con seis fotos"> | <img src="docs/portada/04-procesador.jpg" width="190" alt="Procesador con recorte, zoom y espejo en el historial"> | <img src="docs/portada/05-audio.jpg" width="190" alt="Notas de voz, una reproduciéndose"> | <img src="docs/portada/06-video.jpg" width="190" alt="Vídeo remoto reproduciéndose con controles propios"> |

| Visor de la galería | Fuente rota |
| :---: | :---: |
| <img src="docs/portada/03-visor.jpg" width="190" alt="Visor con datos de la imagen y botones Editar y Borrar"> | <img src="docs/portada/07-error.jpg" width="190" alt="Error al cargar un vídeo con botón Reintentar"> |

*Capturas del simulador del iPhone 18 Pro Max (iOS 27.2) con Expo Go.*

App móvil (React Native + Expo SDK 58, JavaScript) del Sprint 3 de la UT3 (Módulo 0489, DAM). Integra imágenes, procesado, audio y vídeo con una interfaz de estilo cartoon: pantalla de inicio con cinco secciones, emoticonos propios y transiciones animadas.

## Versiones

| Paquete | Versión |
| --- | --- |
| expo | ~58.0 |
| react-native | 0.88 |
| expo-image-picker, expo-image-manipulator, expo-file-system, expo-audio, expo-video, expo-asset | SDK 58 |
| expo-media-library, expo-sharing, expo-document-picker, expo-haptics | SDK 58 |
| react-native-svg, react-native-webview | versiones del SDK 58 |
| @expo-google-fonts/fredoka | 0.4 |
| @react-native-async-storage/async-storage | SDK 58 |

Gestor de paquetes: **pnpm**.

## Cómo arrancar

```bash
pnpm install
pnpm start
```

Pulsa `i` para el simulador de iOS o escanea el QR con Expo Go en el iPhone.

## Funcionalidades

| Sección | Qué hace |
| --- | --- |
| Inicio | Cinco tarjetas con emoticonos SVG que se balancean, título animado letra a letra |
| Selector | Carrete (hasta 10) o cámara, con permisos. Cada imagen se copia a la carpeta de documentos y se guarda en la galería de la app |
| Galería | Solo muestra lo que se ha subido a la app. Rejilla, subir o hacer foto desde aquí, visor con datos (px, KB, origen, fecha), Editar y Borrar |
| Procesador | Se elige una imagen de la galería. Girar ±90° y 180°, espejo, voltear, recortes 1:1/4:3/3:4/16:9/9:16, acercar, redimensionar. Historial con Deshacer y Reiniciar. Exportar en JPEG/PNG/WebP con calidad: Descargar a Fotos, Compartir/Archivos o guardar en la galería |
| Audio | Grabar notas de voz o subir audios desde Archivos (persisten al cerrar la app). Reproducir/Pausa, velocidad 1×/1,5×/2×, barra de progreso, borrar con confirmación |
| Vídeo | Del móvil (se copia y se recuerda), YouTube por URL, Remoto (MP4), HLS y Rota (prueba de error con Reintentar) |

### Animaciones

- **Transición entre pantallas**: la actual sale en 130 ms y la nueva entra con un muelle (sube, crece y gira un poco).
- **Toque**: todo lo pulsable se aplasta al tocar y rebota al soltar, con vibración ligera (`expo-haptics`).
- **Entrada de elementos** (`Aparecer`): muelle con rebote; registra en consola inicio y final (requisito F5).
- **Grabación**: punto que late y onda alrededor del botón rojo. Ambos se paran y se limpian al salir.

Todas usan `useNativeDriver: true` (solo `opacity` y `transform`), así van por el hilo nativo y no se traban aunque JavaScript esté ocupado.

## Decisiones de diseño

- **Navegador propio** (`src/navegacion.jsx`) en vez de React Navigation: una pila de pantallas y una animación. Permite controlar del todo la transición. A cambio, no hay gesto de deslizar para volver en iOS (en Android funciona el botón atrás).
- **Edición no destructiva**: el procesador guarda una lista de operaciones y regenera siempre la imagen desde la original. Deshacer es quitar la última operación y la calidad no se degrada al encadenar pasos (solo se comprime una vez).
- **Rutas guardadas por nombre**: en AsyncStorage se guarda el nombre del fichero, no la ruta completa, porque en iOS la ruta del contenedor de la app cambia al reinstalar o actualizar.
- **YouTube en un WebView**: `expo-video` solo reproduce MP4 o HLS directos, y YouTube no los ofrece. Se usa el reproductor oficial incrustado con un `baseUrl` para que YouTube sepa desde dónde se carga.

## Entorno de desarrollo

- **Expo Go**: todas las librerías usadas vienen incluidas. Los textos de permiso son los de Expo Go, no los de `app.json`.
- **Simulador de iOS**: sirve para todo menos la cámara (no tiene). El micrófono usa el del Mac.
- **iPhone físico (Expo Go)**: necesario para cámara y micrófono reales.
- **Development build**: solo si se quieren los textos de permiso propios o audio en segundo plano.

## Permisos

| Permiso | Para qué | Cómo se pide |
| --- | --- | --- |
| Cámara | Hacer una foto | `requestCameraPermissionsAsync()` al pulsar "Cámara" o "Foto" |
| Fotos (lectura) | Elegir imágenes y vídeos | `requestMediaLibraryPermissionsAsync()` al pulsar "Carrete", "Subir" o "Elegir vídeo" |
| Fotos (solo escritura) | Descargar la imagen editada | `MediaLibrary.requestPermissionsAsync(true, ['photo'])` al pulsar "Descargar a Fotos" |
| Micrófono | Grabar notas de voz | `requestRecordingPermissionsAsync()` (expo-audio) al abrir Audio |

Subir audios desde Archivos no necesita permiso: el usuario elige el fichero en el selector del sistema.

Si se deniega un permiso, se explica en pantalla (no solo en un `Alert`) y se ofrece abrir Ajustes cuando el sistema ya no vuelve a preguntar.

## Tabla de pruebas

✅ correcto · ❌ falla · ⏳ pendiente de probar · — no aplica.

| Caso | Simulador iOS | iPhone | Resultado esperado |
| --- | --- | --- | --- |
| Navegar inicio ↔ secciones | ✅ | ⏳ | Transición con muelle, botón atrás vuelve |
| Elegir imágenes del carrete | ✅ | ⏳ | Resumen con px, MP, KB y tipo; aparecen en la galería |
| Cancelar el selector | ✅ | ⏳ | "Ninguna imagen seleccionada" |
| Denegar permiso de galería | ⏳ | ⏳ | Mensaje en pantalla + botón Ajustes |
| Hacer foto | — (sin cámara) | ⏳ | Se guarda en la galería |
| Galería tras cerrar y abrir la app | ⏳ | ⏳ | Las imágenes siguen ahí |
| Visor: Editar y Borrar | ✅ | ⏳ | Abre el procesador / borra con confirmación |
| Procesador sin imágenes | ⏳ | ⏳ | Estado vacío con acceso al Selector |
| Girar, recortar, redimensionar encadenados | ✅ | ⏳ | Historial de pasos; Deshacer quita el último |
| Redimensionar a un ancho mayor | ⏳ | ⏳ | Botón desactivado o aviso, no agranda |
| Descargar a Fotos | ✅ | ⏳ | "¡Guardada en Fotos!" |
| Compartir / Guardar en Archivos | ⏳ | ⏳ | Hoja de compartir del sistema |
| Grabar y parar nota | ✅ | ⏳ | Nota en la lista con duración |
| Subir audio desde Archivos | ⏳ | ⏳ | Audio en la lista con su nombre |
| Doble toque rápido en Grabar | ✅ | ✅ | Solo una grabación |
| Denegar micrófono | ⏳ | ⏳ | Grabar desactivado y motivo; subir audios sigue funcionando |
| Reproducir, pausa, velocidad, borrar | ✅ | ✅ | Funciona; vuelve a reproducir tras terminar |
| Vídeo del móvil | ⏳ | ⏳ | Se reproduce y se recuerda al volver |
| YouTube por URL | ⏳ | ⏳ | Reproductor incrustado; URL no válida → aviso |
| Vídeo remoto | ✅ | ⏳ | Reproduce con controles propios |
| HLS | ✅ | ✅ | Reproduce con controles propios |
| Fuente rota | ✅ | ✅ | Error + Reintentar |

## Laboratorio de formatos (Sprint 3)

El botón "Ejecutar laboratorio" se quitó en el rediseño, pero estos son los resultados que dio, partiendo siempre de la misma imagen:

| Ancho | JPEG 0.8 | JPEG 0.4 | WebP 0.6 |
| --- | --- | --- | --- |
| 1600 px | 573 KB | 177 KB | 83 KB |
| 800 px | 146 KB | 56 KB | 32 KB |
| 400 px | 43 KB | 18 KB | 11 KB |

Original (foto de cámara del iPhone): 3024×4032 px · 2435 KB.

**Conclusión:**

1. **La resolución es el factor que más reduce el tamaño.** Pasar de 1600 a 400 px baja el peso unas 13 veces (573 → 43 KB en JPEG 0.8), mientras que bajar la calidad de 0.8 a 0.4 solo lo reduce unas 3 veces (573 → 177 KB a 1600 px).
2. **WebP 0.6 es la combinación más pequeña en todas las filas** (por ejemplo, 83 KB frente a 177 KB de JPEG 0.4 a 1600 px), aunque su calidad nominal es mayor. Para subir o enviar fotos elegiría WebP 0.6 a 800 px (32 KB), que ahorra el 99 % respecto al original de 2435 KB. Si hace falta máxima compatibilidad con otras apps o editores, JPEG 0.8 es la opción segura.
3. **HEIC comprime mejor que JPEG**: una foto HEIC de 2,7 MB exportada sin cambios a JPEG 0.9 pesa 4,8 MB. No es un error, es el formato.

## Notas técnicas sobre iOS

- La cámara se pide con el permiso de **cámara** y el audio con el de **micrófono** (`expo-audio`); no se mezclan.
- `allowsRecording` solo se activa mientras se graba. Si se deja activo, iOS manda el audio por el auricular y se oye muy bajo.
- `playsInSilentMode: true` para que audio y vídeo suenen con el interruptor de silencio.
- Imágenes, grabaciones, audios y vídeos se copian a la carpeta de documentos porque la caché puede vaciarse. Los nombres se limpian (espacios, acentos, `%20`).
- "Descargar" en iOS es guardar en la app Fotos. WebP no siempre se acepta: en ese caso, Compartir → Guardar en Archivos.
- `manipulateAsync` está obsoleta en el SDK 58: se usa `ImageManipulator.manipulate(...)`.
- En `expo-media-library` del SDK 58, `saveToLibraryAsync` está obsoleta: se usa `Asset.create(uri)`.

## Limitaciones conocidas

- Todo se guarda en el dispositivo (AsyncStorage + carpeta de documentos); si se borra la app, se pierde.
- Vídeo remoto, HLS y YouTube necesitan conexión y dependen de servidores de terceros. YouTube puede bloquear algunos vídeos incrustados.
- Los recortes son centrados y con proporciones fijas: no hay recorte libre arrastrando.
- WebM no está garantizado en iOS; se usa MP4 (H.264 + AAC).
- RTP/RTCP se trata solo a nivel conceptual; en la app se practica HLS.
- Sin reproducción ni grabación en segundo plano (requeriría development build).

## Fuentes y licencias

- Vídeo remoto: *Big Buck Bunny* (© Blender Foundation, CC BY 3.0), muestra de test-videos.co.uk.
- HLS: stream de ejemplo "bip-bop" de Apple (`devstreaming-cdn.apple.com`).
- Fuente: Fredoka (Google Fonts, SIL Open Font License).
- Emoticonos de las secciones: dibujados en SVG para esta app.
- `assets/video.mp4` (clip de 20 s con mi logo) ya no se usa como fuente desde el rediseño.

## Estructura

```text
App.jsx                       fuentes, proveedores y escenario animado
src/navegacion.jsx            pila de pantallas + transición
src/rutas.js                  secciones de la pantalla de inicio
src/screens/                  Inicio, Selector, Galería, Procesar, Audio, Vídeo
src/components/               Toque, Boton, Opciones, Aviso, Aparecer, Cabecera, Iconos, PuntoGrabando
src/context/BibliotecaContext imágenes de la app (documentos + AsyncStorage)
src/hooks/useElegirImagenes   permisos, carrete y cámara
src/utils/archivos.js         copia, borrado, tamaño en KB, formato de tiempo
src/utils/descargar.js        guardar en Fotos y compartir
src/theme.js                  colores, fuentes, bordes y sombras cartoon
```
