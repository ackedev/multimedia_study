import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Animated, BackHandler, Easing } from 'react-native';

// Navegador propio y muy simple: una pila de pantallas + una animación de salida/entrada.
// Lo hacemos a mano (en vez de React Navigation) para controlar del todo la transición cartoon.
const NavegacionContext = createContext(null);

export function NavegacionProvider({ children }) {
  const [pila, setPila] = useState([{ clave: 'inicio', params: {} }]);
  const [direccion, setDireccion] = useState(1); // 1 = avanzar, -1 = volver
  const progreso = useRef(new Animated.Value(1)).current;
  const animando = useRef(false);

  const cambiar = useCallback(
    (actualizar, dir) => {
      if (animando.current) return; // evita dobles toques a mitad de transición
      animando.current = true;
      // 1) La pantalla actual sale rápido (no queremos esperar)...
      Animated.timing(progreso, {
        toValue: 0,
        duration: 130,
        easing: Easing.in(Easing.quad),
        useNativeDriver: true,
      }).start(() => {
        // 2) ...cambiamos de pantalla y la nueva entra con un muelle exagerado.
        setDireccion(dir);
        setPila(actualizar);
        // Liberamos ya: si el usuario toca durante el muelle, la siguiente transición arranca sin esperar.
        animando.current = false;
        Animated.spring(progreso, {
          toValue: 1,
          friction: 6.5,
          tension: 75,
          useNativeDriver: true,
        }).start();
      });
    },
    [progreso]
  );

  const ir = useCallback((clave, params = {}) => cambiar((p) => [...p, { clave, params }], 1), [cambiar]);
  const volver = useCallback(() => {
    if (pila.length <= 1) return false;
    cambiar((p) => p.slice(0, -1), -1);
    return true;
  }, [cambiar, pila.length]);

  // Botón "atrás" de Android
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', volver);
    return () => sub.remove();
  }, [volver]);

  const actual = pila[pila.length - 1];
  const valor = { actual, ir, volver, progreso, direccion, puedeVolver: pila.length > 1 };
  return <NavegacionContext.Provider value={valor}>{children}</NavegacionContext.Provider>;
}

export function useNavegacion() {
  return useContext(NavegacionContext);
}

// Estilo animado de la pantalla según el progreso de la transición.
export function estiloTransicion(progreso, direccion) {
  return {
    opacity: progreso.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0, 1, 1] }),
    transform: [
      { translateY: progreso.interpolate({ inputRange: [0, 1], outputRange: [direccion * 90, 0] }) },
      { scale: progreso.interpolate({ inputRange: [0, 1], outputRange: [direccion > 0 ? 0.75 : 1.15, 1] }) },
      { rotate: progreso.interpolate({ inputRange: [0, 1], outputRange: [`${direccion * 4}deg`, '0deg'] }) },
    ],
  };
}
