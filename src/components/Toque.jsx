import { useRef } from 'react';
import { Animated, Pressable } from 'react-native';
import * as Haptics from 'expo-haptics';

// Pressable con "rebote" cartoon: se aplasta al tocar y vuelve con un muelle que se pasa de largo.
// useNativeDriver: la animación va por el hilo nativo, así no se traba aunque JS esté ocupado.
// `style` va a la vista animada; `estiloExterior` al Pressable (p. ej. flex: 1 para repartir el ancho).
export default function Toque({ children, onPress, disabled, style, estiloExterior, hundir = 0.9, vibrar = true, ...resto }) {
  const escala = useRef(new Animated.Value(1)).current;

  function animar(valor, muelle) {
    Animated.spring(escala, {
      toValue: valor,
      useNativeDriver: true,
      speed: muelle ? 14 : 40,
      bounciness: muelle ? 16 : 0,
    }).start();
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      style={estiloExterior}
      onPressIn={() => animar(hundir, false)}
      onPressOut={() => animar(1, true)}
      onPress={(e) => {
        if (vibrar) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        onPress?.(e);
      }}
      {...resto}
    >
      <Animated.View style={[style, { transform: [{ scale: escala }] }, disabled && { opacity: 0.45 }]}>
        {children}
      </Animated.View>
    </Pressable>
  );
}
