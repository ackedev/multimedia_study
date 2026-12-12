import { useEffect, useRef } from 'react';
import { Animated, Easing, ScrollView, StyleSheet, Text, View } from 'react-native';
import Aparecer from '../components/Aparecer';
import Toque from '../components/Toque';
import { useNavegacion } from '../navegacion';
import { RUTAS } from '../rutas';
import { borde, colores, comun, fuentes, sombra } from '../theme';

// El icono se balancea solo, como si respirara. Cada tarjeta empieza con un desfase distinto.
function IconoBailarin({ Icono, desfase }) {
  const giro = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const paso = (valor) =>
      Animated.timing(giro, { toValue: valor, duration: 900, easing: Easing.inOut(Easing.sin), useNativeDriver: true });
    const bucle = Animated.loop(Animated.sequence([paso(1), paso(-1)]));
    const t = setTimeout(() => bucle.start(), desfase);
    return () => {
      clearTimeout(t);
      bucle.stop();
    };
  }, []);

  const rotate = giro.interpolate({ inputRange: [-1, 1], outputRange: ['-7deg', '7deg'] });
  return (
    <Animated.View style={{ transform: [{ rotate }] }}>
      <Icono size={78} />
    </Animated.View>
  );
}

function Titulo() {
  const palabras = ['Estudio', 'Multimedia'];
  const colorLetra = [colores.rosa, colores.amarillo, colores.azul, colores.verde, colores.naranja, colores.morado];
  let n = 0;
  return (
    <View style={styles.titulo}>
      {palabras.map((palabra) => (
        <View key={palabra} style={styles.palabra}>
          {palabra.split('').map((letra) => {
            const i = n++;
            return (
              <Aparecer key={i} retraso={i * 35}>
                <Text style={[styles.letra, { color: colorLetra[i % colorLetra.length] }]}>{letra}</Text>
              </Aparecer>
            );
          })}
        </View>
      ))}
    </View>
  );
}

export default function InicioScreen() {
  const { ir } = useNavegacion();

  return (
    <ScrollView style={comun.pantalla} contentContainerStyle={comun.contenido}>
      <Titulo />
      <Text style={[comun.apagado, styles.lema]}>Fotos, audio y vídeo… ¡con mucho estilo!</Text>

      <View style={styles.rejilla}>
        {RUTAS.map((ruta, i) => {
          const ancha = RUTAS.length % 2 === 1 && i === RUTAS.length - 1;
          return (
            <Aparecer key={ruta.clave} retraso={250 + i * 80} style={[styles.celda, ancha && styles.celdaAncha]}>
              <Toque
                onPress={() => ir(ruta.clave)}
                style={[styles.tarjeta, { backgroundColor: ruta.color }, ancha && styles.tarjetaAncha]}
                accessibilityLabel={ruta.titulo}
              >
                <IconoBailarin Icono={ruta.Icono} desfase={i * 220} />
                <View style={ancha ? { flex: 1 } : null}>
                  <Text style={[styles.nombre, ancha && { textAlign: 'left' }]}>{ruta.titulo}</Text>
                  <Text style={[styles.descripcion, ancha && { textAlign: 'left' }]}>{ruta.descripcion}</Text>
                </View>
              </Toque>
            </Aparecer>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  titulo: { alignItems: 'center', marginTop: 8 },
  palabra: { flexDirection: 'row' },
  letra: {
    fontSize: 46,
    fontFamily: fuentes.titulo,
    textShadowColor: colores.tinta,
    textShadowOffset: { width: 3, height: 4 },
    textShadowRadius: 0.1,
  },
  lema: { textAlign: 'center', fontSize: 16, marginTop: -6 },
  rejilla: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 16 },
  celda: { width: '47.5%' },
  celdaAncha: { width: '100%' },
  tarjeta: {
    alignItems: 'center',
    gap: 6,
    paddingVertical: 18,
    paddingHorizontal: 10,
    borderRadius: 26,
    ...borde,
    ...sombra(5, 6),
  },
  tarjetaAncha: { flexDirection: 'row', gap: 16, paddingHorizontal: 18 },
  nombre: { fontSize: 22, fontFamily: fuentes.titulo, color: colores.tinta, textAlign: 'center' },
  descripcion: { fontSize: 13, fontFamily: fuentes.medio, color: colores.tinta, opacity: 0.8, textAlign: 'center' },
});
