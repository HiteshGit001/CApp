import React from 'react';
import { Text, View, StyleSheet } from 'react-native';
import HeroBanner from '../HeroBanner/HeroBanner';
import Card from '../Card/Card';

const TravelCard = ({ item }) => {
  return (
    <Card style={styles.cardOverrides}>
      <HeroBanner imageUrl={item.imageUrl} />
      <View style={styles.contentContainer}>
        <Text style={styles.title}>{item?.title}</Text>
        <Text style={styles.destination}>📍 {item?.destination}</Text>

        <View style={styles.footer}>
          <View style={styles.durationBadge}>
            <Text style={styles.durationText}>⏱ {item?.duration}</Text>
          </View>
          {item?.price && <Text style={styles.priceText}>${item.price}</Text>}
        </View>
      </View>
      <View>
        <Text>Details</Text>
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  cardOverrides: {
    padding: 0,
    overflow: 'hidden',
    marginBottom: 16,
  },
  contentContainer: {
    padding: 16,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 6,
    lineHeight: 22,
  },
  destination: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '500',
    marginBottom: 12,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  durationBadge: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  durationText: {
    fontSize: 11,
    color: '#475569',
    fontWeight: '600',
  },
  priceText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0EA5E9',
  },
});

export default TravelCard;
