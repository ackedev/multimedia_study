import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet } from 'react-native';
import { colores } from '../theme';

// Animación 2 (CA f): punto que late en bucle mientras `activo`; el bucle se detiene al parar o desmontar.
export default function PuntoGrabando({ activo }) {
  const escala = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!activo) return undefined;
    const paso = (a) =>
      Animated.timing(escala, {
        toValue: a,
        duration: 500,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: true,
      });
    const bucle = Animated.loop(Animated.sequence([paso(1.5), paso(1)]));
    console.log('[animación] latido: inicio');
    bucle.start(({ finished }) =>
      console.log(`[animación] latido: ${finished ? 'finalizado' : 'detenido'}`)
    );
    return () => {
      bucle.stop();
      escala.setValue(1);
    };
  }, [activo]);

  const opacidad = escala.interpolate({ inputRange: [1, 1.5], outputRange: [1, 0.55] });

  return (
    <Animated.View
      style={[styles.punto, !activo && styles.inactivo, { opacity: opacidad, transform: [{ scale: escala }] }]}
    />
  );
}

const styles = StyleSheet.create({
  punto: { width: 16, height: 16, borderRadius: 8, backgroundColor: colores.rojo },
  inactivo: { backgroundColor: '#b9c2be' },
});
