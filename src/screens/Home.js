import React, { useCallback, useEffect, useState } from 'react';
import { Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import data from '../../data/travel_bundles.json';
import TravelCard from '../components/TravelCard/TravelCard';

const Home = () => {
  const [travelData, setTravelData] = useState([]);

  useEffect(() => {
    setTravelData(data);
  }, [data]);

  const renderItem = useCallback(({ item }) => {
    return <TravelCard item={item} />;
  }, []);
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.headerText}>Home Screen Loaded</Text>
      <FlashList
        data={travelData}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        estimatedItemSize={320}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 10,
    backgroundColor: '#F8F9FA',
  },
  headerText: {
    fontSize: 24,
    fontWeight: '800',
    color: '#0F172A',
    marginTop: 16,
    marginBottom: 12,
    marginHorizontal: 4,
    letterSpacing: 0.5,
  },
});

export default Home;
