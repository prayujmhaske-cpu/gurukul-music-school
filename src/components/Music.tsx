// Music decorations drawn in code (no images): a flowing five-line staff with notes,
// and notes that float upward. Both respect the phone's "Reduce motion" setting.
import { useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Ellipse, G, Line, Path } from 'react-native-svg';
import { C } from '../lib/theme';

export function useReduceMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduce).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduce);
    return () => sub.remove();
  }, []);
  return reduce;
}

type NoteKind = 'quarter' | 'eighth' | 'pair' | 'half';
const NOTES: { f: number; step: number; kind: NoteKind }[] = [
  { f: 0.06, step: 2, kind: 'quarter' },
  { f: 0.14, step: 4, kind: 'pair' },
  { f: 0.27, step: 6, kind: 'eighth' },
  { f: 0.36, step: 3, kind: 'half' },
  { f: 0.47, step: 5, kind: 'pair' },
  { f: 0.6, step: 7, kind: 'quarter' },
  { f: 0.69, step: 4, kind: 'eighth' },
  { f: 0.8, step: 2, kind: 'pair' },
  { f: 0.92, step: 6, kind: 'quarter' },
];

/** A wavy music staff with notes riding on it, drifting sideways in a seamless loop. */
export function MusicStaff({ height = 150, color = C.marigold, speed = 16000 }: { height?: number; color?: string; speed?: number }) {
  const { width: W } = useWindowDimensions();
  const reduce = useReduceMotion();
  const x = useRef(new Animated.Value(0)).current;
  const gap = 10;
  const amp = 22;
  const mid = height / 2;
  const yAt = (px: number) => mid + amp * Math.sin((2 * Math.PI * px) / W);

  useEffect(() => {
    if (reduce) return;
    const loop = Animated.loop(Animated.timing(x, { toValue: -W, duration: speed, easing: Easing.linear, useNativeDriver: true }));
    loop.start();
    return () => loop.stop();
  }, [reduce, W, speed, x]);

  const lines = useMemo(() => {
    const out: string[] = [];
    for (let l = -2; l <= 2; l++) {
      let d = '';
      for (let px = 0; px <= 2 * W; px += 8) d += `${px === 0 ? 'M' : 'L'}${px.toFixed(1)},${(yAt(px) + l * gap).toFixed(1)} `;
      out.push(d);
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [W, height]);

  const note = (px: number, step: number, kind: NoteKind, key: string) => {
    // step 0..8 = lines and spaces from bottom line to top line
    const y = yAt(px) + 2 * gap - step * (gap / 2);
    const stemUp = step < 4;
    const sx = stemUp ? px + 5.2 : px - 5.2;
    const sy2 = stemUp ? y - 32 : y + 32;
    const head = (hx: number, hy: number, open = false) => (
      <Ellipse cx={hx} cy={hy} rx={6.4} ry={4.6} rotation={-22} origin={`${hx},${hy}`} fill={open ? 'none' : color} stroke={color} strokeWidth={open ? 1.8 : 0} />
    );
    if (kind === 'pair') {
      const px2 = px + 26;
      const y2 = yAt(px2) + 2 * gap - (step + 1) * (gap / 2);
      return (
        <G key={key}>
          {head(px, y)}
          {head(px2, y2)}
          <Line x1={px + 5.2} y1={y} x2={px + 5.2} y2={y - 32} stroke={color} strokeWidth={1.8} />
          <Line x1={px2 + 5.2} y1={y2} x2={px2 + 5.2} y2={y2 - 32} stroke={color} strokeWidth={1.8} />
          <Line x1={px + 5.2} y1={y - 32} x2={px2 + 5.2} y2={y2 - 32} stroke={color} strokeWidth={4.2} />
        </G>
      );
    }
    return (
      <G key={key}>
        {head(px, y, kind === 'half')}
        <Line x1={sx} y1={y} x2={sx} y2={sy2} stroke={color} strokeWidth={1.8} />
        {kind === 'eighth' ? (
          <Path d={stemUp ? `M${sx},${sy2} q 9,7 7,20` : `M${sx},${sy2} q 9,-7 7,-20`} stroke={color} strokeWidth={2.2} fill="none" />
        ) : null}
      </G>
    );
  };

  return (
    <View style={{ height, overflow: 'hidden' }} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Animated.View style={{ width: 2 * W, height, transform: [{ translateX: x }] }}>
        <Svg width={2 * W} height={height}>
          {lines.map((d, i) => (
            <Path key={i} d={d} stroke={color} strokeOpacity={0.45} strokeWidth={1.1} fill="none" />
          ))}
          {[0, W].flatMap((offset) => NOTES.map((n, i) => note(offset + n.f * W, n.step, n.kind, `${offset}-${i}`)))}
        </Svg>
      </Animated.View>
    </View>
  );
}

const GLYPHS = ['♪', '♫', '♩', '♬', '♪', '♫'];

/** Notes that rise and fade, like sound leaving the tanpura. */
export function FloatingNotes({ count = 8, color = C.marigold, area = 1 }: { count?: number; color?: string; area?: number }) {
  const { width: W, height: H } = useWindowDimensions();
  const reduce = useReduceMotion();
  const items = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        glyph: GLYPHS[i % GLYPHS.length],
        left: ((i * 37 + 11) % 90) / 100,
        size: 16 + ((i * 7) % 3) * 8,
        delay: i * 650,
        duration: 5200 + ((i * 431) % 2600),
        v: new Animated.Value(0),
      })),
    [count]
  );

  useEffect(() => {
    if (reduce) return;
    const anims = items.map((it) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(it.delay),
          Animated.timing(it.v, { toValue: 1, duration: it.duration, easing: Easing.out(Easing.quad), useNativeDriver: true }),
          Animated.timing(it.v, { toValue: 0, duration: 0, useNativeDriver: true }),
        ])
      )
    );
    anims.forEach((a) => a.start());
    return () => anims.forEach((a) => a.stop());
  }, [items, reduce]);

  if (reduce) return null;
  const travel = H * area * 0.55;
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {items.map((it, i) => (
        <Animated.View
          key={i}
          style={{
            position: 'absolute',
            left: it.left * W,
            bottom: H * 0.08,
            opacity: it.v.interpolate({ inputRange: [0, 0.15, 0.75, 1], outputRange: [0, 0.9, 0.5, 0] }),
            transform: [
              { translateY: it.v.interpolate({ inputRange: [0, 1], outputRange: [0, -travel] }) },
              { translateX: it.v.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, i % 2 ? 14 : -14, 0] }) },
              { rotate: it.v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', i % 2 ? '18deg' : '-18deg'] }) },
            ],
          }}
        >
          <Text style={{ fontSize: it.size, color }}>{it.glyph}</Text>
        </Animated.View>
      ))}
    </View>
  );
}
