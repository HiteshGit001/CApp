import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  PanResponder,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import AskAi from '../AskAi/AskAi';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const MIN_HEIGHT = SCREEN_HEIGHT * 0.5;
const MAX_HEIGHT = SCREEN_HEIGHT;

const Model = ({ visible, onClose }) => {
  const [shouldRender, setShouldRender] = useState(visible);
  const animatedHeight = useRef(new Animated.Value(0)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const lastHeight = useRef(0);

  useEffect(() => {
    if (visible) {
      setShouldRender(true);
      Animated.parallel([
        Animated.spring(animatedHeight, {
          toValue: MIN_HEIGHT,
          useNativeDriver: false,
          tension: 40,
          friction: 8,
        }),
        Animated.timing(backdropOpacity, {
          toValue: 1,
          duration: 250,
          useNativeDriver: false,
        }),
      ]).start(() => {
        lastHeight.current = MIN_HEIGHT;
      });
    } else {
      Animated.parallel([
        Animated.timing(animatedHeight, {
          toValue: 0,
          duration: 250,
          useNativeDriver: false,
        }),
        Animated.timing(backdropOpacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: false,
        }),
      ]).start(() => {
        setShouldRender(false);
        lastHeight.current = 0;
      });
    }
  }, [visible, animatedHeight, backdropOpacity]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        lastHeight.current = animatedHeight.__getValue();
      },
      onPanResponderMove: (evt, gestureState) => {
        // Dragging up reduces gestureState.dy (negative dy)
        // Dragging down increases gestureState.dy (positive dy)
        let newHeight = lastHeight.current - gestureState.dy;

        // Clamp between 50% and 100% of screen height
        if (newHeight < MIN_HEIGHT) {
          newHeight = MIN_HEIGHT;
        } else if (newHeight > MAX_HEIGHT) {
          newHeight = MAX_HEIGHT;
        }

        animatedHeight.setValue(newHeight);
      },
      onPanResponderRelease: () => {
        lastHeight.current = animatedHeight.__getValue();
      },
    })
  ).current;

  if (!shouldRender) return null;

  return (
    <View style={styles.wrapper} pointerEvents="box-none">
      {/* Backdrop */}
      {/* <Animated.View
        style={[
          styles.backdrop,
          {
            opacity: backdropOpacity,
          },
        ]}
      >
        <TouchableOpacity
          style={styles.backdropPressable}
          activeOpacity={1}
          onPress={onClose}
        />
      </Animated.View> */}

      {/* Bottom Sheet Modal */}
      <Animated.View
        style={[
          styles.sheet,
          {
            height: animatedHeight,
          },
        ]}
      >
        {/* Close "X" Button in Top Right */}
        <TouchableOpacity
          style={styles.closeXButton}
          onPress={onClose}
          activeOpacity={0.7}
        >
          <Text style={styles.closeXText}>✕</Text>
        </TouchableOpacity>

        {/* Drag handle area */}
        <View style={styles.dragArea} {...panResponder.panHandlers}>
          <View style={styles.dragHandle} />
        </View>

        {/* Modal content */}
        <View style={styles.content}>
          <AskAi />
        </View>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 99999,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15, 23, 42, 0.4)', // sleek slate/dark backdrop
  },
  backdropPressable: {
    flex: 1,
  },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: -10 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 24,
    overflow: 'hidden',
  },
  dragArea: {
    width: '100%',
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  dragHandle: {
    width: 40,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#E2E8F0', // slate-200 handle bar
  },
  content: {
    flex: 1,
    paddingHorizontal: 0,
    paddingBottom: 0,
  },
  titleText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 8,
  },
  bodyText: {
    fontSize: 14,
    color: '#64748B',
    lineHeight: 20,
    marginBottom: 24,
  },
  closeButton: {
    backgroundColor: '#F1F5F9',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButtonText: {
    color: '#475569',
    fontSize: 14,
    fontWeight: '600',
  },
  closeXButton: {
    position: 'absolute',
    top: 10,
    right: 16,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  closeXText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#64748B',
  },
});

export default Model;
