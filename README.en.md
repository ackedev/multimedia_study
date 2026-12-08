# Multimedia Studio

[Versión en español](README.md)

Mobile app (React Native + Expo SDK 58, JavaScript) for Sprint 3 of UT3 (module 0489, DAM). It combines images, processing, audio and video in four tabs.

## Running it

**First**: the local video is not in the repository. Add your own MP4 (H.264 + AAC, preferably small) as `assets/video.mp4`; the app will not bundle without it. It powers the "Local" option in the Video tab.

```bash
npm install
npx expo start
```

Press `i` for the iOS simulator, or scan the QR code with Expo Go on an iPhone.

## Versions

| Package | Version |
| --- | --- |
| expo | ~58.0 |
| react-native | 0.88 |
| expo-image-picker, expo-image-manipulator, expo-file-system, expo-audio, expo-video, expo-asset | SDK 58 |
| @react-navigation/native, bottom-tabs | 7 |
| @react-native-async-storage/async-storage | SDK 58 |

## Features

| Phase | Tab | What it does | Criteria |
| --- | --- | --- | --- |
| F1 | Images | Gallery (up to 3) and camera with permissions, info card (px, type, MP, KB), permanent copy outside the cache | b, e |
| F2 | Process | Editor with instant preview (rotate, flip, 1:1 / 4:5 / 16:9 crop) and one-step export to JPEG/WebP/PNG with size in KB; format lab | c, d, e |
| F3 | Audio | Record voice notes, list with Play/Pause, 1×/1.5×/2× speed, delete | b, e, g |
| F4 | Video | Local, remote (MP4) and HLS with custom controls, events and an error state with Retry | e, g |
| F5 | Animation | (1) fade + scale of the processed image, (2) pulsing dot while recording. Both have start, end and cleanup | f |
| F6 | Quality | This README, test table, limitations | a, h |

## Development environments

- **Expo Go**: used for all development, since `expo-image-picker`, `expo-image-manipulator`, `expo-audio` and `expo-video` are bundled. Permission texts are Expo Go's, not the ones in `app.json`.
- **iOS simulator**: good for gallery, processing, video and audio playback. It has **no camera**, so photos are tested on the iPhone.
- **Physical iPhone (Expo Go)**: required for the real camera and microphone.
- **Development build**: only needed for custom permission texts from `app.json` or background playback/recording. Not required here.

## Permissions

| Permission | Purpose | How it is requested |
| --- | --- | --- |
| Camera | Take a photo | `requestCameraPermissionsAsync()` on "Take photo" |
| Photos | Pick from gallery | `requestMediaLibraryPermissionsAsync()` on "Open gallery" |
| Microphone | Record voice notes | `requestRecordingPermissionsAsync()` (expo-audio) when the Audio tab opens |

When denied, the reason is shown on screen (not only in an `Alert`), with a shortcut to Settings once the system will not ask again.

## Test table

To fill in after testing on each environment (✅ pass · ❌ fail · — n/a). See the Spanish README for the full list of cases.

## iOS notes

- Camera uses the **camera** permission and audio uses the **microphone** permission (`expo-audio`); they are never mixed.
- `allowsRecording` is only enabled while recording. Leaving it on routes playback to the earpiece at low volume.
- `playsInSilentMode: true` so audio and video are heard with the silent switch on.
- Photos and recordings are copied to the documents folder because the cache can be cleared.
- `manipulateAsync` is deprecated in SDK 58: `ImageManipulator.manipulate(...)` is used instead.

## Known limitations

- Voice notes are stored on the device (AsyncStorage + documents folder); uninstalling the app removes them.
- Remote video and HLS need a connection and third-party servers.
- WebM is not guaranteed on iOS; MP4 (H.264 + AAC) is used.
- RTP/RTCP is covered conceptually only; HLS is what the app practises.
- No background playback or recording (would need a development build).

## Sources and licences

- Local video `assets/video.mp4`: not included in the repository; everyone supplies their own.
- Remote video: *Big Buck Bunny* (© Blender Foundation, CC BY 3.0), sample from test-videos.co.uk.
- HLS: Apple's "bip-bop" sample stream.
- Icons: Ionicons (`@expo/vector-icons`, MIT).
