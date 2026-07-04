import { NativeModules, DeviceEventEmitter, Platform } from 'react-native';

export default class FrameSampler {
  constructor() {
    this.timestamps = [];
    this.fps = 0;
    this.running = false;
    this.eventSubscription = null;

    // Cache metrics object
    this.metrics = {
      fps: 0,
      p50: 0,
      p95: 0,
      frameDrops: 0
    };
  }

  start() {
    if (this.running) return;
    this.running = true;

    // Use Native Android module with DeviceEventEmitter directly to avoid NativeEventEmitter wrapper limitations
    if (Platform.OS === 'android' && NativeModules.FPSModule) {
      try {
        NativeModules.FPSModule.startMonitoring();
        this.eventSubscription = DeviceEventEmitter.addListener('onFPSUpdate', (data) => {
          if (typeof data === 'number') {
            // Backward compatibility fallback if the Android binary has not been rebuilt yet
            this.metrics = {
              fps: data,
              p50: 0,
              p95: 0,
              frameDrops: 0
            };
          } else if (data && typeof data === 'object') {
            // New metrics format from the latest native module
            this.metrics = {
              fps: typeof data.fps === 'number' ? data.fps : 0,
              p50: typeof data.p50 === 'number' ? data.p50 : 0,
              p95: typeof data.p95 === 'number' ? data.p95 : 0,
              frameDrops: typeof data.frameDrops === 'number' ? data.frameDrops : 0
            };
          }
        });
        return;
      } catch (error) {
        console.warn('Native FPS module subscription failed, falling back to JS loop:', error);
      }
    }

    // Fallback recursive loop for JS thread vsync monitoring (e.g. iOS, tests, web)
    if (typeof process !== 'undefined' && process.env.NODE_ENV === 'test') return;

    const tick = (now) => {
      if (!this.running) return;

      const current = now || Date.now();
      this.timestamps.push(current);

      this.removeExpiredTimestamps(current);
      this.calculateFallbackMetrics();

      requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  }

  removeExpiredTimestamps(now) {
    const threshold = now - 1000;
    while (this.timestamps.length > 0 && this.timestamps[0] < threshold) {
      this.timestamps.shift();
    }
  }

  calculateFallbackMetrics() {
    if (this.timestamps.length < 2) {
      this.metrics = { fps: this.timestamps.length, p50: 0, p95: 0, frameDrops: 0 };
      return;
    }

    const deltas = [];
    let drops = 0;
    for (let i = 1; i < this.timestamps.length; i++) {
      const delta = this.timestamps[i] - this.timestamps[i - 1];
      deltas.push(delta);
      if (delta > 17.0) {
        drops++;
      }
    }

    if (deltas.length === 0) {
      this.metrics = { fps: 0, p50: 0, p95: 0, frameDrops: 0 };
      return;
    }

    deltas.sort((a, b) => a - b);
    const p50 = deltas[Math.floor(deltas.length * 0.5)];
    const p95 = deltas[Math.floor(deltas.length * 0.95)];

    this.metrics = {
      fps: this.timestamps.length,
      p50: parseFloat(p50.toFixed(1)),
      p95: parseFloat(p95.toFixed(1)),
      frameDrops: drops
    };
  }

  stop() {
    this.running = false;
    
    // Stop native monitoring if active
    if (Platform.OS === 'android' && NativeModules.FPSModule) {
      try {
        NativeModules.FPSModule.stopMonitoring();
      } catch (error) {
        console.warn('Native FPS module stop failed:', error);
      }
      if (this.eventSubscription) {
        this.eventSubscription.remove();
        this.eventSubscription = null;
      }
    }

    this.timestamps = [];
    this.metrics = { fps: 0, p50: 0, p95: 0, frameDrops: 0 };
  }

  getMetrics() {
    return this.metrics;
  }
}

// export default class FrameSampler {
//   constructor() {
//     this.timestamps = [];
//     this.fps = 0;
//     this.running = false;
//   }

//   start() {
//     if (this.running || (typeof process !== 'undefined' && process.env.NODE_ENV === 'test')) return;
//     this.running = true;

//     const tick = (now) => {
//       if (!this.running) return;

//       const current = now || Date.now();
//       this.timestamps.push(current);

//       this.removeExpiredTimestamps(current);
//       this.fps = this.timestamps.length;

//       requestAnimationFrame(tick);
//     };

//     requestAnimationFrame(tick);
//   }

//   removeExpiredTimestamps(now) {
//     const threshold = now - 1000;
//     while (this.timestamps.length > 0 && this.timestamps[0] < threshold) {
//       this.timestamps.shift();
//     }
//   }

//   stop() {
//     this.running = false;
//     this.timestamps = [];
//     this.fps = 0;
//   }

//   getFps() {
//     return this.fps;
//   }
// }
