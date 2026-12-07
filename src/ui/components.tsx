import type { ReactNode } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';

import type { Grade } from '../engine';
import {
  MAX_CONTENT_WIDTH,
  radius,
  spacing,
  TOUCH,
  type,
  useTheme,
  WIDE_BREAKPOINT,
} from './theme';

export function useIsWide(): boolean {
  return useWindowDimensions().width >= WIDE_BREAKPOINT;
}

/** Contenitore di pagina: sfondo, margini, larghezza massima centrata su iPad. */
export function Screen({
  children,
  scroll = true,
  keyboard = false,
}: {
  children: ReactNode;
  scroll?: boolean;
  keyboard?: boolean;
}) {
  const { colors } = useTheme();
  const inner = <View style={styles.inner}>{children}</View>;
  const body = scroll ? (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.scroll}
      keyboardShouldPersistTaps="handled"
    >
      {inner}
    </ScrollView>
  ) : (
    <View style={[styles.fill, styles.scroll, { backgroundColor: colors.background }]}>{inner}</View>
  );
  if (!keyboard) return body;
  return (
    <KeyboardAvoidingView
      style={[styles.fill, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={100}
    >
      {body}
    </KeyboardAvoidingView>
  );
}

export function Title({ children, subtitle }: { children: ReactNode; subtitle?: ReactNode }) {
  const { colors } = useTheme();
  return (
    <View style={styles.titleBlock}>
      <Text style={[type.title, { color: colors.text }]} accessibilityRole="header">
        {children}
      </Text>
      {subtitle ? (
        <Text style={[type.small, styles.subtitle, { color: colors.textMuted }]}>{subtitle}</Text>
      ) : null}
    </View>
  );
}

export function SectionLabel({ children }: { children: ReactNode }) {
  const { colors } = useTheme();
  return (
    <Text style={[styles.sectionLabel, { color: colors.textMuted }]} accessibilityRole="header">
      {children}
    </Text>
  );
}

export function Card({
  title,
  hint,
  children,
  style,
  testID,
}: {
  title?: ReactNode;
  hint?: ReactNode;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}) {
  const { colors } = useTheme();
  return (
    <View
      testID={testID}
      style={[
        styles.card,
        { backgroundColor: colors.surface, borderColor: colors.border },
        style,
      ]}
    >
      {title ? (
        <Text style={[type.heading, { color: colors.text }]} accessibilityRole="header">
          {title}
        </Text>
      ) : null}
      {hint ? (
        <Text style={[type.small, styles.hint, { color: colors.textMuted }]}>{hint}</Text>
      ) : null}
      {children}
    </View>
  );
}

/** Due colonne su schermi larghi, una sotto l'altra su telefono. */
export function Columns({ children }: { children: ReactNode }) {
  const wide = useIsWide();
  return <View style={wide ? styles.columns : null}>{children}</View>;
}

export function Column({ children }: { children: ReactNode }) {
  const wide = useIsWide();
  return <View style={wide ? styles.column : null}>{children}</View>;
}

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'link';

export function Button({
  title,
  onPress,
  variant = 'primary',
  disabled,
  loading,
  testID,
}: {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  testID?: string;
}) {
  const { colors } = useTheme();
  const palette: Record<ButtonVariant, { bg: string; fg: string; border: string }> = {
    primary: { bg: colors.primary, fg: colors.primaryText, border: colors.primary },
    secondary: { bg: colors.surface, fg: colors.primary, border: colors.primary },
    danger: { bg: colors.surface, fg: colors.danger, border: colors.danger },
    link: { bg: 'transparent', fg: colors.primary, border: 'transparent' },
  };
  const p = palette[variant];
  const inactive = disabled || loading;
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!inactive, busy: !!loading }}
      onPress={onPress}
      disabled={inactive}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: p.bg, borderColor: p.border },
        pressed && !inactive ? styles.pressed : null,
        inactive ? styles.disabled : null,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={p.fg} />
      ) : (
        <Text style={[styles.buttonText, { color: p.fg }]}>{title}</Text>
      )}
    </Pressable>
  );
}

