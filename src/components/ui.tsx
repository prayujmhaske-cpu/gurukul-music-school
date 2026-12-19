import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { initials } from '../lib/logic';
import { C, F, R, T } from '../lib/theme';

export type Tone = 'paid' | 'due' | 'expired' | 'info' | 'neutral';
export const toneColors: Record<Tone, { fg: string; bg: string }> = {
  paid: { fg: C.peacock, bg: C.peacockSoft },
  due: { fg: C.amber, bg: C.amberSoft },
  expired: { fg: C.sindoor, bg: C.sindoorSoft },
  info: { fg: C.night2, bg: '#ECE8F7' },
  neutral: { fg: C.ink2, bg: '#EFEDF4' },
};

export const tap = () => {
  if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {});
};

export function confirm(title: string, message: string, onOk: () => void, okText = 'OK') {
  if (Platform.OS === 'web') {
    // eslint-disable-next-line no-alert
    if (typeof window !== 'undefined' && window.confirm(`${title}\n\n${message}`)) onOk();
    return;
  }
  Alert.alert(title, message, [
    { text: 'Cancel', style: 'cancel' },
    { text: okText, onPress: onOk },
  ]);
}

export function notify(title: string, message = '') {
  if (Platform.OS === 'web') {
    // eslint-disable-next-line no-alert
    if (typeof window !== 'undefined') window.alert(message ? `${title}\n\n${message}` : title);
    return;
  }
  Alert.alert(title, message);
}

// ---------- Layout ----------
export function Screen({
  title,
  subtitle,
  back = true,
  right,
  children,
  scroll = true,
  contentStyle,
}: {
  title?: string;
  subtitle?: string;
  back?: boolean;
  right?: React.ReactNode;
  children: React.ReactNode;
  scroll?: boolean;
  contentStyle?: ViewStyle;
}) {
  const insets = useSafeAreaInsets();
  const header = title ? (
    <View style={[s.header, { paddingTop: insets.top + 10 }]}>
      <View style={s.headerRow}>
        {back ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            hitSlop={12}
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
            style={s.backBtn}
          >
            <Ionicons name="chevron-back" size={22} color={C.night} />
          </Pressable>
        ) : null}
        <View style={{ flex: 1 }}>
          <Text style={s.headerTitle} numberOfLines={1}>
            {title}
          </Text>
          {subtitle ? <Text style={s.headerSub}>{subtitle}</Text> : null}
        </View>
        {right}
      </View>
    </View>
  ) : null;

  const body = (
    <View style={[{ padding: 18, paddingBottom: insets.bottom + 110, gap: 22 }, contentStyle]}>{children}</View>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.mist }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {header}
      {scroll ? (
        <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {body}
        </ScrollView>
      ) : (
        body
      )}
    </KeyboardAvoidingView>
  );
}

/** The one bold element: indigo night sky with four tanpura strings. */
export function Hero({ children, compact = false }: { children: React.ReactNode; compact?: boolean }) {
  const insets = useSafeAreaInsets();
  return (
    <LinearGradient
      colors={[C.night, C.night2]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[s.hero, { paddingTop: insets.top + (compact ? 14 : 22) }]}
    >
      <View pointerEvents="none" style={s.strings}>
        {[0, 1, 2, 3].map((i) => (
          <View key={i} style={[s.string, { opacity: i === 1 ? 0.55 : 0.28, height: i === 0 ? '100%' : '92%' }]} />
        ))}
      </View>
      <View pointerEvents="none" style={s.moon} />
      {children}
    </LinearGradient>
  );
}

export function Section({ title, action, onAction, children }: { title: string; action?: string; onAction?: () => void; children: React.ReactNode }) {
  return (
    <View style={{ gap: 10 }}>
      <View style={s.sectionHead}>
        <Text style={s.sectionTitle} accessibilityRole="header">
          {title}
        </Text>
        {action ? (
          <Pressable hitSlop={10} onPress={onAction} accessibilityRole="button">
            <Text style={s.sectionAction}>{action}</Text>
          </Pressable>
        ) : null}
      </View>
      {children}
    </View>
  );
}

