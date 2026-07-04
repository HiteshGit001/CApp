package com.capp

import android.view.Choreographer
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.WritableMap
import com.facebook.react.modules.core.DeviceEventManagerModule
import com.facebook.react.bridge.UiThreadUtil
import java.util.ArrayList
import java.util.Collections

class FPSModule(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {

    private var choreographer: Choreographer? = null
    private var frameCallback: Choreographer.FrameCallback? = null
    private var previousFrameTimeNanos: Long = 0
    private var startTimeNanos: Long = 0
    private var isMonitoring = false

    private val frameTimesMs = ArrayList<Double>()
    private var totalFrameDrops = 0

    override fun getName(): String {
        return "FPSModule"
    }

    @ReactMethod
    fun startMonitoring() {
        if (isMonitoring) return
        isMonitoring = true
        previousFrameTimeNanos = 0
        startTimeNanos = 0
        totalFrameDrops = 0
        frameTimesMs.clear()

        UiThreadUtil.runOnUiThread {
            choreographer = Choreographer.getInstance()
            frameCallback = object : Choreographer.FrameCallback {
                override fun doFrame(frameTimeNanos: Long) {
                    if (!isMonitoring) return

                    if (startTimeNanos == 0L) {
                        startTimeNanos = frameTimeNanos
                    }

                    if (previousFrameTimeNanos > 0L) {
                        val frameTimeDiffNanos = frameTimeNanos - previousFrameTimeNanos
                        val frameTimeMs = frameTimeDiffNanos / 1_000_000.0
                        frameTimesMs.add(frameTimeMs)

                        // If frame time is > 17.0 ms, count as a dropped frame
                        if (frameTimeMs > 17.0) {
                            totalFrameDrops++
                        }

                        val elapsedNanos = frameTimeNanos - startTimeNanos
                        if (elapsedNanos >= 1_000_000_000L) { // 1 second has elapsed
                            calculateAndSendMetrics(elapsedNanos)
                            
                            // Reset for next window
                            startTimeNanos = frameTimeNanos
                        }
                    }
                    previousFrameTimeNanos = frameTimeNanos
                    choreographer?.postFrameCallback(this)
                }
            }
            choreographer?.postFrameCallback(frameCallback)
        }
    }

    private fun calculateAndSendMetrics(elapsedNanos: Long) {
        if (frameTimesMs.isEmpty()) return

        // Sort to compute percentiles
        Collections.sort(frameTimesMs)
        val size = frameTimesMs.size

        // Calculate FPS based on actual frame count in this elapsed duration
        val fps = (size * 1_000_000_000L) / elapsedNanos

        // p50 (Median)
        val p50Index = (size * 0.50).toInt().coerceIn(0, size - 1)
        val p50 = frameTimesMs[p50Index]

        // p95
        val p95Index = (size * 0.95).toInt().coerceIn(0, size - 1)
        val p95 = frameTimesMs[p95Index]

        // Create writable map payload
        val params = Arguments.createMap().apply {
            putInt("fps", fps.toInt())
            putDouble("p50", Math.round(p50 * 10.0) / 10.0)
            putDouble("p95", Math.round(p95 * 10.0) / 10.0)
            putInt("frameDrops", totalFrameDrops)
        }

        sendFPSEvent(params)

        // Clear the window frames
        frameTimesMs.clear()
    }

    @ReactMethod
    fun stopMonitoring() {
        isMonitoring = false
        UiThreadUtil.runOnUiThread {
            if (choreographer != null && frameCallback != null) {
                choreographer?.removeFrameCallback(frameCallback)
            }
        }
    }

    @ReactMethod
    fun addListener(eventName: String) {
        // Required boilerplate for React Native NativeEventEmitter
    }

    @ReactMethod
    fun removeListeners(count: Int) {
        // Required boilerplate for React Native NativeEventEmitter
    }

    private fun sendFPSEvent(params: WritableMap) {
        if (reactApplicationContext.hasActiveReactInstance()) {
            reactApplicationContext
                .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
                .emit("onFPSUpdate", params)
        }
    }
}
