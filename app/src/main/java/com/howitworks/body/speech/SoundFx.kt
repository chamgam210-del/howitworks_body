package com.howitworks.body.speech

import android.media.AudioAttributes
import android.media.AudioFormat
import android.media.AudioTrack
import kotlin.math.PI
import kotlin.math.exp
import kotlin.math.sin

/**
 * Tiny cartoon sound effects (pop, boing, whoosh, ta-da) that are made up on the fly from sine waves.
 * Nothing is downloaded or recorded: it is plain maths played through the speaker.
 */
class SoundFx(var enabled: Boolean = true) {
    enum class Kind { POP, BOING, WHOOSH, TADA, TICK }

    private val rate = 22050

    fun play(kind: Kind) {
        if (!enabled) return
        val samples = synth(kind)
        Thread {
            runCatching {
                val track = AudioTrack.Builder()
                    .setAudioAttributes(AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_GAME).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build())
                    .setAudioFormat(AudioFormat.Builder().setEncoding(AudioFormat.ENCODING_PCM_16BIT).setSampleRate(rate).setChannelMask(AudioFormat.CHANNEL_OUT_MONO).build())
                    .setBufferSizeInBytes(samples.size * 2)
                    .setTransferMode(AudioTrack.MODE_STATIC)
                    .build()
                track.write(samples, 0, samples.size)
                track.play()
                Thread.sleep(samples.size * 1000L / rate + 80)
                track.release()
            }
        }.apply { isDaemon = true }.start()
    }

    internal fun synth(kind: Kind): ShortArray = when (kind) {
        Kind.POP -> tone(0.11f) { u -> 520f + 700f * u } .envelope(decay = 30f)
        Kind.TICK -> tone(0.06f) { 900f }.envelope(decay = 60f)
        Kind.BOING -> tone(0.45f) { u -> 260f + 120f * sin(u * 40f) * (1f - u) + 80f * (1f - u) }.envelope(decay = 6f)
        Kind.WHOOSH -> tone(0.3f) { u -> 300f + 900f * u }.envelope(decay = 7f, shape = 0.5f)
        Kind.TADA -> notes(floatArrayOf(523f, 659f, 784f, 1047f), 0.11f)
    }

    private fun tone(seconds: Float, freqAt: (Float) -> Float): DoubleArray {
        val n = (seconds * rate).toInt()
        val out = DoubleArray(n)
        var phase = 0.0
        for (i in 0 until n) {
            phase += 2 * PI * freqAt(i / n.toFloat()) / rate
            out[i] = sin(phase)
        }
        return out
    }

    private fun DoubleArray.envelope(decay: Float, shape: Float = 0f): ShortArray = ShortArray(size) { i ->
        val u = i / size.toFloat()
        val attack = (i / (rate * 0.004f)).coerceAtMost(1f)
        val env = attack * exp(-decay * u * (1f - shape * 0.5f)) * (if (shape > 0f) sin(u * PI.toFloat()) else 1f)
        (this[i] * env * 0.3 * Short.MAX_VALUE).toInt().toShort()
    }

    private fun notes(freqs: FloatArray, each: Float): ShortArray {
        val parts = freqs.map { f -> tone(each) { f }.envelope(decay = 9f) }
        return parts.fold(ShortArray(0)) { acc, p -> acc + p }
    }
}
