import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useEvent, useEventListener } from 'expo';
import { useVideoPlayer, VideoView } from 'expo-video';
import { setAudioModeAsync } from 'expo-audio';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Boton from '../components/Boton';
import Aviso from '../components/Aviso';
import Opciones from '../components/Opciones';
import { formatoTiempo } from '../utils/archivos';
import { colores, comun } from '../theme';

// MP4 (H.264 + AAC) es el formato que funciona en iOS y Android. WebM no está garantizado en iOS.
const FUENTES = {
  local: { etiqueta: 'Local', fuente: require('../../assets/video.mp4') },
  remoto: {
    etiqueta: 'Remoto',
    fuente: { uri: 'https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/360/Big_Buck_Bunny_360_10s_1MB.mp4' },
  },
  hls: {
    etiqueta: 'HLS',
    fuente: { uri: 'https://devstreaming-cdn.apple.com/videos/streaming/examples/img_bipbop_adv_example_ts/master.m3u8' },
  },
  roto: { etiqueta: 'Rota (prueba de error)', fuente: { uri: 'https://example.invalid/no-existe.mp4' } },
};
const OPCIONES = Object.entries(FUENTES).map(([valor, f]) => ({ valor, etiqueta: f.etiqueta }));
const CLAVE_GUARDADA = 'ultimaFuenteVideo';

export default function VideoScreen() {
  const [clave, setClave] = useState(null);
  const [duracion, setDuracion] = useState(0);
  const [tiempo, setTiempo] = useState(0);
  const [finales, setFinales] = useState(0);
  const [errorCarga, setErrorCarga] = useState('');
  const [eventos, setEventos] = useState([]);

  const player = useVideoPlayer(null, (p) => {
    p.timeUpdateEventInterval = 0.5;
  });
  const { isPlaying } = useEvent(player, 'playingChange', { isPlaying: player.playing });
  const { status, error } = useEvent(player, 'statusChange', { status: player.status });

  function registrar(texto) {
    console.log('[vídeo]', texto);
    setEventos((previos) => [texto, ...previos].slice(0, 4));
  }

  useEventListener(player, 'timeUpdate', (e) => setTiempo(e.currentTime));
  useEventListener(player, 'sourceLoad', (e) => {
    setDuracion(e.duration);
    registrar(`sourceLoad (${formatoTiempo(e.duration)})`);
  });
  useEventListener(player, 'statusChange', (e) => registrar(`statusChange → ${e.status}`));
  useEventListener(player, 'playToEnd', () => {
    setFinales((n) => n + 1);
    registrar('playToEnd');
  });

  // iOS: el vídeo debe sonar aunque el interruptor de silencio esté activado y sin modo "grabación".
  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: true, allowsRecording: false }).catch(() => {});
    AsyncStorage.getItem(CLAVE_GUARDADA)
      .then((guardada) => setClave(guardada && FUENTES[guardada] ? guardada : 'local'))
      .catch(() => setClave('local'));
  }, []);

  async function cargar(claveACargar) {
    setErrorCarga('');
    setTiempo(0);
    setDuracion(0);
    try {
      await player.replaceAsync(FUENTES[claveACargar].fuente);
    } catch (e) {
      setErrorCarga(e.message);
    }
  }

  useEffect(() => {
    if (clave) cargar(clave);
  }, [clave]);

  function elegir(nueva) {
    setClave(nueva);
    AsyncStorage.setItem(CLAVE_GUARDADA, nueva).catch(() => {});
  }

  function alternar() {
    if (isPlaying) {
      player.pause();
    } else if (duracion > 0 && tiempo >= duracion - 0.5) {
      player.replay();
    } else {
      player.play();
    }
  }

  const hayError = status === 'error' || !!errorCarga;
  const detalle = error?.message || errorCarga;
  const mensajeError = `No se puede reproducir este vídeo. Comprueba la conexión o que el formato sea compatible con iOS (MP4 H.264 o HLS .m3u8).${detalle ? ` Detalle: ${detalle}` : ''}`;

  return (
    <ScrollView style={comun.pantalla} contentContainerStyle={comun.contenido}>
      <Text style={comun.titulo}>Vídeo</Text>

      <Opciones titulo="Fuente (se recuerda la última)" valor={clave} onChange={elegir} opciones={OPCIONES} />

      <VideoView player={player} nativeControls={false} contentFit="contain" style={styles.video} />

      {hayError ? (
        <>
          <Aviso texto={mensajeError} />
          <Boton texto="Reintentar" onPress={() => cargar(clave)} />
        </>
      ) : null}

      <View style={comun.tarjeta}>
        <Text style={styles.tiempo}>{formatoTiempo(tiempo)} / {formatoTiempo(duracion)}</Text>
        <Text style={comun.apagado}>
          Estado: {status} · {isPlaying ? 'reproduciendo' : 'en pausa'} · finales: {finales}
        </Text>
        <View style={comun.fila}>
          <Boton secundario texto="−10 s" onPress={() => player.seekBy(-10)} disabled={hayError} />
          <Boton texto={isPlaying ? 'Pausa' : 'Reproducir'} onPress={alternar} disabled={hayError || status === 'loading'} />
          <Boton secundario texto="+10 s" onPress={() => player.seekBy(10)} disabled={hayError} />
        </View>
      </View>

      <View style={comun.tarjeta}>
        <Text style={comun.subtitulo}>Últimos eventos</Text>
        {eventos.length === 0 ? <Text style={comun.apagado}>—</Text> : null}
        {eventos.map((e, i) => (
          <Text key={`${i}-${e}`} style={comun.apagado}>{e}</Text>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  video: { width: '100%', aspectRatio: 16 / 9, backgroundColor: '#000', borderRadius: 10 },
  tiempo: { fontSize: 22, fontWeight: '700', color: colores.texto, fontVariant: ['tabular-nums'] },
});
