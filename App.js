/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import React, { useState, useEffect } from 'react';
import { StatusBar, StyleSheet, useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { store } from './src/redux/store';
import Home from './src/screens/Home';
import OverLayy from './src/performance/OverLayy';
import FrameSampler from './src/performance/hooks/FrameSampler';
import AskAiTrigger from './src/components/AskAi/AskAiTrigger';
import Model from './src/components/Model/Model';

function App() {
  const isDarkMode = useColorScheme() === 'dark';
  const [sampler, setSampler] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  useEffect(() => {
    const newSampler = new FrameSampler();
    setSampler(newSampler);
    newSampler.start();

    return () => {
      newSampler.stop();
    };
  }, []);

  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
        <Home />
        {sampler && <OverLayy sampler={sampler} />}
        <AskAiTrigger onPress={() => setModalVisible(true)} />
        <Model visible={modalVisible} onClose={() => setModalVisible(false)} />
      </SafeAreaProvider>
    </Provider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default App;
