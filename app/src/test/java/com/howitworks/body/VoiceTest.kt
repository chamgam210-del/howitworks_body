package com.howitworks.body

import android.content.Context
import android.os.Looper
import android.speech.tts.TextToSpeech
import android.speech.tts.Voice
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.junit4.createEmptyComposeRule
import androidx.compose.ui.test.onAllNodesWithContentDescription
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.test.core.app.ActivityScenario
import androidx.test.core.app.ApplicationProvider
import com.howitworks.body.ui.Settings
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Assert.assertNotNull
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import org.robolectric.Shadows.shadowOf
import org.robolectric.shadows.ShadowTextToSpeech
import java.util.Locale

/** Read-aloud: uses the app language, only offline voices, and degrades gracefully when no voice is installed. */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [34], qualifiers = "w411dp-h891dp-port-xxhdpi")
class VoiceTest {
    @get:Rule
    val rule = createEmptyComposeRule()

    private val context: Context = ApplicationProvider.getApplicationContext()

    private fun voice(locale: Locale, network: Boolean) =
        Voice("${locale.toLanguageTag()}-${if (network) "net" else "local"}", locale, Voice.QUALITY_HIGH, Voice.LATENCY_LOW, network, emptySet())

    private fun settle(ms: Int = 500) = repeat(ms / 50) { rule.mainClock.advanceTimeBy(50); Thread.sleep(10) }

    private fun launch(): ActivityScenario<MainActivity> {
        val scenario = ActivityScenario.launch(MainActivity::class.java)
        rule.mainClock.autoAdvance = false
        repeat(40) { rule.mainClock.advanceTimeBy(50); Thread.sleep(10) }
        var viewerLabel = ""
        scenario.onActivity { a -> viewerLabel = a.getString(R.string.cd_viewer) }
        val deadline = System.nanoTime() + 90_000_000_000L
        while (System.nanoTime() < deadline && rule.onAllNodesWithContentDescription(viewerLabel).fetchSemanticsNodes().isEmpty()) { rule.mainClock.advanceTimeBy(50); Thread.sleep(20) }
        shadowOf(Looper.getMainLooper()).idle()
        // The test double never calls back by itself; report "engine ready" like a real engine would.
        scenario.onActivity {
            val tts = ShadowTextToSpeech.getLastTextToSpeechInstance()
            shadowOf(tts).onInitListener.onInit(TextToSpeech.SUCCESS)
        }
        settle(200)
        return scenario
    }

    private fun str(id: Int) = context.getString(id)

    @Test
    fun missingVoiceShowsAFriendlyDialogAndDoesNotTurnReadAloudOn() {
        Settings(context).updateLanguage("ja")
        launch().use { scenario ->
            val japanese = context.resources.let {
                var text = ""
                scenario.onActivity { a -> text = a.getString(R.string.tts_no_voice) }
                text
            }
            var offLabel = ""
            var gate: (Int, Int) -> String = { _, _ -> "" }
            scenario.onActivity { a -> offLabel = a.getString(R.string.cd_read_aloud_off); gate = { x, y -> a.getString(R.string.gate_question, x, y) } }
            rule.onNodeWithContentDescription(offLabel).performClick()
            settle()
            rule.solveParentGate(gate) { settle(600) }
            rule.onNodeWithText(japanese).assertIsDisplayed()
            rule.onNodeWithText("日本語").assertIsDisplayed()
            scenario.onActivity { a -> rule.onNodeWithText(a.getString(R.string.not_now)).performClick() }
            settle()
            // nothing can be read aloud without a voice, so the button still says "off"
            rule.onNodeWithContentDescription(offLabel).assertIsDisplayed()
        }
    }

    @Test
    fun onlyNetworkVoicesCountAsMissing() {
        Settings(context).updateLanguage("es")
        ShadowTextToSpeech.addLanguageAvailability(Locale("es", "ES"))
        ShadowTextToSpeech.addVoice(voice(Locale("es", "ES"), network = true))
        launch().use { scenario ->
            var offLabel = ""
            var noVoice = ""
            var gate: (Int, Int) -> String = { _, _ -> "" }
            scenario.onActivity { a ->
                offLabel = a.getString(R.string.cd_read_aloud_off); noVoice = a.getString(R.string.tts_no_voice)
                gate = { x, y -> a.getString(R.string.gate_question, x, y) }
            }
            rule.onNodeWithContentDescription(offLabel).performClick()
            settle()
            rule.solveParentGate(gate) { settle(600) }
            rule.onNodeWithText(noVoice).assertIsDisplayed()
        }
    }

    @Test
    fun offlineVoiceReadsTheCaptionInTheChosenLanguage() {
        Settings(context).updateLanguage("es")
        ShadowTextToSpeech.addLanguageAvailability(Locale("es", "ES"))
        ShadowTextToSpeech.addVoice(voice(Locale("es", "ES"), network = true))
        val local = voice(Locale("es", "ES"), network = false)
        ShadowTextToSpeech.addVoice(local)
        launch().use { scenario ->
            var offLabel = ""
            var onLabel = ""
            var inside = ""
            scenario.onActivity { a ->
                offLabel = a.getString(R.string.cd_read_aloud_off)
                onLabel = a.getString(R.string.cd_read_aloud_on)
                inside = a.getString(R.string.layer_inside)
            }
            // read aloud starts switched on, and the child can switch it off and on again
            rule.onNodeWithContentDescription(onLabel).assertIsDisplayed()
            assertEquals(true, Settings(context).readAloud)
            rule.onNodeWithContentDescription(onLabel).performClick()
            settle()
            rule.onNodeWithContentDescription(offLabel).assertIsDisplayed()
            assertEquals(false, Settings(context).readAloud)
            rule.onNodeWithContentDescription(offLabel).performClick()
            settle()
            assertEquals(true, Settings(context).readAloud)

            val tts = ShadowTextToSpeech.getLastTextToSpeechInstance()
            assertNotNull(tts)
            assertEquals(local.name, tts.voice.name)
        }
    }

    @Test
    fun partsHaveTheirOwnCartoonVoices() {
        val voices = com.howitworks.body.engine.PartId.entries.map { com.howitworks.body.speech.voiceFor(it) }
        assertTrue("every voice stays in a range engines accept", voices.all { it.pitch in 0.5f..2f && it.rate in 0.5f..1.5f })
        assertTrue("the voices are not all the same", voices.map { it.pitch }.toSet().size >= 8)
        val stomach = com.howitworks.body.speech.voiceFor(com.howitworks.body.engine.PartId.STOMACH)
        val nose = com.howitworks.body.speech.voiceFor(com.howitworks.body.engine.PartId.NOSE)
        assertTrue("the tummy is deeper than the nose", stomach.pitch < nose.pitch)
    }

    @Test
    fun anExclamationIsSpokenBeforeTheCaption() {
        ShadowTextToSpeech.addLanguageAvailability(Locale.US)
        ShadowTextToSpeech.addVoice(voice(Locale.US, network = false))
        val speaker = com.howitworks.body.speech.Speaker(context, Locale.US)
        val tts = ShadowTextToSpeech.getLastTextToSpeechInstance()
        shadowOf(tts).onInitListener.onInit(TextToSpeech.SUCCESS)
        assertTrue(speaker.ready)
        speaker.speak("Squeeze!", com.howitworks.body.speech.VoiceProfile(1.4f, 0.9f), cheer = "Wow!")
        assertEquals("Squeeze!", shadowOf(tts).lastSpokenText)
        assertEquals(TextToSpeech.QUEUE_ADD, shadowOf(tts).queueMode)
    }
}
