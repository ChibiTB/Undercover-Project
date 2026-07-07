import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, ViewStyle } from 'react-native';

interface Props {
  /** When true the card shows its face; when false, its back. */
  flipped: boolean;
  onPress?: () => void;
  front: React.ReactNode;
  back: React.ReactNode;
  disabled?: boolean;
  style?: ViewStyle;
  accessibilityLabel?: string;
}

/**
 * 3D card-flip built on the core Animated API (no native deps).
 * `back` is visible while `flipped` is false; `front` rotates in at 180°.
 */
export function FlipCard({
  flipped,
  onPress,
  front,
  back,
  disabled = false,
  style,
  accessibilityLabel,
}: Props) {
  const progress = useRef(new Animated.Value(flipped ? 1 : 0)).current;

  useEffect(() => {
    Animated.spring(progress, {
      toValue: flipped ? 1 : 0,
      friction: 8,
      tension: 12,
      useNativeDriver: true,
    }).start();
  }, [flipped, progress]);

  const backRotate = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });
  const frontRotate = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['180deg', '360deg'],
  });

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      disabled={disabled || !onPress}
      onPress={onPress}
      style={[styles.container, style]}
    >
      <Animated.View
        style={[
          styles.face,
          { transform: [{ perspective: 1200 }, { rotateY: backRotate }] },
        ]}
        pointerEvents={flipped ? 'none' : 'auto'}
      >
        {back}
      </Animated.View>
      <Animated.View
        style={[
          styles.face,
          { transform: [{ perspective: 1200 }, { rotateY: frontRotate }] },
        ]}
        pointerEvents={flipped ? 'auto' : 'none'}
      >
        {front}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { width: '100%', aspectRatio: 0.68, maxHeight: 460, alignSelf: 'center' },
  face: {
    ...StyleSheet.absoluteFillObject,
    backfaceVisibility: 'hidden',
    borderRadius: 24,
    overflow: 'hidden',
  },
});
