# Multimedia Studio

[Versión en español](README.md)

![Multimedia Studio cover: three cartoon-styled app screens on iPhone](docs/portada/portada.png)

| Gallery | Editor | Audio | Video |
| :---: | :---: | :---: | :---: |
| <img src="docs/portada/02-galeria.jpg" width="190" alt="In-app gallery with six photos"> | <img src="docs/portada/04-procesador.jpg" width="190" alt="Editor with crop, zoom and mirror in the history"> | <img src="docs/portada/05-audio.jpg" width="190" alt="Voice notes, one of them playing"> | <img src="docs/portada/06-video.jpg" width="190" alt="Remote video playing with custom controls"> |

| Gallery viewer | Broken source |
| :---: | :---: |
| <img src="docs/portada/03-visor.jpg" width="190" alt="Viewer with image details and Edit and Delete buttons"> | <img src="docs/portada/07-error.jpg" width="190" alt="Video load error with a Retry button"> |

*Screenshots from the iPhone 18 Pro Max simulator (iOS 27.2) with Expo Go. The app's interface is in Spanish.*

A small multimedia toolbox for your phone, built with React Native and Expo (SDK 58, JavaScript). Pick or shoot photos, keep them in an in-app gallery, edit and download them, record or upload audio, and play video from your phone, YouTube or a stream. All behind a colourful cartoon interface with hand-drawn icons and bouncy transitions.

I built it to learn how the native media APIs behave on a real device: permissions, files that live in the cache versus in permanent storage, audio sessions, and what happens when things fail.

## What it does

**Home.** Five cards, one per section, each with its own SVG character that gently sways. The title pops in letter by letter.

**Picker.** Choose up to ten photos from the camera roll or take one with the camera. Every image is copied to the app's documents folder and added to the in-app gallery, with a summary card showing size, megapixels, KB and type.

**Gallery.** Shows only what you have added to the app, not your whole camera roll. Upload or shoot straight from here, open any picture in a pop-up viewer with its details, then edit or delete it.

**Editor.** Pick an image from the gallery and rotate (±90°, 180°), mirror, flip, crop to 1:1, 4:3, 3:4, 16:9 or 9:16, zoom in, or resize. Every step is listed and can be undone. Export as JPEG, PNG or WebP with a chosen quality, then download it to Photos, share it (including Save to Files) or keep it in the gallery.

**Audio.** Record voice notes or upload audio files from the Files app. Everything is kept on the device and survives restarts. Each item can be played, paused, sped up (1×, 1.5×, 2×) or deleted after a confirmation, with a progress bar.

**Video.** Play a video picked from your phone (copied and remembered), a YouTube link, a remote MP4 or an HLS stream, with custom controls (play/pause, ±10 s). A deliberately broken source shows a clear error with a Retry button instead of a blank screen.

## How it is built

- **Custom navigator** (`src/navegacion.jsx`): a simple screen stack with a spring transition, instead of React Navigation, to fully control the animation. The trade-off is no iOS swipe-back gesture.
- **Non-destructive editing**: the editor keeps a list of operations and always re-renders from the original. Undo just drops the last operation, and quality does not degrade when steps are chained.
- **File names, not paths**: AsyncStorage stores file names only, because on iOS the app container path changes after a reinstall or update.
- **YouTube in a WebView**: `expo-video` only plays direct MP4 or HLS, which YouTube does not provide, so the official embedded player is loaded with a `baseUrl` so YouTube knows where it is embedded.
- **Animations** use `useNativeDriver: true` (opacity and transform only), so they run on the native thread. Everything you can tap squashes and bounces back, with a light haptic.

## Tech stack

| Package | Version |
| --- | --- |
| expo | ~58.0 |
| react-native | 0.88 |
| expo-image-picker, expo-image-manipulator, expo-file-system, expo-audio, expo-video, expo-asset | SDK 58 |
| expo-media-library, expo-sharing, expo-document-picker, expo-haptics | SDK 58 |
| react-native-svg, react-native-webview | SDK 58 versions |
| @expo-google-fonts/fredoka | 0.4 |
| @react-native-async-storage/async-storage | SDK 58 |

Package manager: **pnpm**.

## Running it

```bash
pnpm install
pnpm start
```

Press `i` for the iOS simulator, or scan the QR code with Expo Go on an iPhone. The simulator has no camera, so photo capture needs a real device.

## Permissions

| Permission | Purpose | How it is requested |
| --- | --- | --- |
| Camera | Take a photo | `requestCameraPermissionsAsync()` on "Cámara" / "Foto" |
| Photos (read) | Pick images and videos | `requestMediaLibraryPermissionsAsync()` on "Carrete", "Subir" or "Elegir vídeo" |
| Photos (add only) | Download the edited image | `MediaLibrary.requestPermissionsAsync(true, ['photo'])` on "Descargar a Fotos" |
| Microphone | Record voice notes | `requestRecordingPermissionsAsync()` (expo-audio) when Audio opens |

Uploading audio from Files needs no permission: the user picks the file in the system picker.

## iOS notes

- Camera uses the **camera** permission and audio uses the **microphone** permission (`expo-audio`); they are never mixed.
- `allowsRecording` is only enabled while recording. Leaving it on routes playback to the earpiece at low volume.
- `playsInSilentMode: true` so audio and video are heard with the silent switch on.
- Images, recordings, audio and videos are copied to the documents folder because the cache can be cleared. File names are sanitised (spaces, accents, `%20`).
- "Download" on iOS means saving to the Photos app. WebP is not always accepted there; use Share → Save to Files instead.
- `manipulateAsync` is deprecated in SDK 58: `ImageManipulator.manipulate(...)` is used instead.
- `saveToLibraryAsync` is deprecated in SDK 58's `expo-media-library`: `Asset.create(uri)` is used instead.
- HEIC compresses better than JPEG: a 2.7 MB HEIC photo exported unchanged as JPEG 0.9 weighs 4.8 MB.

## Known limitations

- Everything is stored on the device (AsyncStorage + documents folder); uninstalling the app removes it.
- Remote video, HLS and YouTube need a connection and third-party servers. YouTube may block some embedded videos.
- Crops are centred with fixed ratios: there is no free drag-to-crop.
- WebM is not guaranteed on iOS; MP4 (H.264 + AAC) is used.
- No background playback or recording (would need a development build).

## Project structure

```text
App.jsx                       fonts, providers and animated stage
src/navegacion.jsx            screen stack + transition
src/rutas.js                  home screen sections
src/screens/                  Home, Picker, Gallery, Editor, Audio, Video
src/components/               Toque, Boton, Opciones, Aviso, Aparecer, Cabecera, Iconos, PuntoGrabando
src/context/BibliotecaContext in-app images (documents folder + AsyncStorage)
src/hooks/useElegirImagenes   permissions, camera roll and camera
src/utils/archivos.js         copy, delete, size in KB, time format
src/utils/descargar.js        save to Photos and share
src/theme.js                  cartoon colours, fonts, borders and shadows
```

## Sources and licences

- Remote video: *Big Buck Bunny* (© Blender Foundation, CC BY 3.0), sample from test-videos.co.uk.
- HLS: Apple's "bip-bop" sample stream.
- Font: Fredoka (Google Fonts, SIL Open Font License).
- Section icons: drawn in SVG for this app.
- `assets/video.mp4` (a 20 s clip with my own logo) is no longer used as a source since the redesign.
