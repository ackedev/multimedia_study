import { IconoAudio, IconoGaleria, IconoProcesador, IconoSelector, IconoVideo } from './components/Iconos';
import SelectorScreen from './screens/SelectorScreen';
import GaleriaScreen from './screens/GaleriaScreen';
import ProcesarScreen from './screens/ProcesarScreen';
import AudioScreen from './screens/AudioScreen';
import VideoScreen from './screens/VideoScreen';
import { colores } from './theme';

// Cada entrada es una tarjeta de la pantalla de inicio y una pantalla navegable.
export const RUTAS = [
  { clave: 'selector', titulo: 'Selector', descripcion: 'Cámara o carrete', color: colores.azul, Icono: IconoSelector, Pantalla: SelectorScreen },
  { clave: 'galeria', titulo: 'Galería', descripcion: 'Tus fotos guardadas', color: colores.rosa, Icono: IconoGaleria, Pantalla: GaleriaScreen },
  { clave: 'procesador', titulo: 'Procesador', descripcion: 'Gira, recorta y exporta', color: colores.verde, Icono: IconoProcesador, Pantalla: ProcesarScreen },
  { clave: 'audio', titulo: 'Audio', descripcion: 'Graba o sube audios', color: colores.amarillo, Icono: IconoAudio, Pantalla: AudioScreen },
  { clave: 'video', titulo: 'Vídeo', descripcion: 'Móvil, YouTube y streaming', color: colores.naranja, Icono: IconoVideo, Pantalla: VideoScreen },
];

export const rutaPorClave = (clave) => RUTAS.find((r) => r.clave === clave);