export function Group({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  const items = React.Children.toArray(children).filter(Boolean);
  return (
    <View style={[s.group, style]}>
      {items.map((child, i) => (
        <View key={i}>
          {i > 0 ? <View style={s.hair} /> : null}
          {child}
        </View>
      ))}
    </View>
  );
}

export function Row({
  title,
  sub,
  left,
  right,
  onPress,
  chevron = !!onPress,
}: {
  title: string;
  sub?: string;
  left?: React.ReactNode;
  right?: React.ReactNode;
  onPress?: () => void;
  chevron?: boolean;
}) {
  const content = (
    <View style={s.row}>
      {left}
      <View style={{ flex: 1, gap: 1 }}>
        <Text style={s.rowTitle} numberOfLines={1}>
          {title}
        </Text>
        {sub ? (
          <Text style={s.rowSub} numberOfLines={2}>
            {sub}
          </Text>
        ) : null}
      </View>
      {right}
      {chevron ? <Ionicons name="chevron-forward" size={18} color={C.ink3} /> : null}
    </View>
  );
  if (!onPress) return content;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => [pressed && { backgroundColor: '#F7F5FB' }]}
    >
      {content}
    </Pressable>
  );
}

export function IconBadge({ name, tone = 'info', size = 38 }: { name: keyof typeof Ionicons.glyphMap; tone?: Tone; size?: number }) {
  const c = toneColors[tone];
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2.6, backgroundColor: c.bg, alignItems: 'center', justifyContent: 'center' }}>
      <Ionicons name={name} size={size * 0.5} color={c.fg} />
    </View>
  );
}

export function Avatar({ name, color, size = 40 }: { name: string; color: string; size?: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color: C.white, fontFamily: F.semi, fontSize: size * 0.38 }}>{initials(name)}</Text>
    </View>
  );
}

export function Pill({ label, tone = 'neutral' }: { label: string; tone?: Tone }) {
  const c = toneColors[tone];
  return (
    <View style={[s.pill, { backgroundColor: c.bg }]}>
      <View style={[s.dot, { backgroundColor: c.fg }]} />
      <Text style={[s.pillText, { color: c.fg }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

type BtnKind = 'primary' | 'accent' | 'ghost' | 'danger' | 'light';
export function Btn({
  label,
  onPress,
  kind = 'primary',
  icon,
  disabled,
  style,
  small,
}: {
  label: string;
  onPress: () => void;
  kind?: BtnKind;
  icon?: keyof typeof Ionicons.glyphMap;
  disabled?: boolean;
  style?: ViewStyle;
  small?: boolean;
}) {
  const map: Record<BtnKind, { bg: string; fg: string; border?: string }> = {
    primary: { bg: C.night, fg: C.white },
    accent: { bg: C.marigold, fg: C.night },
    ghost: { bg: 'transparent', fg: C.night, border: C.line },
    danger: { bg: C.sindoorSoft, fg: C.sindoor },
    light: { bg: 'rgba(255,255,255,0.14)', fg: C.white, border: 'rgba(255,255,255,0.25)' },
  };
  const m = map[kind];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => [
        s.btn,
        small && s.btnSmall,
        { backgroundColor: m.bg, borderColor: m.border ?? m.bg, opacity: disabled ? 0.45 : pressed ? 0.85 : 1 },
        style,
      ]}
    >
      {icon ? <Ionicons name={icon} size={small ? 16 : 18} color={m.fg} /> : null}
      <Text style={[s.btnText, small && { fontSize: T.small }, { color: m.fg }]}>{label}</Text>
    </Pressable>
  );
}

export function Field({ label, hint, ...props }: TextInputProps & { label: string; hint?: string }) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={s.label}>{label}</Text>
      <TextInput placeholderTextColor={C.ink3} style={[s.input, props.multiline && { minHeight: 90, textAlignVertical: 'top' }]} {...props} />
      {hint ? <Text style={s.hint}>{hint}</Text> : null}
    </View>
  );
}

