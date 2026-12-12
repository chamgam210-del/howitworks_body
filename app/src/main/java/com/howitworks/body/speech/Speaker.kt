package com.howitworks.body.speech

import android.content.Context
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import java.util.Locale

/**
 * Read-aloud using the device's own text-to-speech engine. Offline voices are preferred and
 * nothing is recorded or sent anywhere by this app.
 */
class Speaker(context: Context) {
    private var tts: TextToSpeech? = null

    var ready by mutableStateOf(false)
        private set
    var unavailable by mutableStateOf(false)
        private set
    var speaking by mutableStateOf(false)
        private set

    init {
        tts = TextToSpeech(context.applicationContext) { status ->
            val engine = tts
            if (status != TextToSpeech.SUCCESS || engine == null) {
                unavailable = true
            } else {
                val lang = engine.setLanguage(Locale.getDefault())
                if (lang == TextToSpeech.LANG_MISSING_DATA || lang == TextToSpeech.LANG_NOT_SUPPORTED) {
                    engine.setLanguage(Locale.US)
                }
                engine.setSpeechRate(0.92f)
                engine.setPitch(1.1f)
                preferOfflineVoice(engine)
                engine.setOnUtteranceProgressListener(object : UtteranceProgressListener() {
                    override fun onStart(utteranceId: String?) { speaking = true }
                    override fun onDone(utteranceId: String?) { speaking = false }

                    @Deprecated("Deprecated in Java")
                    override fun onError(utteranceId: String?) { speaking = false }
                })
                ready = true
            }
        }
    }

    private fun preferOfflineVoice(engine: TextToSpeech) {
        runCatching {
            val current = engine.voice
            if (current != null && !current.isNetworkConnectionRequired) return
            val offline = engine.voices
                ?.filter { !it.isNetworkConnectionRequired && it.locale.language == engine.language?.language }
                ?.maxByOrNull { it.quality }
            if (offline != null) engine.voice = offline
        }
    }

    fun speak(text: String) {
        val engine = tts ?: return
        if (!ready) return
        engine.speak(text, TextToSpeech.QUEUE_FLUSH, null, "how-it-works")
    }

    fun stop() {
        tts?.stop()
        speaking = false
    }

    fun shutdown() {
        tts?.stop()
        tts?.shutdown()
        tts = null
        ready = false
    }
}
