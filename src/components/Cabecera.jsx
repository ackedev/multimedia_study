import { StyleSheet, Text, View } from 'react-native';
import Toque from './Toque';
import { borde, colores, fuentes, sombra } from '../theme';

export default function Cabecera({ titulo, Icono, color, onVolver }) {
  return (
    <View style={[styles.barra, { backgroundColor: color }]}>
      <Toque onPress={onVolver} hundir={0.8} style={styles.volver} accessibilityLabel="Volver al inicio">
        <Text style={styles.flecha}>←</Text>
      </Toque>
      <Text style={styles.titulo} numberOfLines={1}>
        {titulo}
      </Text>
      {Icono ? <Icono size={52} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  barra: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
    borderBottomWidth: 3,
    borderColor: colores.tinta,
  },
  volver: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colores.tarjeta,
    alignItems: 'center',
    justifyContent: 'center',
    ...borde,
    ...sombra(2, 3),
  },
  flecha: { fontSize: 24, fontFamily: fuentes.titulo, color: colores.tinta, marginTop: -2 },
  titulo: {
    flex: 1,
    fontSize: 28,
    fontFamily: fuentes.titulo,
    color: '#fff',
    textShadowColor: colores.tinta,
    textShadowOffset: { width: 2, height: 3 },
    textShadowRadius: 0.1,
  },
});
