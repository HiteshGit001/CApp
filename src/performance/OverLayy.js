import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text } from 'react-native';

const OverLayy = ({ sampler }) => {
  const [metrics, setMetrics] = useState({ fps: 0, p50: 0, p95: 0, frameDrops: 0 });

  useEffect(() => {
    if (!sampler) return;

    const interval = setInterval(() => {
      if (sampler && typeof sampler.getMetrics === 'function') {
        const data = sampler.getMetrics();
        console.log(data, 'dsfajlsdofji')
        if (data) {
          setMetrics({
            fps: data.fps ?? 0,
            p50: data.p50 ?? 0,
            p95: data.p95 ?? 0,
            frameDrops: data.frameDrops ?? 0
          });
        }
      }
    }, 500);

    return () => clearInterval(interval);
  }, [sampler]);

  const { fps, p50, p95, frameDrops } = metrics;

  // Dynamically color-code frame health status
  const getFpsColor = (val) => {
    if (val >= 55) return '#10B981'; // Emerald Green (Healthy)
    if (val >= 35) return '#F59E0B'; // Amber Yellow (Moderate)
    return '#EF4444'; // Rose Red (Critical Lag)
  };

  return (
    <View style={styles.overlayContainer}>
      <View style={styles.row}>
        <Text style={styles.label}>FPS</Text>
        <Text style={[styles.value, { color: getFpsColor(fps) }]}>{fps}</Text>
      </View>
      
      <View style={styles.divider} />
      
      <View style={styles.row}>
        <Text style={styles.subLabel}>p50</Text>
        <Text style={styles.subValue}>{p50}ms</Text>
        <Text style={[styles.subLabel, styles.marginLeft]}>p95</Text>
        <Text style={styles.subValue}>{p95}ms</Text>
      </View>

      <View style={styles.row}>
        <Text style={styles.subLabel}>Drops</Text>
        <Text style={[styles.subValue, frameDrops > 0 && styles.criticalText]}>
          {frameDrops}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  overlayContainer: {
    position: 'absolute',
    top: 100,
    right: 16,
    backgroundColor: 'rgba(15, 23, 42, 0.92)', // Deep slate transparent black shade
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    zIndex: 9999,
    minWidth: 125,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 4.65,
    elevation: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: 2,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginVertical: 4,
  },
  label: {
    color: '#94A3B8',
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  value: {
    fontSize: 16,
    fontWeight: '800',
  },
  subLabel: {
    color: '#64748B',
    fontSize: 9,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  subValue: {
    color: '#E2E8F0',
    fontSize: 10,
    fontWeight: '600',
  },
  marginLeft: {
    marginLeft: 8,
  },
  criticalText: {
    color: '#EF4444',
    fontWeight: '700',
  },
});

export default OverLayy;
