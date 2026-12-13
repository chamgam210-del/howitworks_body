package com.howitworks.body

import android.graphics.Bitmap
import android.view.View
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.click
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.onAllNodesWithContentDescription
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performTouchInput
import com.howitworks.body.engine.BodyModel
import com.howitworks.body.engine.RenderConfig
import com.howitworks.body.engine.Layer
import com.howitworks.body.engine.LayerScene
import com.howitworks.body.engine.PartId
import com.howitworks.body.engine.SceneRenderer
import com.howitworks.body.i18n.AppLanguage
import com.howitworks.body.ui.Settings
import com.howitworks.body.ui.ViewerCamera
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.After
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import java.io.File

/**
 * Drives the real language picker and checks that the whole UI (labels, captions, facts, layout direction)
 * switches language, that the choice is remembered, and saves screenshots of several languages.
 */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [34], qualifiers = "w411dp-h891dp-port-xxhdpi")
class LocalizationTest {
    @get:Rule
    val rule = createAndroidComposeRule<MainActivity>()

    @Before fun fineBodyPictures() { RenderConfig.synchronousFull = true }
    @After fun backToQuick() { RenderConfig.synchronousFull = false }

    private val parts by lazy { BodyModel.build() }

    private fun string(id: Int, vararg args: Any) = rule.activity.getString(id, *args)

    private fun settle(ms: Long = 600) {
        var left = ms
        while (left > 0) {
            rule.mainClock.advanceTimeBy(50)
            Thread.sleep(15)
            left -= 50
        }
    }

    private fun shot(name: String) {
        val dir = File(System.getProperty("screenshot.dir") ?: "build/screenshots", "i18n").apply { mkdirs() }
        val view = rule.activity.window.decorView
        val bmp = Bitmap.createBitmap(view.width, view.height, Bitmap.Config.ARGB_8888)
        view.draw(android.graphics.Canvas(bmp))
        File(dir, "$name.png").outputStream().use { bmp.compress(Bitmap.CompressFormat.PNG, 100, it) }
    }

    private fun start() {
        rule.mainClock.autoAdvance = false
        settle(1500)
    }

    private fun viewer() = rule.onNodeWithContentDescription(string(R.string.cd_viewer))

    private fun openPicker() {
        rule.onNodeWithContentDescription(string(R.string.cd_settings)).performClick()
        settle(400)
        rule.solveParentGate({ a, b -> string(R.string.gate_question, a, b) }) { settle(600) }
        rule.onNodeWithContentDescription(string(R.string.cd_language)).performClick()
        settle(500)
    }

    private fun pick(language: AppLanguage) {
        openPicker()
        rule.onNodeWithContentDescription(language.nativeName).performClick()
        settle(1500)
        waitForViewer()
    }

    private fun waitForViewer() {
        var waited = 0
        while (waited < 10_000 && rule.onAllNodesWithContentDescription(string(R.string.cd_viewer)).fetchSemanticsNodes().isEmpty()) {
            settle(250); waited += 250
        }
    }

    private fun tapPart(layer: Layer, id: PartId) {
        val node = viewer()
        val size = node.fetchSemanticsNode().size
        val r = SceneRenderer(LayerScene(layer, parts))
        r.update(ViewerCamera.DEFAULT_YAW, ViewerCamera.DEFAULT_PITCH, 1f, 0f, 0f, size.width.toFloat(), size.height.toFloat(), Settings.SKIN_TONES[1], null)
        val a = r.anchors().first { it.id == id && it.visible }
        node.performTouchInput { click(Offset(a.x, a.y)) }
        settle(900)
    }

    private fun openHeart() {
        rule.onNodeWithContentDescription(string(R.string.layer_inside)).performClick()
        settle(500)
        tapPart(Layer.INSIDE, PartId.HEART)
    }

    private fun backToBody() {
        rule.onNodeWithContentDescription(string(R.string.cd_close)).performClick()
        settle(600)
    }

    @Test
    fun pickerListsEveryLanguageInItsOwnName() {
        start()
        openPicker()
        rule.onNodeWithText(string(R.string.language_title)).assertIsDisplayed()
        rule.onNodeWithContentDescription(string(R.string.language_auto)).assertIsDisplayed()
        AppLanguage.entries.forEach { rule.onNodeWithContentDescription(it.nativeName).assertExists() }
        shot("00-picker-en")
    }

    @Test
    fun spanishSwitchesTheWholeAppAndIsRemembered() {
        start()
        pick(AppLanguage.SPANISH)
        assertEquals("es", rule.activity.resources.configuration.locales[0].language)
        assertEquals("es", Settings.savedLanguage(rule.activity))
        assertEquals("Corazón", string(R.string.part_heart))
        viewer().assertExists()
        shot("10-es-home")
        openHeart()
        rule.onNodeWithText(string(R.string.heart_1)).assertIsDisplayed()
        rule.onNodeWithText("Corazón").assertIsDisplayed()
        shot("11-es-heart")
        rule.onNodeWithText(string(R.string.did_you_know), substring = true).performClick()
        settle(300)
        rule.onNodeWithText(string(R.string.heart_fact)).assertIsDisplayed()
        shot("12-es-fact")
        backToBody()
    }

    @Test
    fun autoGoesBackToTheDeviceLanguage() {
        start()
        pick(AppLanguage.GERMAN)
        assertEquals("Herz", string(R.string.part_heart))
        openPicker()
        rule.onNodeWithContentDescription(string(R.string.language_auto)).performClick()
        settle(1500)
        assertNull(Settings.savedLanguage(rule.activity))
        assertEquals("Heart", string(R.string.part_heart))
    }

    @Test
    fun arabicIsRightToLeft() {
        start()
        pick(AppLanguage.ARABIC)
        assertEquals(View.LAYOUT_DIRECTION_RTL, rule.activity.resources.configuration.layoutDirection)
        assertEquals("القلب", string(R.string.part_heart))
        shot("20-ar-home")
        openPicker()
        shot("21-ar-picker")
        rule.onNodeWithContentDescription(AppLanguage.ARABIC.nativeName).performClick()
        settle(1500)
        waitForViewer()
        openHeart()
        rule.onNodeWithText(string(R.string.heart_1)).assertIsDisplayed()
        // the back button sits on the right in a right-to-left layout
        val back = rule.onNodeWithContentDescription(string(R.string.cd_close)).fetchSemanticsNode()
        val root = rule.activity.window.decorView.width
        assertTrue("back button should be on the right side", back.boundsInRoot.center.x > root / 2f)
        shot("22-ar-heart")
        backToBody()
    }

    @Test
    fun everyLanguageOpensTheHeartInItsOwnWords() {
        start()
        for (lang in AppLanguage.entries.filter { it != AppLanguage.ENGLISH && it != AppLanguage.SPANISH && it != AppLanguage.ARABIC }) {
            pick(lang)
            assertEquals(lang.tag, rule.activity.resources.configuration.locales[0].language)
            val heart = string(R.string.part_heart)
            assertTrue("$heart should differ from English", heart != "Heart")
            shot("30-${lang.tag}-home")
            openHeart()
            assertTrue(rule.onAllNodesWithText(string(R.string.heart_1)).fetchSemanticsNodes().isNotEmpty())
            shot("31-${lang.tag}-heart")
            backToBody()
            rule.onNodeWithContentDescription(string(R.string.layer_body)).performClick()
            settle(300)
        }
    }
}
