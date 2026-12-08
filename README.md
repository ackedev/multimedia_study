# Estudio Multimedia

[English version](README.en.md)

App móvil (React Native + Expo SDK 58, JavaScript) del Sprint 3 de la UT3 (Módulo 0489, DAM). Integra imágenes, procesado, audio y vídeo en cuatro pestañas.

## Cómo ejecutarla

```bash
npm install
npx expo start
```

Pulsa `i` para el simulador de iOS o escanea el QR con Expo Go en un iPhone.

## Versiones

| Paquete | Versión |
| --- | --- |
| expo | ~58.0 |
| react-native | 0.88 |
| expo-image-picker, expo-image-manipulator, expo-file-system, expo-audio, expo-video, expo-asset | SDK 58 |
| @react-navigation/native, bottom-tabs | 7 |
| @react-native-async-storage/async-storage | SDK 58 |

## Funcionalidades

| Fase | Pestaña | Qué hace | CA |
| --- | --- | --- | --- |
| F1 | Imágenes | Galería (hasta 3) y cámara con permisos, ficha (px, tipo, MP, KB), copia permanente fuera de la caché | b, e |
| F2 | Procesar | Redimensionar (1600/800/400 px), recortar cuadrado centrado, rotar 90° y espejo encadenados, con JPEG/WebP/PNG y tamaño en KB; laboratorio de formatos | c, d, e |
| F3 | Audio | Grabar notas de voz (persisten al cerrar la app), Reproducir/Pausa, velocidad 1×/1,5×/2×, borrar con confirmación | b, e, g |
| F4 | Vídeo | Local, remoto (MP4) y HLS con controles propios y error con Reintentar | e, g |
| F5 | Animación | (1) fade + escala de la imagen procesada, (2) punto que late al grabar. Ambas con inicio, final y limpieza | f |
| F6 | Calidad | Este README, tabla de pruebas, limitaciones | a, h |

## Entorno de desarrollo (CA a)

- **Expo Go**: lo usamos para todo el desarrollo, porque `expo-image-picker`, `expo-image-manipulator`, `expo-audio` y `expo-video` vienen incluidos. Es rápido de probar, pero los textos de permiso son los de Expo Go, no los de `app.json`.
- **Simulador de iOS**: sirve para galería, procesado, vídeo y audio de reproducción. **No tiene cámara**, así que la foto se prueba en el iPhone. El micrófono del simulador usa el del Mac.
- **iPhone físico (Expo Go)**: obligatorio para probar cámara y micrófono reales.
- **Development build**: necesaria solo si queremos que se vean los textos de permiso propios de `app.json` o reproducir/grabar en segundo plano. No hace falta para este proyecto.

## Permisos

| Permiso | Para qué | Cómo se pide |
| --- | --- | --- |
| Cámara | Hacer una foto | `requestCameraPermissionsAsync()` al pulsar "Hacer foto" |
| Fotos | Elegir de la galería | `requestMediaLibraryPermissionsAsync()` al pulsar "Abrir galería" |
| Micrófono | Grabar notas de voz | `requestRecordingPermissionsAsync()` (expo-audio) al abrir la pestaña Audio |

Si se deniega, se explica en pantalla (no solo en un `Alert`) y se ofrece abrir Ajustes cuando el sistema ya no vuelve a preguntar.

## Tabla de pruebas

Rellenar tras probar en cada entorno (✅ correcto · ❌ falla · — no aplica).

