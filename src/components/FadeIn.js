import { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';
import useReduceMotion from '../hooks/useReduceMotion';

// Gentle entrance for a screen's content (fade and a short rise). Skipped when reduced motion is on.
export default function FadeIn({ children, delay = 0, style }) {
  const reduce = useReduceMotion();
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(anim, {
      toValue: 1,
      duration: reduce ? 0 : 380,
      delay: reduce ? 0 : delay,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [anim, delay, reduce]);
  return (
    <Animated.View
      style={[
        {
          opacity: anim,
          transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }],
        },
        style,
      ]}
    >
      {children}
    </Animated.View>
  );
}
