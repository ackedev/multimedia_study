import { Animated, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
// Importamos solo los pesos que usamos (el índice del paquete carga también el 300).
import { Fredoka_400Regular } from '@expo-google-fonts/fredoka/400Regular';
import { Fredoka_500Medium } from '@expo-google-fonts/fredoka/500Medium';
import { Fredoka_600SemiBold } from '@expo-google-fonts/fredoka/600SemiBold';
import { Fredoka_700Bold } from '@expo-google-fonts/fredoka/700Bold';
import { BibliotecaProvider } from './src/context/BibliotecaContext';
import { NavegacionProvider, estiloTransicion, useNavegacion } from './src/navegacion';
import { rutaPorClave } from './src/rutas';
import Cabecera from './src/components/Cabecera';
import InicioScreen from './src/screens/InicioScreen';
import { colores } from './src/theme';

function Escenario() {
  const { actual, volver, progreso, direccion } = useNavegacion();
  const insets = useSafeAreaInsets();
  const ruta = rutaPorClave(actual.clave);
  const Pantalla = ruta?.Pantalla ?? InicioScreen;

  return (
    <View style={[styles.raiz, { paddingTop: insets.top, backgroundColor: ruta?.color ?? colores.fondo }]}>
      <Animated.View style={[styles.raiz, estiloTransicion(progreso, direccion)]}>
        {ruta ? <Cabecera titulo={ruta.titulo} Icono={ruta.Icono} color={ruta.color} onVolver={volver} /> : null}
        <View style={[styles.raiz, { backgroundColor: colores.fondo }]}>
          {/* key: al cambiar de pantalla se monta de cero (y se limpian sus efectos) */}
          <Pantalla key={actual.clave} params={actual.params} />
        </View>
      </Animated.View>
    </View>
  );
}

export default function App() {
  const [fuentesListas] = useFonts({ Fredoka_400Regular, Fredoka_500Medium, Fredoka_600SemiBold, Fredoka_700Bold });

  if (!fuentesListas) return <View style={[styles.raiz, { backgroundColor: colores.fondo }]} />;

  return (
    <SafeAreaProvider>
      <BibliotecaProvider>
        <NavegacionProvider>
          <Escenario />
          <StatusBar style="dark" />
        </NavegacionProvider>
      </BibliotecaProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  raiz: { flex: 1 },
});
