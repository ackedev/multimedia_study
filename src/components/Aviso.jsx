import { StyleSheet, Text } from 'react-native';
import Aparecer from './Aparecer';
import { colores, fuentes } from '../theme';

export default function Aviso({ texto, tipo = 'error' }) {
  if (!texto) return null;
  const esError = tipo === 'error';
  return (
    <Aparecer disparador={texto} style={[styles.caja, esError ? styles.cajaError : styles.cajaInfo]}>
      <Text style={styles.emoji}>{esError ? '😵' : '💡'}</Text>
      <Text style={[styles.texto, { color: esError ? colores.error : colores.aviso }]}>{texto}</Text>
    </Aparecer>
  );
}

const styles = StyleSheet.create({
  caja: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
    padding: 12,
    borderRadius: 16,
    borderWidth: 2.5,
    borderStyle: 'dashed',
  },
  cajaError: { backgroundColor: '#ffe3e6', borderColor: colores.error },
  cajaInfo: { backgroundColor: '#fff7cc', borderColor: colores.aviso },
  emoji: { fontSize: 22 },
  texto: { flex: 1, fontSize: 15, fontFamily: fuentes.medio },
});
