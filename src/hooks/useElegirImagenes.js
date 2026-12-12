import { useEffect, useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { useBiblioteca } from '../context/BibliotecaContext';

// Lógica compartida por el Selector y la Galería: pedir permiso, abrir carrete/cámara
// y guardar lo elegido en la biblioteca local.
export function useElegirImagenes() {
  const { anadir } = useBiblioteca();
  const [permisos, setPermisos] = useState({ camara: 'undetermined', galeria: 'undetermined' });
  const [mensaje, setMensaje] = useState('');
  const [irAjustes, setIrAjustes] = useState(false);
  const [ocupado, setOcupado] = useState(false);

  useEffect(() => {
    (async () => {
      const camara = await ImagePicker.getCameraPermissionsAsync();
      const galeria = await ImagePicker.getMediaLibraryPermissionsAsync();
      setPermisos({ camara: camara.status, galeria: galeria.status });
    })();
  }, []);

  async function comprobarPermiso(solicitar, clave, nombre) {
    const permiso = await solicitar();
    setPermisos((p) => ({ ...p, [clave]: permiso.status }));
    if (permiso.granted) {
      setIrAjustes(false);
      return true;
    }
    setIrAjustes(!permiso.canAskAgain);
    setMensaje(
      permiso.canAskAgain
        ? `Permiso de ${nombre} denegado: no se puede continuar.`
        : `Permiso de ${nombre} denegado definitivamente. Actívalo en Ajustes.`
    );
    return false;
  }

  async function guardar(resultado, origen) {
    // `canceled` -> el usuario ha cerrado el selector: no es un error.
    if (resultado.canceled || !resultado.assets?.length) {
      setMensaje('Ninguna imagen seleccionada');
      return [];
    }
    setMensaje('');
    return anadir(resultado.assets, origen);
  }

  async function ejecutar(tarea) {
    if (ocupado) return [];
    setOcupado(true);
    try {
      return await tarea();
    } finally {
      setOcupado(false);
    }
  }

  const elegirDeCarrete = () =>
    ejecutar(async () => {
      if (!(await comprobarPermiso(ImagePicker.requestMediaLibraryPermissionsAsync, 'galeria', 'galería'))) return [];
      try {
        const resultado = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          allowsMultipleSelection: true,
          selectionLimit: 10,
          quality: 1,
        });
        return await guardar(resultado, 'carrete');
      } catch (e) {
        setMensaje(`Error de galería: ${e.message}`);
        return [];
      }
    });

  const hacerFoto = () =>
    ejecutar(async () => {
      if (!(await comprobarPermiso(ImagePicker.requestCameraPermissionsAsync, 'camara', 'cámara'))) return [];
      try {
        const resultado = await ImagePicker.launchCameraAsync({ quality: 0.9 });
        return await guardar(resultado, 'camara');
      } catch (e) {
        // El simulador no tiene cámara: llegamos aquí en vez de cerrar la app.
        setMensaje(`No se pudo abrir la cámara (¿simulador sin cámara?): ${e.message}`);
        return [];
      }
    });

  return { permisos, mensaje, irAjustes, ocupado, elegirDeCarrete, hacerFoto };
}
