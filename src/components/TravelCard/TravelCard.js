import React, { useState, useRef } from 'react';
import {
  Text,
  View,
  StyleSheet,
  Pressable,
  Animated,
  FlatList,
} from 'react-native';
import HeroBanner from '../HeroBanner/HeroBanner';
import Card from '../Card/Card';

const getActivityIcon = activity => {
  const name = activity.toLowerCase();
  if (
    name.includes('yacht') ||
    name.includes('boat') ||
    name.includes('cruise') ||
    name.includes('sail')
  )
    return '⛵';
  if (name.includes('wine') || name.includes('tasting') || name.includes('bar'))
    return '🍷';
  if (
    name.includes('cook') ||
    name.includes('dine') ||
    name.includes('dinner') ||
    name.includes('culinary') ||
    name.includes('food')
  )
    return '🍳';
  if (
    name.includes('hike') ||
    name.includes('walk') ||
    name.includes('trek') ||
    name.includes('climb') ||
    name.includes('trail')
  )
    return '🥾';
  if (
    name.includes('helicopter') ||
    name.includes('balloon') ||
    name.includes('fly')
  )
    return '🚁';
  if (
    name.includes('snorkel') ||
    name.includes('diving') ||
    name.includes('sea') ||
    name.includes('beach') ||
    name.includes('water')
  )
    return '🐠';
  if (
    name.includes('safari') ||
    name.includes('wildlife') ||
    name.includes('game') ||
    name.includes('tracker') ||
    name.includes('elephant') ||
    name.includes('cheetah')
  )
    return '🦁';
  if (
    name.includes('museum') ||
    name.includes('art') ||
    name.includes('landmarks') ||
    name.includes('historic')
  )
    return '🏛️';
  if (
    name.includes('show') ||
    name.includes('theater') ||
    name.includes('broadway')
  )
    return '🎭';
  if (
    name.includes('bike') ||
    name.includes('ride') ||
    name.includes('cycling')
  )
    return '🚲';
  if (
    name.includes('spring') ||
    name.includes('spa') ||
    name.includes('massage')
  )
    return '♨️';
  if (name.includes('photo')) return '📸';
  return '🌟';
};

const TravelCard = ({ item }) => {
  const detailsRef = useRef(new Animated.Value(0)).current;

  const handleDetailsClick = () => {
    let val = detailsRef?._value == 100 ? 0 : 100;
    console.log(val, 'sdfljaio');
    Animated.timing(detailsRef, {
      toValue: val,
      duration: 200,
      useNativeDriver: false,
    }).start();
  };

  const renderActivityItem = ({ item: activity }) => {
    return (
      <View style={styles.activityCard}>
        <Text style={styles.activityIcon}>{getActivityIcon(activity)}</Text>
        <Text style={styles.activityText} numberOfLines={1}>
          {activity}
        </Text>
      </View>
    );
  };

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

        <Pressable style={styles.detailsButton} onPress={handleDetailsClick}>
          <Text style={styles.detailsButtonText}>Details</Text>
        </Pressable>

        <Animated.View
          style={[
            styles.animatedContainer,
            {
              height: detailsRef,
            },
          ]}
        >
          <View style={styles.detailsDivider} />
          <Text style={styles.flightsText}>✈️ {item?.details?.flights}</Text>

          <Text style={styles.activitiesHeader}>Included Activities</Text>
          <FlatList
            data={item?.details?.activities}
            renderItem={renderActivityItem}
            keyExtractor={(act, ind) => act + ind}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.activitiesList}
          />
        </Animated.View>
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
    marginBottom: 12,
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
  detailsButton: {
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailsButtonText: {
    fontSize: 13,
    color: '#0EA5E9',
    fontWeight: '600',
  },
  animatedContainer: {
    overflow: 'hidden',
  },
  detailsDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 10,
  },
  flightsText: {
    fontSize: 12,
    color: '#475569',
    fontWeight: '500',
    marginBottom: 8,
  },
  activitiesHeader: {
    fontSize: 11,
    fontWeight: '700',
    color: '#94A3B8',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  activityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginRight: 8,
    maxWidth: 180,
  },
  activityIcon: {
    fontSize: 14,
    marginRight: 6,
  },
  activityText: {
    fontSize: 12,
    color: '#334155',
    fontWeight: '500',
    maxWidth: 100,
  },
});

export default TravelCard;
