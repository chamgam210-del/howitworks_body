package com.howitworks.body.speech

import android.content.ActivityNotFoundException
import android.content.Context
import android.content.Intent
import android.os.Bundle
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import android.speech.tts.Voice
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import java.util.Locale

enum class VoiceState {
    /** The speech engine is still starting up. */
    Loading,

    /** An on-device voice for the app language is ready. */
    Ready,

    /** The engine works, but this phone has no offline voice for the app language yet. */
    MissingVoice,

    /** No speech engine at all. */
    Unavailable,
}

/** How a character sounds: [pitch] and [rate] are TextToSpeech multipliers (1.0 is normal). */
class VoiceProfile(val pitch: Float, val rate: Float)

/**
 * Read-aloud in the language of the app. The cartoon narrator's pre-recorded clips ([NarrationClips]) come first;
 * for any line without a clip, and for languages without clips, the device's own text-to-speech engine reads it.
 *
 * Only on-device voices are used: voices that need the network are never selected, and every request also
 * asks the engine not to use network synthesis. When there is no offline voice for [locale] the state becomes
 * [VoiceState.MissingVoice] and nothing is spoken (reading Arabic text with an English voice would only
 * confuse a child); the UI then offers to install the voice data. Nothing is recorded or sent anywhere.
 */
class Speaker(private val appContext: Context, val locale: Locale) {
    private var tts: TextToSpeech? = null
    @Suppress("DEPRECATION")
    private val params = Bundle().apply {
        putBoolean(TextToSpeech.Engine.KEY_FEATURE_NETWORK_SYNTHESIS, false)
    }

    private val clips = NarrationClips.load(appContext, locale)
    private val clipPlayer = ClipPlayer(appContext.assets) { speaking = it }

    private var ttsState by mutableStateOf(VoiceState.Loading)

    /** With bundled narration for this language nothing needs installing, so reading aloud is always ready. */
    val state: VoiceState get() = if (clips.isAvailable) VoiceState.Ready else ttsState
    var speaking by mutableStateOf(false)
        private set

    val ready: Boolean get() = state == VoiceState.Ready

    private var initStatus: Int? = null

    init {
        val engine = TextToSpeech(appContext.applicationContext) { status ->
            initStatus = status
            tts?.let { finishInit(it) }
        }
        tts = engine
        // Some engines (and test doubles) report back before the constructor returns.
        if (initStatus != null) finishInit(engine)
    }

    private fun finishInit(engine: TextToSpeech) {
        if (initStatus != TextToSpeech.SUCCESS) {
            ttsState = VoiceState.Unavailable
            return
        }
        ttsState = if (selectOfflineVoice(engine)) VoiceState.Ready else VoiceState.MissingVoice
        if (ttsState == VoiceState.Ready) {
            engine.setSpeechRate(0.92f)
            engine.setPitch(1.1f)
            engine.setOnUtteranceProgressListener(object : UtteranceProgressListener() {
                override fun onStart(utteranceId: String?) { speaking = true }
                override fun onDone(utteranceId: String?) { speaking = false }

                @Deprecated("Deprecated in Java")
                override fun onError(utteranceId: String?) { speaking = false }
            })
        }
    }

    /** Picks the best installed, network-free voice for [locale]. Returns false if there is none. */
    private fun selectOfflineVoice(engine: TextToSpeech): Boolean {
        val available = engine.isLanguageAvailable(locale)
        if (available < TextToSpeech.LANG_AVAILABLE) return false

        val voices: List<Voice> = runCatching { engine.voices?.toList() }.getOrNull().orEmpty()
        val forLanguage = voices.filter { it.locale.language == locale.language }
        if (voices.isEmpty() || forLanguage.isEmpty()) {
            // Older engines do not list voices; trust the engine's own answer and rely on the offline request flag.
            return engine.setLanguage(locale) >= TextToSpeech.LANG_AVAILABLE
        }
        val best = forLanguage
            .filter { !it.isNetworkConnectionRequired && TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED !in it.features }
            .maxWithOrNull(
                compareBy<Voice> { if (it.locale.country == locale.country) 1 else 0 }
                    .thenBy { it.quality }
                    .thenByDescending { it.latency },
            ) ?: return false
        return engine.setVoice(best) == TextToSpeech.SUCCESS
    }

    fun speak(text: String, profile: VoiceProfile = DEFAULT_PROFILE, cheer: String? = null) {
        clips.pathFor(text)?.let { clip ->
            val played = clipPlayer.play(listOfNotNull(cheer?.let(clips::pathFor), clip))
            if (played) {
                tts?.stop()
                return
            }
        }
        val engine = tts ?: return
        if (ttsState != VoiceState.Ready) return
        var queue = TextToSpeech.QUEUE_FLUSH
        if (cheer != null) {
            // a short, higher and faster exclamation first, then the caption in the character's own voice
            engine.setPitch((profile.pitch * 1.25f).coerceAtMost(2f))
            engine.setSpeechRate((profile.rate * 1.1f).coerceAtMost(2f))
            engine.speak(cheer, queue, params, "how-it-works-cheer")
            queue = TextToSpeech.QUEUE_ADD
        }
        engine.setPitch(profile.pitch)
        engine.setSpeechRate(profile.rate)
        engine.speak(text, queue, params, "how-it-works")
    }

    companion object {
        val DEFAULT_PROFILE = VoiceProfile(1.1f, 0.92f)
    }

    fun stop() {
        clipPlayer.stop()
        tts?.stop()
        speaking = false
    }

    fun shutdown() {
        clipPlayer.stop()
        tts?.stop()
        tts?.shutdown()
        tts = null
        ttsState = VoiceState.Unavailable
    }

    /** Opens the system screen where the voice data for this language can be downloaded. Returns false if there is none. */
    fun openVoiceInstaller(context: Context): Boolean {
        val intents = listOf(
            Intent(TextToSpeech.Engine.ACTION_INSTALL_TTS_DATA),
            Intent("com.android.settings.TTS_SETTINGS"),
        )
        for (intent in intents) {
            try {
                context.startActivity(intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
                return true
            } catch (_: ActivityNotFoundException) {
                // try the next one
            } catch (_: SecurityException) {
                // try the next one
            }
        }
        return false
    }
}
