import { useEffect, useState } from 'react';
import { Linking, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useEvent, useEventListener } from 'expo';
import { useVideoPlayer, VideoView } from 'expo-video';
import { setAudioModeAsync } from 'expo-audio';
import * as ImagePicker from 'expo-image-picker';
import { WebView } from 'react-native-webview';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Aparecer from '../components/Aparecer';
import Aviso from '../components/Aviso';
import Boton from '../components/Boton';
import Opciones from '../components/Opciones';
import { IconoVideo } from '../components/Iconos';
import { borrarArchivo, formatoTiempo, guardarCopia, uriEnDocumentos } from '../utils/archivos';
import { borde, colores, comun, fuentes, sombra } from '../theme';

// MP4 (H.264 + AAC) y HLS son lo que reproduce iOS de forma nativa.
const FUENTES_FIJAS = {
  remoto: { uri: 'https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/360/Big_Buck_Bunny_360_10s_1MB.mp4' },
  hls: { uri: 'https://devstreaming-cdn.apple.com/videos/streaming/examples/img_bipbop_adv_example_ts/master.m3u8' },
  roto: { uri: 'https://example.invalid/no-existe.mp4' },
};
const OPCIONES = [
  { valor: 'movil', etiqueta: '📱 Del móvil' },
  { valor: 'youtube', etiqueta: '▶️ YouTube' },
  { valor: 'remoto', etiqueta: '🌐 Remoto' },
  { valor: 'hls', etiqueta: '📡 HLS' },
  { valor: 'roto', etiqueta: '💥 Rota' },
];
const CLAVE_FUENTE = 'ultimaFuenteVideo';
const CLAVE_MOVIL = 'videoDelMovil';
const CLAVE_YOUTUBE = 'ultimaUrlYoutube';

// Acepta youtu.be/ID, watch?v=ID, shorts/ID, embed/ID, live/ID o el ID suelto (11 caracteres).
export function idDeYoutube(texto) {
  const limpio = texto.trim();
  const m = limpio.match(
    /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/|v\/))([A-Za-z0-9_-]{11})/
  );
  if (m) return m[1];
  return /^[A-Za-z0-9_-]{11}$/.test(limpio) ? limpio : null;
}

// expo-video NO puede reproducir YouTube (no da un MP4/HLS directo), así que usamos su
// reproductor oficial "embed" dentro de un WebView. YouTube exige saber desde dónde se
// incrusta: por eso cargamos el HTML con un baseUrl (se envía como Referer).
function htmlYoutube(id) {
  return `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">
<style>html,body{margin:0;height:100%;background:#000}iframe{position:absolute;inset:0;width:100%;height:100%;border:0}</style>
</head><body><iframe src="https://www.youtube-nocookie.com/embed/${id}?playsinline=1&rel=0"
allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen
referrerpolicy="strict-origin-when-cross-origin"></iframe></body></html>`;
}

function Youtube() {
  const [texto, setTexto] = useState('');
  const [id, setId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    AsyncStorage.getItem(CLAVE_YOUTUBE).then((url) => {
      if (url) {
        setTexto(url);
        setId(idDeYoutube(url));
      }
    });
  }, []);

  function ver() {
    const nuevo = idDeYoutube(texto);
    if (!nuevo) {
      setError('Eso no parece un enlace de YouTube. Prueba con algo como https://youtu.be/xxxxxxxxxxx');
      return;
    }
    setError('');
    setId(nuevo);
    AsyncStorage.setItem(CLAVE_YOUTUBE, texto.trim()).catch(() => {});
  }

  return (
    <>
      <View style={[comun.tarjeta, { gap: 10 }]}>
        <Text style={comun.subtitulo}>Pega un enlace de YouTube</Text>
        <TextInput
          value={texto}
          onChangeText={setTexto}
          onSubmitEditing={ver}
          placeholder="https://www.youtube.com/watch?v=…"
          placeholderTextColor={colores.apagado}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
          returnKeyType="go"
          style={styles.entrada}
        />
        <View style={comun.fila}>
          <Boton texto="Ver" emoji="▶️" color={colores.rojo} onPress={ver} />
          {id ? (
            <Boton secundario texto="Abrir en YouTube" onPress={() => Linking.openURL(`https://www.youtube.com/watch?v=${id}`)} />
          ) : null}
        </View>
      </View>
      <Aviso texto={error} />
      {id ? (
        <Aparecer disparador={id} style={styles.marco}>
          <View style={styles.recorte}>
            <WebView
              key={id}
              source={{ html: htmlYoutube(id), baseUrl: 'https://estudio-multimedia.app' }}
              originWhitelist={['*']}
              allowsInlineMediaPlayback
              allowsFullscreenVideo
              style={styles.video}
            />
          </View>
        </Aparecer>
      ) : null}
    </>
  );
}

