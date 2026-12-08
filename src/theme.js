import { StyleSheet } from 'react-native';

export const colores = {
  principal: '#234c3b',
  fondo: '#f6f8f7',
  tarjeta: '#ffffff',
  suave: '#eef3f0',
  texto: '#1b2a24',
  apagado: '#5d6b64',
  error: '#b3261e',
  aviso: '#8a5a00',
  rojo: '#e53935',
};

export const comun = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colores.fondo },
  contenido: { padding: 16, gap: 14 },
  titulo: { fontSize: 22, fontWeight: '700', color: colores.texto },
  subtitulo: { fontSize: 15, fontWeight: '700', color: colores.texto },
  texto: { fontSize: 14, color: colores.texto },
  apagado: { fontSize: 13, color: colores.apagado },
  tarjeta: {
    backgroundColor: colores.tarjeta,
    borderRadius: 12,
    padding: 12,
    gap: 8,
  },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
});
