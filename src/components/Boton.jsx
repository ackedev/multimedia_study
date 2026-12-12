import { StyleSheet, Text } from 'react-native';
import Toque from './Toque';
import { borde, colores, fuentes, sombra } from '../theme';

// color: fondo del botón. secundario: blanco con borde (acción menos importante).
export default function Boton({ texto, emoji, onPress, disabled, secundario, color = colores.morado, grande }) {
  const fondo = secundario ? colores.tarjeta : color;
  const claro = secundario || color === colores.amarillo || color === colores.verde || color === colores.azul;
  return (
    <Toque
      onPress={onPress}
      disabled={disabled}
      style={[styles.boton, grande && styles.grande, { backgroundColor: fondo }]}
    >
      <Text style={[styles.texto, grande && styles.textoGrande, { color: claro ? colores.tinta : '#fff' }]}>
        {emoji ? `${emoji}  ` : ''}
        {texto}
      </Text>
    </Toque>
  );
}

const styles = StyleSheet.create({
  boton: {
    minHeight: 46,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 18,
    borderRadius: 999,
    ...borde,
    ...sombra(3, 4),
  },
  grande: { minHeight: 60, paddingHorizontal: 22, borderRadius: 22 },
  texto: { fontSize: 16, fontFamily: fuentes.fuerte },
  textoGrande: { fontSize: 19 },
});
