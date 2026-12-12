import { useEffect, useRef } from 'react';
import { Animated } from 'react-native';

// Animación de entrada cartoon (F5): sube, crece y gira un poco, con un muelle que se pasa
// y vuelve. Se relanza cada vez que cambia `disparador`.
export default function Aparecer({ children, disparador, retraso = 0, nombre, style, giro = true }) {
  const progreso = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    progreso.setValue(0);
    const animacion = Animated.spring(progreso, {
      toValue: 1,
      delay: retraso,
      friction: 6, // poco rozamiento = más rebote
      tension: 90, // tensión alta = rápido, no se hace lento
      useNativeDriver: true,
    });
    if (nombre) console.log(`[animación] ${nombre}: inicio`);
    animacion.start(({ finished }) => {
      if (nombre) console.log(`[animación] ${nombre}: ${finished ? 'finalizada' : 'interrumpida'}`);
    });
    return () => animacion.stop();
  }, [disparador]);

  const escala = progreso.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] });
  const subir = progreso.interpolate({ inputRange: [0, 1], outputRange: [30, 0] });
  const rotar = progreso.interpolate({ inputRange: [0, 1], outputRange: [giro ? '-6deg' : '0deg', '0deg'] });
  const opacidad = progreso.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 1, 1] });

  return (
    <Animated.View
      style={[style, { opacity: opacidad, transform: [{ translateY: subir }, { scale: escala }, { rotate: rotar }] }]}
    >
      {children}
    </Animated.View>
  );
}