export function Chips<T extends string | number>({
  label,
  options,
  value,
  onChange,
  render,
}: {
  label?: string;
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
  render?: (v: T) => string;
}) {
  return (
    <View style={{ gap: 6 }}>
      {label ? <Text style={s.label}>{label}</Text> : null}
      <View style={s.chips}>
        {options.map((o) => {
          const on = o === value;
          return (
            <Pressable
              key={String(o)}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              onPress={() => {
                tap();
                onChange(o);
              }}
              style={[s.chip, on && s.chipOn]}
            >
              <Text style={[s.chipText, on && { color: C.white }]}>{render ? render(o) : String(o)}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export function Empty({ icon, title, sub, action, onAction }: { icon: keyof typeof Ionicons.glyphMap; title: string; sub?: string; action?: string; onAction?: () => void }) {
  return (
    <View style={s.empty}>
      <IconBadge name={icon} tone="neutral" size={48} />
      <Text style={s.emptyTitle}>{title}</Text>
      {sub ? <Text style={s.emptySub}>{sub}</Text> : null}
      {action && onAction ? <Btn label={action} onPress={onAction} kind="ghost" small /> : null}
    </View>
  );
}

export function Sheet({ visible, onClose, title, children }: { visible: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <Pressable style={s.backdrop} onPress={onClose} accessibilityLabel="Close" />
        <View style={[s.sheet, { paddingBottom: insets.bottom + 18 }]}>
          <View style={s.grabber} />
          <View style={s.sheetHead}>
            <Text style={s.sheetTitle}>{title}</Text>
            <Pressable onPress={onClose} hitSlop={12} accessibilityRole="button" accessibilityLabel="Close">
              <Ionicons name="close" size={24} color={C.ink2} />
            </Pressable>
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 16, paddingBottom: 8 }} style={{ maxHeight: 560 }}>
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export const Txt = {
  hero: { fontFamily: F.display, fontSize: T.hero, color: C.white, lineHeight: T.hero * 1.2 },
  h1: { fontFamily: F.display, fontSize: T.h1, color: C.ink, lineHeight: T.h1 * 1.2 },
  h2: { fontFamily: F.semi, fontSize: T.h2, color: C.ink },
  body: { fontFamily: F.body, fontSize: T.body, color: C.ink, lineHeight: T.body * 1.5 },
  muted: { fontFamily: F.body, fontSize: T.small, color: C.ink2, lineHeight: T.small * 1.45 },
} as const;

export const s = StyleSheet.create({
  header: { backgroundColor: C.mist, paddingHorizontal: 14, paddingBottom: 8 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44 },
  backBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center', marginRight: 4 },
  headerTitle: { fontFamily: F.display, fontSize: T.h1 - 3, color: C.ink },
  headerSub: { fontFamily: F.body, fontSize: T.small, color: C.ink2, marginTop: -2 },
  hero: { paddingHorizontal: 20, paddingBottom: 24, borderBottomLeftRadius: R.sheet, borderBottomRightRadius: R.sheet, overflow: 'hidden' },
  strings: { position: 'absolute', right: 26, top: 0, bottom: 0, flexDirection: 'row', gap: 9 },
  string: { width: 1.2, backgroundColor: C.marigold },
  moon: { position: 'absolute', right: -40, top: -50, width: 170, height: 170, borderRadius: 85, backgroundColor: 'rgba(242,169,59,0.10)' },
  sectionHead: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', paddingHorizontal: 2 },
  sectionTitle: { fontFamily: F.semi, fontSize: T.h3 + 1, color: C.ink },
  sectionAction: { fontFamily: F.semi, fontSize: T.small + 1, color: C.marigoldDeep },
  group: { backgroundColor: C.card, borderRadius: R.card, overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, borderColor: C.line },
  hair: { height: StyleSheet.hairlineWidth, backgroundColor: C.line, marginLeft: 66 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 14, minHeight: 60 },
  rowTitle: { fontFamily: F.semi, fontSize: T.body + 0.5, color: C.ink },
  rowSub: { fontFamily: F.body, fontSize: T.small, color: C.ink2, lineHeight: T.small * 1.4 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 4, borderRadius: R.pill, maxWidth: 240 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  pillText: { fontFamily: F.semi, fontSize: T.tiny + 0.5 },
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 18, height: 50, borderRadius: R.row, borderWidth: 1 },
  btnSmall: { height: 38, paddingHorizontal: 14, borderRadius: 12 },
  btnText: { fontFamily: F.semi, fontSize: T.body },
  label: { fontFamily: F.semi, fontSize: T.small, color: C.ink2 },
  hint: { fontFamily: F.body, fontSize: T.tiny + 0.5, color: C.ink3 },
  input: { backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontFamily: F.body, fontSize: T.body, color: C.ink },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: R.pill, backgroundColor: C.card, borderWidth: 1, borderColor: C.line },
  chipOn: { backgroundColor: C.night, borderColor: C.night },
  chipText: { fontFamily: F.medium, fontSize: T.small + 0.5, color: C.ink },
  empty: { alignItems: 'center', gap: 8, padding: 26, backgroundColor: C.card, borderRadius: R.card, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line },
  emptyTitle: { fontFamily: F.semi, fontSize: T.h3, color: C.ink, textAlign: 'center' },
  emptySub: { fontFamily: F.body, fontSize: T.small, color: C.ink2, textAlign: 'center', maxWidth: 280 },
  backdrop: { flex: 1, backgroundColor: 'rgba(20,14,38,0.45)' },
  sheet: { backgroundColor: C.mist, borderTopLeftRadius: R.sheet, borderTopRightRadius: R.sheet, paddingHorizontal: 18, paddingTop: 8 },
  grabber: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: C.line, marginBottom: 6 },
  sheetHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 8 },
  sheetTitle: { fontFamily: F.display, fontSize: T.h2 + 1, color: C.ink },
});
