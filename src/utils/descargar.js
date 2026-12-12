import { Platform } from 'react-native';
import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing';

// "Descargar" en iOS = guardar en la app Fotos. Pedimos permiso SOLO de escritura (writeOnly):
// así iOS muestra el aviso de "añadir fotos", que es menos invasivo que dar acceso a todo el carrete.
export async function guardarEnFotos(uri) {
  const permiso = await MediaLibrary.requestPermissionsAsync(true, ['photo']);
  if (!permiso.granted) {
    throw new Error(
      permiso.canAskAgain
        ? 'Sin permiso para guardar en Fotos.'
        : 'Has denegado el acceso a Fotos. Actívalo en Ajustes > Privacidad > Fotos.'
    );
  }
  await MediaLibrary.Asset.create(uri);
}

// Hoja de compartir del sistema: desde aquí se puede "Guardar en Archivos", AirDrop, WhatsApp...
export async function compartir(uri, mimeType) {
  if (!(await Sharing.isAvailableAsync())) throw new Error('Compartir no está disponible en este dispositivo.');
  await Sharing.shareAsync(uri, { mimeType, dialogTitle: Platform.OS === 'android' ? 'Guardar o compartir' : undefined });
}
