import { useEffect, useState } from 'react';
import { Alert, AppState, Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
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
import Boton from '../components/Boton';
import Aviso from '../components/Aviso';
import FadeScale from '../components/FadeScale';
import Opciones from '../components/Opciones';
import PuntoGrabando from '../components/PuntoGrabando';
import { borrarArchivo, formatoTiempo, guardarCopia, uriEnDocumentos } from '../utils/archivos';
import { colores, comun } from '../theme';

const CLAVE_NOTAS = 'notasDeVoz';

const VELOCIDADES = [
  { valor: 1, etiqueta: '1×' },
  { valor: 1.5, etiqueta: '1,5×' },
  { valor: 2, etiqueta: '2×' },
];

function NotaItem({ nota, indice, bloqueada, onBorrar }) {
  const reproductor = useAudioPlayer(nota.uri);
  const estado = useAudioPlayerStatus(reproductor);
  const [velocidad, setVelocidad] = useState(1);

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

  return (
    
    <FadeScale disparador={nota.id} retraso={Math.min(indice, 4) * 80} nombre={`nota ${nota.id}`} style={comun.tarjeta}>
      <View style={comun.fila}>
        <Text style={comun.subtitulo}>Nota {nota.numero}</Text>
        <Text style={comun.apagado}>
          {formatoTiempo(estado.currentTime)} / {formatoTiempo(estado.duration || nota.duracion)}
        </Text>
      </View>
      <View style={comun.fila}>
        <Boton texto={estado.playing ? 'Pausa' : 'Reproducir'} onPress={alternar} disabled={bloqueada || !estado.isLoaded} />
        <Boton secundario texto="Borrar" onPress={() => onBorrar(nota)} disabled={bloqueada} />
      </View>
      <Opciones valor={velocidad} onChange={cambiarVelocidad} opciones={VELOCIDADES} disabled={bloqueada} />
    </FadeScale>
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
          .map((n) => ({ id: n.id, numero: n.numero, duracion: n.duracion, uri: uriEnDocumentos(n.nombre) }))
          .filter((n) => n.uri);
        setNotas(vivas);
      } catch (e) {
        setError(`No se pudieron recuperar las notas guardadas: ${e.message}`);
      } finally {
        setCargadas(true);
      }
    })();
  }, []);

  useEffect(() => {
    if (!cargadas) return;
    const resumen = notas.map((n) => ({
      id: n.id,
      numero: n.numero,
      duracion: n.duracion,
      nombre: n.uri.split('/').pop(),
    }));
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

  async function iniciar() {
    if (ocupado || grabando || !concedido) return;
    setOcupado(true);
    setError('');
    try {
      // iOS: allowsRecording solo mientras se graba; si se deja activo, la reproducción sale por el auricular y muy baja.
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
        // si falla la copia, nos quedamos con el fichero de caché
      }
      setNotas((previas) => [
        { id: String(Date.now()), numero: previas.length ? previas[0].numero + 1 : 1, uri, duracion },
        ...previas,
      ]);
    } catch (e) {
      setError(`No se pudo guardar la nota: ${e.message}`);
    } finally {
      setOcupado(false);
    }
  }

  function borrar(nota) {
    setNotas((previas) => previas.filter((n) => n.id !== nota.id));
    borrarArchivo(nota.uri);
  }

  function confirmarBorrado(nota) {
    Alert.alert(`¿Borrar la nota ${nota.numero}?`, 'Se eliminará el audio y no se podrá recuperar.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Borrar', style: 'destructive', onPress: () => borrar(nota) },
    ]);
  }

  return (
    <ScrollView style={comun.pantalla} contentContainerStyle={comun.contenido}>
      <Text style={comun.titulo}>Notas de voz</Text>

      <View style={[comun.tarjeta, styles.panel]}>
        <View style={comun.fila}>
          <PuntoGrabando activo={grabando} />
          <Text style={styles.contador}>{formatoTiempo(estadoGrabadora.durationMillis / 1000)}</Text>
          <Text style={comun.apagado}>{grabando ? 'Grabando…' : 'Listo'}</Text>
        </View>
        {grabando ? (
          <Boton texto="Parar" onPress={parar} disabled={ocupado} />
        ) : (
          <Boton texto="Grabar" onPress={iniciar} disabled={!concedido || ocupado} />
        )}
      </View>

      {permiso && !concedido ? (
        <>
          <Aviso
            texto={
              permiso.canAskAgain
                ? 'Sin permiso de micrófono no se puede grabar. Acepta el permiso para activar el botón Grabar.'
                : 'Has denegado el micrófono. Actívalo en Ajustes para poder grabar.'
            }
          />
          {permiso.canAskAgain ? (
            <Boton secundario texto="Pedir permiso" onPress={async () => setPermiso(await requestRecordingPermissionsAsync())} />
          ) : (
            <Boton secundario texto="Abrir Ajustes" onPress={() => Linking.openSettings()} />
          )}
        </>
      ) : null}
      <Aviso texto={error} />

      {notas.length === 0 ? <Text style={comun.apagado}>Aún no hay notas. Pulsa Grabar.</Text> : null}
      {notas.map((nota, i) => (
        <NotaItem key={nota.id} nota={nota} indice={i} bloqueada={grabando} onBorrar={confirmarBorrado} />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  panel: { gap: 12 },
  contador: { fontSize: 28, fontWeight: '700', color: colores.texto, fontVariant: ['tabular-nums'] },
});
