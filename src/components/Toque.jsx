import { useRef } from 'react';
import { Animated, Pressable } from 'react-native';
import * as Haptics from 'expo-haptics';

// Pressable con "rebote" cartoon: se aplasta al tocar y vuelve con un muelle que se pasa de largo.
// useNativeDriver: la animación va por el hilo nativo, así no se traba aunque JS esté ocupado.
export default function Toque({ children, onPress, disabled, style, hundir = 0.9, vibrar = true, ...resto }) {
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