| Caso | Simulador iOS | iPhone | Resultado esperado |
| --- | --- | --- | --- |
| Elegir 1–3 imágenes de la galería | ✅ | ✅ | Ficha con px, tipo, MP y KB |
| Cancelar el selector | ✅ | ✅ | "Ninguna imagen seleccionada" |
| Denegar permiso de galería | ✅ | ✅ | Mensaje en pantalla + botón Ajustes |
| Hacer foto | — (sin cámara) | ✅ | Ficha de la foto |
| Cámara en simulador | ✅ | — | La cámara se abre sin imagen (el simulador no tiene cámara), sin cierre ni error |
| Denegar permiso de cámara | ✅ | ✅ | Mensaje en pantalla |
| Procesar sin imagen elegida | ✅ | ✅ | Aviso para ir a Imágenes |
| Redimensionar 800 px + JPEG/WebP/PNG | ✅ | ✅ | Resultado con KB y animación |
| Ancho mayor que la original | ✅ | ✅ | Aviso de validación, no procesa |
| Recortar cuadrado, rotar, espejo (encadenados) | ✅ | ✅ | Resultado parte del anterior |
| Laboratorio de formatos | ✅ | ✅ | Lista de 9 filas (o menos si la original es pequeña) |
| Grabar y parar nota | ✅ | ✅ | Nota en la lista con duración |
| Doble toque rápido en Grabar | ✅ | ✅ | Solo una grabación |
| Denegar micrófono | ✅ | ✅ | Botón Grabar desactivado y motivo |
| Reproducir, pausa, velocidad, borrar | ✅ | ✅ | Funciona; vuelve a reproducir tras terminar |
| Vídeo local / remoto / HLS | ✅ | ✅ | Reproduce con controles propios |
| Fuente rota | ✅ | ✅ | Error + Reintentar |
| Cambiar de pestaña a mitad de animación | ✅ | ✅ | Sin avisos ni fugas (ver consola) |

## Laboratorio de formatos (CA c)

Tamaños en KB obtenidos con el botón "Ejecutar laboratorio" de Procesar, partiendo siempre de la misma imagen.

| Ancho | JPEG 0.8 | JPEG 0.4 | WebP 0.6 |
| --- | --- | --- | --- |
| 1600 px | 573 KB | 177 KB | 83 KB |
| 800 px | 146 KB | 56 KB | 32 KB |
| 400 px | 43 KB | 18 KB | 11 KB |

Original (foto de cámara del iPhone): 3024×4032 px · 2435 KB.

**Conclusión:**

1. **La resolución es el factor que más reduce el tamaño.** Pasar de 1600 a 400 px baja el peso unas 13 veces (573 → 43 KB en JPEG 0.8), mientras que bajar la calidad de 0.8 a 0.4 solo lo reduce unas 3 veces (573 → 177 KB a 1600 px).
2. **WebP 0.6 es la combinación más pequeña en todas las filas** (por ejemplo, 83 KB frente a 177 KB de JPEG 0.4 a 1600 px), aunque su calidad nominal es mayor. Para subir o enviar fotos elegiría WebP 0.6 a 800 px (32 KB), que ahorra el 99 % respecto al original de 2435 KB. Si hace falta máxima compatibilidad con otras apps o editores, JPEG 0.8 es la opción segura.

## Notas técnicas sobre iOS

- La cámara se pide con el permiso de **cámara** y el audio con el de **micrófono** (`expo-audio`); no se mezclan.
- `allowsRecording` solo se activa mientras se graba. Si se deja activo, iOS manda el audio por el auricular y se oye muy bajo.
- `playsInSilentMode: true` para que audio y vídeo suenen con el interruptor de silencio.
- Las grabaciones y fotos se copian a la carpeta de documentos porque la caché puede vaciarse.
- `manipulateAsync` está obsoleta en el SDK 58: se usa `ImageManipulator.manipulate(...)`.

## Limitaciones conocidas

- Las notas se guardan en el dispositivo (AsyncStorage + carpeta de documentos); si se borra la app, se pierden.
- Vídeo remoto y HLS necesitan conexión y dependen de servidores de terceros.
- WebM no está garantizado en iOS; se usa MP4 (H.264 + AAC).
- RTP/RTCP se trata solo a nivel conceptual; en la app se practica HLS.
- Sin reproducción ni grabación en segundo plano (requeriría development build).

## Fuentes y licencias

- Vídeo local `assets/video.mp4`: clip de 20 s con mi logo, generado por mí (1280×720, H.264, sin audio). Se puede sustituir por cualquier MP4 con ese nombre.
- Vídeo remoto: *Big Buck Bunny* (© Blender Foundation, CC BY 3.0), muestra de test-videos.co.uk.
- HLS: stream de ejemplo "bip-bop" de Apple (`devstreaming-cdn.apple.com`).
- Iconos: Ionicons (`@expo/vector-icons`, MIT).

## Estructura

```text
App.jsx                 navegación por pestañas
src/screens/            Imágenes, Procesar, Audio, Vídeo
src/components/         Boton, Aviso, Opciones, FadeScale, PuntoGrabando
src/context/            imagen elegida compartida entre pestañas
src/utils/archivos.js   tamaño en KB, copia y borrado de ficheros
```