export default function VideoScreen() {
  const [clave, setClave] = useState(null);
  const [videoMovil, setVideoMovil] = useState(null); // uri del vídeo copiado a documentos
  const [duracion, setDuracion] = useState(0);
  const [tiempo, setTiempo] = useState(0);
  const [finales, setFinales] = useState(0);
  const [errorCarga, setErrorCarga] = useState('');
  const [aviso, setAviso] = useState('');

  const player = useVideoPlayer(null, (p) => {
    p.timeUpdateEventInterval = 0.5;
  });
  const { isPlaying } = useEvent(player, 'playingChange', { isPlaying: player.playing });
  const { status, error } = useEvent(player, 'statusChange', { status: player.status });

  useEventListener(player, 'timeUpdate', (e) => setTiempo(e.currentTime));
  useEventListener(player, 'sourceLoad', (e) => setDuracion(e.duration));
  useEventListener(player, 'playToEnd', () => setFinales((n) => n + 1));

  // iOS: el vídeo debe sonar aunque el interruptor de silencio esté activado.
  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: true, allowsRecording: false }).catch(() => {});
    (async () => {
      const [guardada, nombreMovil] = await Promise.all([
        AsyncStorage.getItem(CLAVE_FUENTE).catch(() => null),
        AsyncStorage.getItem(CLAVE_MOVIL).catch(() => null),
      ]);
      if (nombreMovil) setVideoMovil(uriEnDocumentos(nombreMovil));
      setClave(OPCIONES.some((o) => o.valor === guardada) ? guardada : 'movil');
    })();
  }, []);

  function fuenteDe(c) {
    if (c === 'movil') return videoMovil ? { uri: videoMovil } : null;
    return FUENTES_FIJAS[c] ?? null;
  }

  async function cargar(c) {
    setErrorCarga('');
    setTiempo(0);
    setDuracion(0);
    try {
      await player.replaceAsync(fuenteDe(c));
    } catch (e) {
      setErrorCarga(e.message);
    }
  }

  useEffect(() => {
    if (!clave) return;
    if (clave === 'youtube') {
      player.pause();
      return;
    }
    cargar(clave);
  }, [clave, videoMovil]);

  function elegir(nueva) {
    setClave(nueva);
    setAviso('');
    AsyncStorage.setItem(CLAVE_FUENTE, nueva).catch(() => {});
  }

  async function elegirDelMovil() {
    setAviso('');
    const permiso = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permiso.granted) {
      setAviso(permiso.canAskAgain ? 'Sin permiso de fotos no puedo ver tus vídeos.' : 'Permiso denegado: actívalo en Ajustes.');
      return;
    }
    try {
      const resultado = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['videos'], quality: 1 });
      if (resultado.canceled || !resultado.assets?.[0]) return;
      // Lo copiamos a documentos para que siga ahí la próxima vez que abras la app.
      const uri = await guardarCopia(resultado.assets[0].uri, 'video');
      if (videoMovil) borrarArchivo(videoMovil);
      await AsyncStorage.setItem(CLAVE_MOVIL, uri.split('/').pop());
      setVideoMovil(uri);
    } catch (e) {
      setAviso(`No se pudo cargar el vídeo: ${e.message}`);
    }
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

  const esYoutube = clave === 'youtube';
  const sinVideoMovil = clave === 'movil' && !videoMovil;
  const hayError = !sinVideoMovil && (status === 'error' || !!errorCarga);
  const detalle = error?.message || errorCarga;
  const mensajeError = `No se puede reproducir este vídeo. Comprueba la conexión o que el formato sea compatible con iOS (MP4 H.264 o HLS .m3u8).${detalle ? ` Detalle: ${detalle}` : ''}`;

  return (
    <ScrollView style={comun.pantalla} contentContainerStyle={comun.contenido} keyboardShouldPersistTaps="handled">
      <Opciones titulo="Fuente (se recuerda la última)" valor={clave} onChange={elegir} opciones={OPCIONES} color={colores.naranja} />

      {esYoutube ? (
        <Youtube />
      ) : (
        <>
          {clave === 'movil' ? (
            <Boton
              texto={videoMovil ? 'Elegir otro vídeo' : 'Elegir vídeo del móvil'}
              emoji="📱"
              color={colores.azul}
              onPress={elegirDelMovil}
            />
          ) : null}
          <Aviso texto={aviso} />

          {sinVideoMovil ? (
            <Aparecer style={styles.vacio}>
              <IconoVideo size={110} />
              <Text style={comun.subtitulo}>Elige un vídeo de tu carrete</Text>
              <Text style={comun.apagado}>Se guarda una copia dentro de la app.</Text>
            </Aparecer>
          ) : (
            <Aparecer disparador={clave} style={styles.marco}>
              <View style={styles.recorte}>
                <VideoView player={player} nativeControls={false} contentFit="contain" style={styles.video} />
              </View>
            </Aparecer>
          )}

          {hayError ? (
            <>
              <Aviso texto={mensajeError} />
              <Boton texto="Reintentar" emoji="🔁" onPress={() => cargar(clave)} />
            </>
          ) : null}

          {!sinVideoMovil ? (
            <View style={comun.tarjeta}>
              <Text style={styles.tiempo}>
                {formatoTiempo(tiempo)} / {formatoTiempo(duracion)}
              </Text>
              <Text style={comun.apagado}>
                Estado: {status} · {isPlaying ? 'reproduciendo' : 'en pausa'} · finales: {finales}
              </Text>
              <View style={[comun.fila, { justifyContent: 'center' }]}>
                <Boton secundario texto="−10 s" onPress={() => player.seekBy(-10)} disabled={hayError} />
                <Boton
                  texto={isPlaying ? 'Pausa' : 'Play'}
                  emoji={isPlaying ? '⏸' : '▶️'}
                  color={colores.naranja}
                  onPress={alternar}
                  disabled={hayError || status === 'loading'}
                />
                <Boton secundario texto="+10 s" onPress={() => player.seekBy(10)} disabled={hayError} />
              </View>
            </View>
          ) : null}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // El borde/sombra van fuera y el recorte (overflow hidden) dentro, para que la sombra no se corte.
  marco: { borderRadius: 22, backgroundColor: '#000', ...borde, ...sombra(5, 6) },
  recorte: { borderRadius: 19, overflow: 'hidden' },
  video: { width: '100%', aspectRatio: 16 / 9, backgroundColor: '#000' },
  tiempo: { fontSize: 26, fontFamily: fuentes.titulo, color: colores.texto, fontVariant: ['tabular-nums'], textAlign: 'center' },
  vacio: { alignItems: 'center', gap: 8, paddingVertical: 20 },
  entrada: {
    minHeight: 48,
    paddingHorizontal: 14,
    borderRadius: 16,
    backgroundColor: colores.fondo,
    fontSize: 15,
    fontFamily: fuentes.medio,
    color: colores.tinta,
    borderWidth: 2.5,
    borderColor: colores.tinta,
  },
});
