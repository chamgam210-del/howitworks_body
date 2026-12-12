package com.howitworks.body

import android.content.Context
import android.os.Looper
import android.speech.tts.TextToSpeech
import android.speech.tts.Voice
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.junit4.createEmptyComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.test.core.app.ActivityScenario
import androidx.test.core.app.ApplicationProvider
import com.howitworks.body.ui.Settings
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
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
            scenario.onActivity { a -> offLabel = a.getString(R.string.cd_read_aloud_off) }
            rule.onNodeWithContentDescription(offLabel).performClick()
            settle()
            rule.onNodeWithText(japanese).assertIsDisplayed()
            rule.onNodeWithText("日本語").assertIsDisplayed()
            scenario.onActivity { a -> rule.onNodeWithText(a.getString(R.string.not_now)).performClick() }
            settle()
            assertFalse(Settings(context).readAloud)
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
            scenario.onActivity { a -> offLabel = a.getString(R.string.cd_read_aloud_off); noVoice = a.getString(R.string.tts_no_voice) }
            rule.onNodeWithContentDescription(offLabel).performClick()
            settle()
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
            rule.onNodeWithContentDescription(offLabel).performClick()
            settle()
            rule.onNodeWithContentDescription(onLabel).assertIsDisplayed()
            assertEquals(true, Settings(context).readAloud)

            val tts = ShadowTextToSpeech.getLastTextToSpeechInstance()
            assertNotNull(tts)
            assertEquals(local.name, tts.voice.name)
        }
    }
}
