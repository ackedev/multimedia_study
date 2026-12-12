import { StyleSheet } from 'react-native';

// Paleta cartoon: colores saturados + "tinta" oscura para bordes y sombras duras.
export const colores = {
  tinta: '#2b1b3d',
  fondo: '#fff4dc',
  tarjeta: '#ffffff',
  suave: '#ffe8b8',
  texto: '#2b1b3d',
  apagado: '#6e5a80',
  amarillo: '#ffd23f',
  rosa: '#ff6b9d',
  azul: '#4cc9f0',
  verde: '#5fd98b',
  naranja: '#ff9f43',
  morado: '#9b5de5',
  rojo: '#ff4757',
  error: '#d62839',
  aviso: '#9a6400',
  // alias para no romper código antiguo
  principal: '#9b5de5',
};

export const fuentes = {
  titulo: 'Fredoka_700Bold',
  fuerte: 'Fredoka_600SemiBold',
  medio: 'Fredoka_500Medium',
  normal: 'Fredoka_400Regular',
};

// Sombra "pegatina": dura, sin difuminar, desplazada abajo a la derecha.
// boxShadow funciona igual en iOS y Android con la nueva arquitectura.
export const sombra = (x = 4, y = 5) => ({ boxShadow: `${x}px ${y}px 0px ${colores.tinta}` });

export const borde = { borderWidth: 3, borderColor: colores.tinta };

export const comun = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colores.fondo },
  contenido: { padding: 18, gap: 16, paddingBottom: 48 },
  titulo: { fontSize: 30, fontFamily: fuentes.titulo, color: colores.texto },
  subtitulo: { fontSize: 18, fontFamily: fuentes.fuerte, color: colores.texto },
  texto: { fontSize: 15, fontFamily: fuentes.medio, color: colores.texto },
  apagado: { fontSize: 14, fontFamily: fuentes.normal, color: colores.apagado },
  tarjeta: {
    backgroundColor: colores.tarjeta,
    borderRadius: 22,
    padding: 14,
    gap: 10,
    ...borde,
    ...sombra(),
  },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
});
