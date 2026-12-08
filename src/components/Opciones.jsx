import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colores } from '../theme';

export default function Opciones({ titulo, opciones, valor, onChange, disabled }) {
  return (
    <View style={styles.contenedor}>
      {titulo ? <Text style={styles.titulo}>{titulo}</Text> : null}
      <View style={styles.fila}>
        {opciones.map((o) => {
          const activa = o.valor === valor;
          return (
            <Pressable
              key={String(o.valor)}
              accessibilityRole="button"
              accessibilityState={{ selected: activa, disabled: !!disabled }}
              disabled={disabled}
              onPress={() => onChange(o.valor)}
              style={[styles.chip, activa && styles.chipActivo, disabled && { opacity: 0.4 }]}
            >
              <Text style={[styles.chipTexto, activa && { color: '#fff' }]}>{o.etiqueta}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { gap: 6 },
  titulo: { fontSize: 13, color: colores.apagado },
  fila: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colores.suave,
  },
  chipActivo: { backgroundColor: colores.principal },
  chipTexto: { fontSize: 14, color: colores.principal, fontWeight: '600' },
});
