import { useEffect, useRef, useState } from 'react';
import { Alert, Animated, AppState, Easing, Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as DocumentPicker from 'expo-document-picker';
import {
  RecordingPresets,
  getRecordingPermissionsAsync,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import Aparecer from '../components/Aparecer';
import Aviso from '../components/Aviso';
import Boton from '../components/Boton';
import Opciones from '../components/Opciones';
import PuntoGrabando from '../components/PuntoGrabando';
import Toque from '../components/Toque';
import { borrarArchivo, formatoTiempo, guardarCopia, uriEnDocumentos } from '../utils/archivos';
import { borde, colores, comun, fuentes, sombra } from '../theme';

const CLAVE_NOTAS = 'notasDeVoz';
const VELOCIDADES = [
  { valor: 1, etiqueta: '1×' },
  { valor: 1.5, etiqueta: '1,5×' },
  { valor: 2, etiqueta: '2×' },
];
const COLORES_NOTA = [colores.azul, colores.rosa, colores.verde, colores.naranja, colores.morado];

function NotaItem({ nota, indice, bloqueada, onBorrar }) {
  const reproductor = useAudioPlayer(nota.uri);
  const estado = useAudioPlayerStatus(reproductor);
  const [velocidad, setVelocidad] = useState(1);
  const duracion = estado.duration || nota.duracion || 0;
  const avance = duracion > 0 ? Math.min(1, estado.currentTime / duracion) : 0;

  function alternar() {
    if (estado.playing) {
      reproductor.pause();
      return;
    }
    if (estado.didJustFinish || (estado.duration > 0 && estado.currentTime >= estado.duration)) {
      reproductor.seekTo(0);
    }
    reproductor.play();
  }

  function cambiarVelocidad(v) {
    setVelocidad(v);
    reproductor.setPlaybackRate(v);
  }

  const color = COLORES_NOTA[nota.numero % COLORES_NOTA.length];

  return (
    <Aparecer disparador={nota.id} retraso={Math.min(indice, 4) * 80} nombre={`nota ${nota.id}`} style={comun.tarjeta}>
      <View style={styles.cabeceraNota}>
        <Toque
          onPress={alternar}
          disabled={bloqueada || !estado.isLoaded}
          hundir={0.8}
          style={[styles.play, { backgroundColor: color }]}
          accessibilityLabel={estado.playing ? 'Pausa' : 'Reproducir'}
        >
          <Text style={styles.playIcono}>{estado.playing ? '❚❚' : '▶'}</Text>
        </Toque>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={comun.subtitulo} numberOfLines={1}>
            {nota.origen === 'archivo' ? '📁' : '🎙️'} {nota.titulo}
          </Text>
          <Text style={comun.apagado}>
            {formatoTiempo(estado.currentTime)} / {formatoTiempo(duracion)}
          </Text>
        </View>
        <Toque onPress={() => onBorrar(nota)} disabled={bloqueada} hundir={0.8} style={styles.borrar} accessibilityLabel="Borrar">
          <Text style={{ fontSize: 18 }}>🗑️</Text>
        </Toque>
      </View>
      <View style={styles.barra}>
        <View style={[styles.relleno, { width: `${avance * 100}%`, backgroundColor: color }]} />
      </View>
      <Opciones valor={velocidad} onChange={cambiarVelocidad} opciones={VELOCIDADES} disabled={bloqueada} color={color} />
    </Aparecer>
  );
}

// Botón de grabar gigante con un anillo que se expande mientras graba.
function BotonGrabar({ grabando, onPress, disabled }) {
  const onda = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!grabando) return undefined;
    const bucle = Animated.loop(
      Animated.timing(onda, { toValue: 1, duration: 1100, easing: Easing.out(Easing.quad), useNativeDriver: true })
    );
    bucle.start();
    return () => {
      bucle.stop();
      onda.setValue(0);
    };
  }, [grabando]);

  return (
    <View style={styles.grabarZona}>
      {grabando ? (
        <Animated.View
          style={[
            styles.anillo,
            {
              opacity: onda.interpolate({ inputRange: [0, 1], outputRange: [0.7, 0] }),
              transform: [{ scale: onda.interpolate({ inputRange: [0, 1], outputRange: [1, 1.7] }) }],
            },
          ]}
        />
      ) : null}
      <Toque onPress={onPress} disabled={disabled} hundir={0.85} style={styles.grabar} accessibilityLabel={grabando ? 'Parar' : 'Grabar'}>
        <View style={grabando ? styles.cuadrado : styles.circulo} />
      </Toque>
    </View>
  );
}

