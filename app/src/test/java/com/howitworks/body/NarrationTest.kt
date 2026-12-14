package com.howitworks.body

import android.content.Context
import android.content.res.Configuration
import android.speech.tts.TextToSpeech
import android.speech.tts.Voice
import androidx.test.core.app.ApplicationProvider
import com.howitworks.body.i18n.AppLanguage
import com.howitworks.body.speech.NarrationClips
import com.howitworks.body.speech.Speaker
import com.howitworks.body.speech.VoiceState
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config
import org.robolectric.shadows.ShadowMediaPlayer
import org.robolectric.shadows.ShadowTextToSpeech
import org.robolectric.shadows.util.DataSource
import java.util.Locale

/** The pre-recorded cartoon narrator: clips are found by the text they say, and the phone's voice is only the fallback. */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [34])
class NarrationTest {
    private val context: Context = ApplicationProvider.getApplicationContext()
    private val narrated = Regex("""^(?:[a-z_]+_(?:1|2|3|fact)|cheer_[a-f])$""")

    @After
    fun reset() {
        NarrationClips.enabled = true
        ShadowMediaPlayer.resetStaticState()
    }

    private fun stringsFor(lang: AppLanguage): Map<String, String> {
        val config = Configuration(context.resources.configuration).apply { setLocale(Locale.forLanguageTag(lang.tag)) }
        val localized = context.createConfigurationContext(config)
        return R.string::class.java.fields.map { it.name }.filter { narrated.matches(it) }
            .associateWith { localized.getString(R.string::class.java.getField(it).getInt(null)) }
    }

    @Test
    fun clipIdsMatchWhatTheGeneratorWrites() {
        // tools/narration/narration_text.py computes the same ids
        assertEquals("bb4aa6a3b8", NarrationClips.clipId("Wow!"))
        assertEquals("bb4aa6a3b8", NarrationClips.clipId("  Wow!\n"))
        assertEquals("8efc131927", NarrationClips.clipId("Ух ты!"))
    }

    @Test
    fun everyLanguageHasMostOfItsNarration() {
        for (lang in AppLanguage.entries) {
            val clips = NarrationClips.load(context, Locale.forLanguageTag(lang.tag))
            val strings = stringsFor(lang)
            assertEquals("${lang.tag}: narrated strings", 78, strings.size)
            val missing = strings.filter { clips.pathFor(it.value) == null }.keys.sorted()
            // A few lines may be waiting for a re-recording after a text edit; the phone's voice covers those.
            assertTrue("${lang.tag}: ${missing.size} of 78 lines have no clip: $missing", missing.size <= 8)
        }
    }

    @Test
    fun aRecordedLanguageNeverNeedsAPhoneVoice() {
        val speaker = Speaker(context, Locale.US)
        shadowOf(ShadowTextToSpeech.getLastTextToSpeechInstance()).onInitListener.onInit(TextToSpeech.ERROR)
        assertEquals(VoiceState.Ready, speaker.state)
        assertTrue(speaker.ready)
    }

    @Test
    fun withoutClipsTheSpeakerFallsBackToThePhoneVoice() {
        NarrationClips.enabled = false
        val speaker = Speaker(context, Locale.US)
        shadowOf(ShadowTextToSpeech.getLastTextToSpeechInstance()).onInitListener.onInit(TextToSpeech.ERROR)
        assertEquals(VoiceState.Unavailable, speaker.state)
    }

    @Test
    fun aKnownCaptionPlaysItsClipAndAnEditedOneUsesTheFallbackVoice() {
        ShadowMediaPlayer.setMediaInfoProvider { ShadowMediaPlayer.MediaInfo(1500, 0) }
        ShadowTextToSpeech.addLanguageAvailability(Locale.US)
        ShadowTextToSpeech.addVoice(Voice("en-local", Locale.US, Voice.QUALITY_HIGH, Voice.LATENCY_LOW, false, emptySet()))
        val speaker = Speaker(context, Locale.US)
        val tts = ShadowTextToSpeech.getLastTextToSpeechInstance()
        shadowOf(tts).onInitListener.onInit(TextToSpeech.SUCCESS)

        val caption = context.getString(R.string.heart_1)
        assertNotNull("the heart caption has a clip", NarrationClips.load(context, Locale.US).pathFor(caption))
        speaker.speak(caption, cheer = context.getString(R.string.cheer_a))
        assertTrue("clip is playing", speaker.speaking)
        assertNull("the phone voice stays quiet", shadowOf(tts).lastSpokenText)

        speaker.speak("A caption somebody just edited and nobody has recorded yet.")
        assertEquals("A caption somebody just edited and nobody has recorded yet.", shadowOf(tts).lastSpokenText)
    }
}
