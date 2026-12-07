import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Text as SvgText } from 'react-native-svg';

import type { MachineGeometry, Plane, PlaneLine } from '../../engine';
import { spacing, type, useTheme } from '../../ui/theme';
import { machineChartLayout } from './machineChart';

const HEIGHT = 170;

/** Posizione della macchina mobile rispetto alla fissa in un piano, scala verticale esagerata. */
export default function MachineChart({
  plane,
  line,
  geometry,
}: {
  plane: Plane;
  line: PlaneLine;
  geometry: MachineGeometry;
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [width, setWidth] = useState(320);
  const l = machineChartLayout(line, geometry, { width, height: HEIGHT, padding: 22 });
  const [up, down] =
    plane === 'vertical' ? [t('chart.up'), t('chart.down')] : [t('chart.side9'), t('chart.side3')];

  return (
    <View
      testID={`chart-${plane}`}
      style={styles.wrap}
      onLayout={(e) => setWidth(Math.max(200, Math.round(e.nativeEvent.layout.width)))}
      accessible
      accessibilityLabel={t('chart.a11y', { plane: t(`plane.${plane}`) })}
    >
      <Svg width={width} height={HEIGHT}>
        <Line
          x1={0}
          y1={l.zeroY}
          x2={width}
          y2={l.zeroY}
          stroke={colors.chart.grid}
          strokeWidth={1}
          strokeDasharray="4 4"
        />
        <Line
          x1={l.couplingX}
          y1={8}
          x2={l.couplingX}
          y2={HEIGHT - 8}
          stroke={colors.chart.grid}
          strokeWidth={1}
        />
        <Line
          x1={l.stationary[0].x}
          y1={l.stationary[0].y}
          x2={l.stationary[1].x}
          y2={l.stationary[1].y}
          stroke={colors.chart.stationary}
          strokeWidth={6}
          strokeLinecap="round"
        />
        <Line
          x1={l.movable[0].x}
          y1={l.movable[0].y}
          x2={l.movable[1].x}
          y2={l.movable[1].y}
          stroke={colors.chart.movable}
          strokeWidth={6}
          strokeLinecap="round"
        />
        {[l.feet.front, l.feet.rear].map((p, i) => (
          <Circle key={i} cx={p.x} cy={p.y} r={6} fill={colors.chart.feet} />
        ))}
        <SvgText x={4} y={14} fill={colors.textMuted} fontSize={12}>
          {`▲ ${up}`}
        </SvgText>
        <SvgText x={4} y={HEIGHT - 6} fill={colors.textMuted} fontSize={12}>
          {`▼ ${down}`}
        </SvgText>
      </Svg>
      <View style={styles.legend}>
        <Text style={[type.small, { color: colors.chart.stationary }]}>
          ━ {t('chart.stationary')}
        </Text>
        <Text style={[type.small, { color: colors.chart.movable }]}>━ {t('chart.movable')}</Text>
        <Text style={[type.small, { color: colors.textMuted }]}>● {t('chart.feet')}</Text>
      </View>
      <Text style={[type.small, { color: colors.textMuted }]}>{t('chart.scaleNote')}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: spacing.md, marginBottom: spacing.sm },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, marginTop: spacing.xs },
});
