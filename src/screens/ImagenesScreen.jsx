import { useCallback, useState } from 'react';
import { Alert, Image, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import Boton from '../components/Boton';
import Aviso from '../components/Aviso';
import { useImagen } from '../context/ImagenContext';
import { guardarCopia, midaEnKB } from '../utils/archivos';
import { colores, comun } from '../theme';

const TEXTO_PERMISO = {
  granted: 'concedido',
  denied: 'denegado',
  undetermined: 'sin pedir',
};

export default function ImagenesScreen() {
  const { original, setOriginal } = useImagen();
  const [imagenes, setImagenes] = useState([]);
  const [mensaje, setMensaje] = useState('');
  const [permisoCamara, setPermisoCamara] = useState('undetermined');
  const [permisoGaleria, setPermisoGaleria] = useState('undetermined');
  const [irAjustes, setIrAjustes] = useState(false);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const camara = await ImagePicker.getCameraPermissionsAsync();
        const galeria = await ImagePicker.getMediaLibraryPermissionsAsync();
        setPermisoCamara(camara.status);
        setPermisoGaleria(galeria.status);
      })();
    }, [])
  );

  function mostrarResultado(resultado) {
    // `canceled` NO es un error: el usuario cerró el selector.
    if (resultado.canceled || !resultado.assets?.[0]) {
      setImagenes([]);
      setMensaje('Ninguna imagen seleccionada');
      return;
    }
    setImagenes(resultado.assets);
    setOriginal(resultado.assets[0]);
    setMensaje('');
  }

  async function comprobarPermiso(solicitar, fijar, nombre) {
    const permiso = await solicitar();
    fijar(permiso.status);
    if (permiso.granted) {
      setIrAjustes(false);
      return true;
    }
    setImagenes([]);
    setIrAjustes(!permiso.canAskAgain);
    setMensaje(
      permiso.canAskAgain
        ? `Permiso de ${nombre} denegado: no se puede continuar.`
        : `Permiso de ${nombre} denegado definitivamente. Actívalo en Ajustes.`
    );
    return false;
  }

  async function elegirDeGaleria() {
    const ok = await comprobarPermiso(
      ImagePicker.requestMediaLibraryPermissionsAsync,
      setPermisoGaleria,
      'galería'
    );
    if (!ok) return;
    try {
      const resultado = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: true,
        selectionLimit: 3,
        quality: 1,
      });
      mostrarResultado(resultado);
    } catch (error) {
      setImagenes([]);
      setMensaje(`Error de galería: ${error.message}`);
    }
  }

  async function hacerFoto() {
    // Cámara: requestCameraPermissionsAsync (NO el permiso de micrófono ni el de galería).
    const ok = await comprobarPermiso(
      ImagePicker.requestCameraPermissionsAsync,
      setPermisoCamara,
      'cámara'
    );
    if (!ok) return;
    try {
      const resultado = await ImagePicker.launchCameraAsync({ quality: 0.8 });
      mostrarResultado(resultado);
    } catch (error) {
      // Si la cámara no está disponible, el error llega aquí en vez de cerrar la app.
      setImagenes([]);
      setMensaje(`No se pudo abrir la cámara (¿simulador sin cámara?): ${error.message}`);
    }
  }

  async function conservarCopia(imagen) {
    try {
      const nuevaUri = await guardarCopia(imagen.uri, 'imagen');
      Alert.alert('Copia guardada', 'Se ha copiado a la carpeta de documentos, fuera de la caché.');
      console.log('[archivos] copia permanente:', nuevaUri);
    } catch (error) {
      setMensaje(`No se pudo copiar el fichero: ${error.message}`);
    }
  }

  return (
    <ScrollView style={comun.pantalla} contentContainerStyle={comun.contenido}>
      <Text style={comun.titulo}>Imágenes</Text>
      <Text style={comun.apagado}>
        Cámara: {TEXTO_PERMISO[permisoCamara] ?? permisoCamara} · Galería:{' '}
        {TEXTO_PERMISO[permisoGaleria] ?? permisoGaleria}
      </Text>

      <View style={comun.fila}>
        <Boton texto="Abrir galería" onPress={elegirDeGaleria} />
        <Boton texto="Hacer foto" onPress={hacerFoto} />
      </View>

      {imagenes.length === 0 ? (
        <Aviso texto={mensaje || 'Elige una imagen o haz una foto.'} tipo={mensaje ? 'error' : 'info'} />
      ) : null}
      {irAjustes ? <Boton secundario texto="Abrir Ajustes" onPress={() => Linking.openSettings()} /> : null}

      {imagenes.length > 0 ? <Text style={comun.apagado}>Toca una imagen para usarla en "Procesar".</Text> : null}
      <View style={styles.fila}>
        {imagenes.map((imagen) => {
          const kb = imagen.fileSize ? Math.round(imagen.fileSize / 1024) : midaEnKB(imagen.uri);
          const seleccionada = original?.uri === imagen.uri;
          return (
            <Pressable
              key={imagen.uri}
              onPress={() => setOriginal(imagen)}
              style={[styles.tarjeta, seleccionada && styles.seleccionada]}
            >
              <Image source={{ uri: imagen.uri }} style={styles.imagen} />
              <View style={styles.ficha}>
                <Text style={styles.dato}>{imagen.width} × {imagen.height} px</Text>
                <Text style={styles.dato}>{imagen.mimeType ?? 'tipo desconocido'}</Text>
                <Text style={styles.dato}>{((imagen.width * imagen.height) / 1_000_000).toFixed(2)} MP</Text>
                <Text style={styles.dato}>{kb != null ? `${kb} KB` : 'tamaño n/d'}</Text>
              </View>
              <Boton secundario texto="Guardar copia" onPress={() => conservarCopia(imagen)} />
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fila: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  tarjeta: { flexGrow: 1, flexBasis: '30%', gap: 6, padding: 6, borderRadius: 10, backgroundColor: '#fff' },
  seleccionada: { borderWidth: 2, borderColor: colores.principal },
  imagen: { width: '100%', aspectRatio: 1, borderRadius: 8 },
  ficha: { padding: 6, borderRadius: 8, backgroundColor: colores.suave },
  dato: { fontSize: 11, color: colores.principal },
});
