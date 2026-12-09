import { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';

// Animació 1 (CA f): fade + escala -> es llença d9 amb `disparador`
export default function FadeScale({ children, disparador, duracion = 300, retraso = 0, nombre = 'fade+escala', style }) {
  const progreso = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    progreso.setValue(0);
    const animacion = Animated.timing(progreso, {
      toValue: 1,
      duration: duracion,
      delay: retraso,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    console.log(`[animación] ${nombre}: inicio`);
    animacion.start(({ finished }) =>
      console.log(`[animación] ${nombre}: ${finished ? 'finalizada' : 'interrumpida'}`)
    );
    return () => animacion.stop();
  }, [disparador]);

  const escala = progreso.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1] });

  return (
    <Animated.View style={[style, { opacity: progreso, transform: [{ scale: escala }] }]}>
      {children}
    </Animated.View>
  );
}
