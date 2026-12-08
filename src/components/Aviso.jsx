import { StyleSheet, Text, View } from 'react-native';
import { colores } from '../theme';

export default function Aviso({ texto, tipo = 'error' }) {
  if (!texto) return null;
  const esError = tipo === 'error';
  return (
    <View style={[styles.caja, esError ? styles.cajaError : styles.cajaInfo]}>
      <Text style={[styles.texto, { color: esError ? colores.error : colores.aviso }]}>{texto}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  caja: { padding: 10, borderRadius: 8 },
  cajaError: { backgroundColor: '#fdecea' },
  cajaInfo: { backgroundColor: '#fff4dc' },
  texto: { fontSize: 14 },
});
