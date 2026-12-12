import Svg, { Circle, Ellipse, G, Line, Path, Polygon, Rect } from 'react-native-svg';
import { colores } from '../theme';

// Emoticonos dibujados a mano en SVG (viewBox 100×100). Todos comparten el mismo estilo:
// trazo grueso de "tinta", colores planos, un brillo blanco y una carita.
const T = colores.tinta;
const trazo = { stroke: T, strokeWidth: 5, strokeLinejoin: 'round', strokeLinecap: 'round' };

function Cara({ x, y, sep = 14, boca = 'sonrisa', escala = 1 }) {
  const ojo = 3.4 * escala;
  const ancho = 8 * escala;
  return (
    <G>
      <Ellipse cx={x - sep / 2} cy={y} rx={ojo} ry={ojo * 1.25} fill={T} />
      <Ellipse cx={x + sep / 2} cy={y} rx={ojo} ry={ojo * 1.25} fill={T} />
      <Circle cx={x - sep / 2 + 1} cy={y - 1.5} r={1.1 * escala} fill="#fff" />
      <Circle cx={x + sep / 2 + 1} cy={y - 1.5} r={1.1 * escala} fill="#fff" />
      {boca === 'abierta' ? (
        <Path
          d={`M${x - ancho} ${y + 8} Q${x} ${y + 20 * escala} ${x + ancho} ${y + 8} Z`}
          fill={colores.rojo}
          {...trazo}
          strokeWidth={3.5}
        />
      ) : (
        <Path
          d={`M${x - ancho * 0.8} ${y + 8} Q${x} ${y + 15 * escala} ${x + ancho * 0.8} ${y + 8}`}
          fill="none"
          {...trazo}
          strokeWidth={3.5}
        />
      )}
      {/* mofletes */}
      <Ellipse cx={x - sep / 2 - 6} cy={y + 7} rx={3.5} ry={2.2} fill={colores.rosa} opacity={0.7} />
      <Ellipse cx={x + sep / 2 + 6} cy={y + 7} rx={3.5} ry={2.2} fill={colores.rosa} opacity={0.7} />
    </G>
  );
}

export function IconoSelector({ size = 72 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Rect x={28} y={16} width={26} height={16} rx={6} fill={colores.amarillo} {...trazo} />
      <Rect x={8} y={28} width={84} height={58} rx={18} fill={colores.rosa} {...trazo} />
      <Path d="M18 40 Q22 34 30 34" stroke="#fff" strokeWidth={4} strokeLinecap="round" fill="none" />
      <Circle cx={79} cy={41} r={5} fill={colores.amarillo} {...trazo} strokeWidth={4} />
      <Circle cx={50} cy={58} r={22} fill="#fff" {...trazo} />
      <Cara x={50} y={54} sep={13} escala={0.95} />
    </Svg>
  );
}

export function IconoGaleria({ size = 72 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Rect x={10} y={10} width={70} height={62} rx={12} fill={colores.morado} {...trazo} transform="rotate(-14 50 50)" />
      <Rect x={12} y={20} width={76} height={68} rx={14} fill={colores.amarillo} {...trazo} />
      <Rect x={21} y={29} width={58} height={50} rx={8} fill={colores.azul} {...trazo} strokeWidth={4} />
      <Circle cx={66} cy={42} r={6.5} fill={colores.naranja} {...trazo} strokeWidth={3.5} />
      <Path d="M23 77 L40 52 L53 68 L61 59 L77 77 Z" fill={colores.verde} {...trazo} strokeWidth={4} />
      <Cara x={40} y={64} sep={9} escala={0.65} />
    </Svg>
  );
}

export function IconoProcesador({ size = 72 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Rect x={8} y={50} width={52} height={13} rx={6.5} fill={colores.morado} {...trazo} transform="rotate(-45 34 56)" />
      <Rect x={10} y={50} width={14} height={13} rx={4} fill="#fff" {...trazo} strokeWidth={4} transform="rotate(-45 34 56)" />
      <Polygon
        points="64.0,10.0 70.5,27.1 88.7,28.0 74.5,39.4 79.3,57.0 64.0,47.0 48.7,57.0 53.5,39.4 39.3,28.0 57.5,27.1"
        fill={colores.amarillo}
        {...trazo}
      />
      <Cara x={64} y={32} sep={10} escala={0.7} />
      <Path d="M22 22 L22 32 M17 27 L27 27" {...trazo} strokeWidth={4} />
      <Path d="M86 70 L86 80 M81 75 L91 75" {...trazo} strokeWidth={4} />
      <Circle cx={36} cy={14} r={3} fill={colores.rosa} {...trazo} strokeWidth={2.5} />
      <Circle cx={92} cy={50} r={3} fill={colores.azul} {...trazo} strokeWidth={2.5} />
    </Svg>
  );
}

export function IconoAudio({ size = 72 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Path d="M14 34 Q8 44 14 54" fill="none" {...trazo} strokeWidth={4} />
      <Path d="M86 34 Q92 44 86 54" fill="none" {...trazo} strokeWidth={4} />
      <Path d="M24 46 Q24 74 50 74 Q76 74 76 46" fill="none" {...trazo} />
      <Line x1={50} y1={74} x2={50} y2={87} {...trazo} />
      <Line x1={34} y1={89} x2={66} y2={89} {...trazo} />
      <Rect x={32} y={8} width={36} height={56} rx={18} fill={colores.verde} {...trazo} />
      <Path d="M39 20 Q40 15 46 14" stroke="#fff" strokeWidth={4} strokeLinecap="round" fill="none" />
      <Line x1={36} y1={50} x2={64} y2={50} {...trazo} strokeWidth={3} />
      <Cara x={50} y={30} sep={12} escala={0.8} />
    </Svg>
  );
}

export function IconoVideo({ size = 72 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <G transform="rotate(-14 12 38)">
        <Rect x={12} y={22} width={76} height={15} rx={4} fill="#fff" {...trazo} />
        <Path d="M26 22 L18 37 M44 22 L36 37 M62 22 L54 37 M80 22 L72 37" {...trazo} strokeWidth={6} />
      </G>
      <Rect x={10} y={38} width={80} height={50} rx={12} fill={colores.azul} {...trazo} />
      <Path d="M18 48 Q20 44 26 44" stroke="#fff" strokeWidth={4} strokeLinecap="round" fill="none" />
      <Cara x={50} y={56} sep={18} boca="abierta" escala={0.95} />
    </Svg>
  );
}

export const ICONOS = {
  selector: IconoSelector,
  galeria: IconoGaleria,
  procesador: IconoProcesador,
  audio: IconoAudio,
  video: IconoVideo,
};