export default function AudioScreen() {
  const grabadora = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const estadoGrabadora = useAudioRecorderState(grabadora);
  const [permiso, setPermiso] = useState(null);
  const [notas, setNotas] = useState([]);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState('');
  const [cargadas, setCargadas] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const bruto = await AsyncStorage.getItem(CLAVE_NOTAS);
        const lista = bruto ? JSON.parse(bruto) : [];
        const vivas = lista
          .map((n) => ({
            ...n,
            titulo: n.titulo ?? `Nota ${n.numero}`, // notas antiguas no tenían título
            origen: n.origen ?? 'grabacion',
            uri: uriEnDocumentos(n.nombre),
          }))
          .filter((n) => n.uri);
        setNotas(vivas);
      } catch (e) {
        setError(`No se pudieron recuperar los audios guardados: ${e.message}`);
      } finally {
        setCargadas(true);
      }
    })();
  }, []);

  useEffect(() => {
    if (!cargadas) return;
    const resumen = notas.map(({ uri, ...n }) => ({ ...n, nombre: uri.split('/').pop() }));
    AsyncStorage.setItem(CLAVE_NOTAS, JSON.stringify(resumen)).catch(() => {});
  }, [notas, cargadas]);

  useEffect(() => {
    let vivo = true;
    (async () => {
      const respuesta = await requestRecordingPermissionsAsync();
      if (vivo) setPermiso(respuesta);
    })();
    const suscripcion = AppState.addEventListener('change', async (estado) => {
      if (estado === 'active') {
        const respuesta = await getRecordingPermissionsAsync();
        if (vivo) setPermiso(respuesta);
      }
    });
    return () => {
      vivo = false;
      suscripcion.remove();
    };
  }, []);

  const concedido = permiso?.granted === true;
  const grabando = estadoGrabadora.isRecording;

  function anadirNotas(nuevas) {
    setNotas((previas) => {
      let numero = previas.reduce((max, n) => Math.max(max, n.numero), 0);
      return [...nuevas.map((n) => ({ ...n, numero: ++numero })).reverse(), ...previas];
    });
  }

  async function iniciar() {
    if (ocupado || grabando || !concedido) return;
    setOcupado(true);
    setError('');
    try {
      // iOS: allowsRecording SOLO mientras se graba; si se queda activo, el audio sale por el auricular.
      await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: true });
      await grabadora.prepareToRecordAsync();
      grabadora.record();
    } catch (e) {
      setError(`No se puede grabar: ${e.message}`);
    } finally {
      setOcupado(false);
    }
  }

  async function parar() {
    if (ocupado || !grabando) return;
    setOcupado(true);
    try {
      const duracion = estadoGrabadora.durationMillis / 1000;
      await grabadora.stop();
      await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: false });
      const uriCache = grabadora.uri;
      if (!uriCache) throw new Error('la grabadora no ha devuelto fichero');
      let uri = uriCache;
      try {
        uri = await guardarCopia(uriCache, 'nota');
        borrarArchivo(uriCache);
      } catch {
        // si falla la copia, nos quedamos con el fichero de la caché
      }
      const numero = notas.reduce((max, n) => Math.max(max, n.numero), 0) + 1;
      anadirNotas([{ id: String(Date.now()), uri, duracion, titulo: `Nota ${numero}`, origen: 'grabacion' }]);
    } catch (e) {
      setError(`No se pudo guardar la nota: ${e.message}`);
    } finally {
      setOcupado(false);
    }
  }

  // Subir audios desde la app Archivos (iCloud Drive, descargas, etc.)
  async function subirArchivo() {
    if (ocupado || grabando) return;
    setError('');
    try {
      const resultado = await DocumentPicker.getDocumentAsync({ type: 'audio/*', multiple: true, copyToCacheDirectory: true });
      if (resultado.canceled) return;
      setOcupado(true);
      const nuevas = [];
      for (const [i, asset] of resultado.assets.entries()) {
        const uri = await guardarCopia(asset.uri, 'audio');
        nuevas.push({
          id: `${Date.now()}-${i}`,
          uri,
          duracion: 0, // la sabremos cuando el reproductor cargue el fichero
          titulo: asset.name.replace(/\.[^.]+$/, ''),
          origen: 'archivo',
        });
      }
      anadirNotas(nuevas);
    } catch (e) {
      setError(`No se pudo añadir el audio: ${e.message}`);
    } finally {
      setOcupado(false);
    }
  }

  function borrar(nota) {
    setNotas((previas) => previas.filter((n) => n.id !== nota.id));
    borrarArchivo(nota.uri);
  }

  function confirmarBorrado(nota) {
    Alert.alert(`¿Borrar "${nota.titulo}"?`, 'Se eliminará el audio y no se podrá recuperar.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Borrar', style: 'destructive', onPress: () => borrar(nota) },
    ]);
  }

  return (
    <ScrollView style={comun.pantalla} contentContainerStyle={comun.contenido}>
      <View style={[comun.tarjeta, styles.panel]}>
        <BotonGrabar grabando={grabando} onPress={grabando ? parar : iniciar} disabled={ocupado || (!grabando && !concedido)} />
        <View style={comun.fila}>
          <PuntoGrabando activo={grabando} />
          <Text style={styles.contador}>{formatoTiempo(estadoGrabadora.durationMillis / 1000)}</Text>
        </View>
        <Text style={comun.apagado}>{grabando ? '¡Grabando! Toca para parar' : 'Toca el botón rojo para grabar'}</Text>
      </View>

      <Boton texto="Subir audio desde Archivos" emoji="📁" color={colores.azul} onPress={subirArchivo} disabled={ocupado || grabando} />

      {permiso && !concedido ? (
        <>
          <Aviso
            texto={
              permiso.canAskAgain
                ? 'Sin permiso de micrófono no se puede grabar (pero sí subir audios).'
                : 'Has denegado el micrófono. Actívalo en Ajustes para poder grabar.'
            }
          />
          {permiso.canAskAgain ? (
            <Boton secundario texto="Pedir permiso" emoji="🎙️" onPress={async () => setPermiso(await requestRecordingPermissionsAsync())} />
          ) : (
            <Boton secundario texto="Abrir Ajustes" emoji="⚙️" onPress={() => Linking.openSettings()} />
          )}
        </>
      ) : null}
      <Aviso texto={error} />

      {notas.length === 0 && cargadas ? (
        <Aviso tipo="info" texto="Aún no hay audios. Graba uno o súbelo desde Archivos." />
      ) : null}
      {notas.map((nota, i) => (
        <NotaItem key={nota.id} nota={nota} indice={i} bloqueada={grabando} onBorrar={confirmarBorrado} />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  panel: { alignItems: 'center', gap: 12, paddingVertical: 20 },
  contador: { fontSize: 34, fontFamily: fuentes.titulo, color: colores.texto, fontVariant: ['tabular-nums'] },
  grabarZona: { width: 130, height: 130, alignItems: 'center', justifyContent: 'center' },
  anillo: { position: 'absolute', width: 110, height: 110, borderRadius: 55, backgroundColor: colores.rojo },
  grabar: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: colores.rojo,
    alignItems: 'center',
    justifyContent: 'center',
    ...borde,
    borderWidth: 4,
    ...sombra(4, 6),
  },
  circulo: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#fff', borderWidth: 3, borderColor: colores.tinta },
  cuadrado: { width: 38, height: 38, borderRadius: 8, backgroundColor: '#fff', borderWidth: 3, borderColor: colores.tinta },
  cabeceraNota: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  play: { width: 54, height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center', ...borde, ...sombra(2, 3) },
  playIcono: { fontSize: 20, color: colores.tinta, fontFamily: fuentes.titulo },
  borrar: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', backgroundColor: colores.suave, borderWidth: 2.5, borderColor: colores.tinta },
  barra: { height: 12, borderRadius: 6, backgroundColor: colores.suave, borderWidth: 2, borderColor: colores.tinta, overflow: 'hidden' },
  relleno: { height: '100%' },
});
