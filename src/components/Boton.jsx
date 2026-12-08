import { Pressable, StyleSheet, Text } from 'react-native';
import { colores } from '../theme';

export default function Boton({ texto, onPress, disabled, secundario }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.boton,
        secundario && styles.secundario,
        disabled && styles.desactivado,
        pressed && !disabled && { opacity: 0.8 },
      ]}
    >
      <Text style={[styles.texto, secundario && styles.textoSecundario]}>{texto}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  boton: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: colores.principal,
  },
  secundario: { backgroundColor: colores.suave },
  desactivado: { opacity: 0.4 },
  texto: { color: '#fff', fontSize: 15, fontWeight: '600' },
  textoSecundario: { color: colores.principal },
});