export function GradeBadge({ grade, label }: { grade: Grade; label: string }) {
  const { colors, dark } = useTheme();
  return (
    <View style={[styles.badge, { backgroundColor: colors.grade[grade] }]}>
      <Text style={[styles.badgeText, { color: dark ? '#0C111D' : '#FFFFFF' }]}>
        {label}
      </Text>
    </View>
  );
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  testPrefix,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  testPrefix: string;
}) {
  const { colors } = useTheme();
  return (
    <View style={[styles.segment, { borderColor: colors.primary }]} accessibilityRole="tablist">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Pressable
            key={o.value}
            testID={`${testPrefix}-${o.value}`}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(o.value)}
            style={[styles.segmentItem, active ? { backgroundColor: colors.primary } : null]}
          >
            <Text
              style={[
                styles.segmentText,
                { color: active ? colors.primaryText : colors.primary },
              ]}
            >
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Banner({ children, tone = 'danger' }: { children: ReactNode; tone?: 'danger' }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.banner, { backgroundColor: colors.dangerSoft }]} accessibilityRole="alert">
      <Text style={[type.body, { color: tone === 'danger' ? colors.warningText : colors.text }]}>
        {children}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  scroll: { padding: spacing.lg, paddingBottom: spacing.xxl, flexGrow: 1 },
  inner: { width: '100%', maxWidth: MAX_CONTENT_WIDTH, alignSelf: 'center', flexGrow: 1 },
  titleBlock: { marginBottom: spacing.lg },
  subtitle: { marginTop: spacing.xs },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  card: {
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  hint: { marginTop: spacing.xs, marginBottom: spacing.md },
  columns: { flexDirection: 'row', gap: spacing.lg, alignItems: 'flex-start' },
  column: { flex: 1 },
  button: {
    minHeight: TOUCH,
    borderRadius: radius.md,
    borderWidth: 2,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.md,
  },
  buttonText: { fontSize: 18, fontWeight: '700' },
  pressed: { opacity: 0.75 },
  disabled: { opacity: 0.5 },
  badge: {
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    alignSelf: 'flex-start',
  },
  badgeText: { fontSize: 14, fontWeight: '700' },
  segment: {
    flexDirection: 'row',
    borderWidth: 2,
    borderRadius: radius.md,
    overflow: 'hidden',
    marginBottom: spacing.lg,
  },
  segmentItem: { flex: 1, minHeight: TOUCH, justifyContent: 'center' },
  segmentText: { textAlign: 'center', fontSize: 17, fontWeight: '700' },
  banner: { borderRadius: radius.sm, padding: spacing.md, marginBottom: spacing.md },
});

/** Riga toccabile di un elenco, alta abbastanza per i guanti. */
export function ListRow({
  title,
  subtitle,
  right,
  onPress,
  testID,
}: {
  title: string;
  subtitle?: string;
  right?: ReactNode;
  onPress: () => void;
  testID?: string;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        rowStyles.row,
        { backgroundColor: colors.surface, borderColor: colors.border },
        pressed ? styles.pressed : null,
      ]}
    >
      <View style={rowStyles.text}>
        <Text style={[type.body, rowStyles.title, { color: colors.text }]}>{title}</Text>
        {subtitle ? (
          <Text style={[type.small, { color: colors.textMuted }]}>{subtitle}</Text>
        ) : null}
      </View>
      {right}
      <Text style={[rowStyles.chevron, { color: colors.textMuted }]}>›</Text>
    </Pressable>
  );
}

/** Campo di testo con etichetta ed eventuale errore, nello stile dell'app. */
export function TextField({
  label,
  error,
  style,
  ...input
}: TextInputProps & { label: string; error?: string }) {
  const { colors } = useTheme();
  return (
    <View style={rowStyles.field}>
      <Text style={[type.label, rowStyles.label, { color: colors.textMuted }]}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.textMuted}
        {...input}
        style={[
          rowStyles.input,
          {
            backgroundColor: colors.surface,
            borderColor: error ? colors.danger : colors.border,
            color: colors.text,
          },
          style,
        ]}
      />
      {error ? (
        <Text style={[type.small, rowStyles.error, { color: colors.danger }]}>{error}</Text>
      ) : null}
    </View>
  );
}

/** Coppia etichetta/valore per i risultati. */
export function ValueRow({ label, value, testID }: { label: string; value: string; testID?: string }) {
  const { colors } = useTheme();
  return (
    <View style={[rowStyles.valueRow, { borderColor: colors.border }]}>
      <Text style={[type.body, rowStyles.valueLabel, { color: colors.textMuted }]}>{label}</Text>
      <Text testID={testID} style={[type.value, { color: colors.text }]}>
        {value}
      </Text>
    </View>
  );
}

const rowStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: TOUCH + 8,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: spacing.sm,
    gap: spacing.md,
  },
  text: { flex: 1 },
  title: { fontWeight: '600' },
  chevron: { fontSize: 28, fontWeight: '300' },
  field: { flex: 1, minWidth: 90, marginBottom: spacing.md },
  label: { marginBottom: spacing.xs },
  input: {
    minHeight: TOUCH,
    borderWidth: 1.5,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    fontSize: 20,
  },
  error: { marginTop: spacing.xs },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: spacing.md,
  },
  valueLabel: { flex: 1 },
});
