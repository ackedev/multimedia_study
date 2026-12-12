import { StyleSheet, Text, View } from 'react-native';
import Toque from './Toque';
import { borde, colores, fuentes, sombra } from '../theme';

export default function Opciones({ titulo, opciones, valor, onChange, disabled, color = colores.amarillo }) {
  return (
    <View style={styles.contenedor}>
      {titulo ? <Text style={styles.titulo}>{titulo}</Text> : null}
      <View style={styles.fila}>
        {opciones.map((o) => {
          const activa = o.valor === valor;
          return (
            <Toque
              key={String(o.valor)}
              accessibilityState={{ selected: activa, disabled: !!disabled }}
              disabled={disabled}
              hundir={0.85}
              onPress={() => onChange(o.valor)}
              style={[styles.chip, activa && [styles.chipActivo, { backgroundColor: color }]]}
            >
              <Text style={styles.chipTexto}>{o.etiqueta}</Text>
            </Toque>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { gap: 8 },
  titulo: { fontSize: 14, fontFamily: fuentes.medio, color: colores.apagado },
  fila: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: colores.tarjeta,
    borderWidth: 2.5,
    borderColor: colores.tinta,
  },
  chipActivo: { ...borde, ...sombra(2, 3) },
  chipTexto: { fontSize: 15, color: colores.tinta, fontFamily: fuentes.fuerte },
});
