package com.howitworks.body

import android.graphics.Bitmap
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.hasClickAction
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.test.click
import androidx.compose.ui.test.onAllNodesWithContentDescription
import com.howitworks.body.content.BodyRegion
import com.howitworks.body.content.Exploration
import com.howitworks.body.content.PartCatalog
import com.howitworks.body.content.SystemInfo
import com.howitworks.body.engine.PartId
import com.howitworks.body.engine.BodyModel
import com.howitworks.body.engine.RenderConfig
import com.howitworks.body.speech.SoundFx
import org.junit.Assert.assertEquals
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

/** The kid-first navigation: big targets, picture strip, step controls, and the grown-up gate in front of settings. */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [34], qualifiers = "w411dp-h891dp-port-xxhdpi")
class KidUiTest {
    @get:Rule
    val rule = createAndroidComposeRule<MainActivity>()

    @Before fun fineBodyPictures() { RenderConfig.synchronousFull = true }
    @After fun backToQuick() { RenderConfig.synchronousFull = false }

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
        val dir = File(System.getProperty("screenshot.dir") ?: "build/screenshots", "kid").apply { mkdirs() }
        val view = rule.activity.window.decorView
        val bmp = Bitmap.createBitmap(view.width, view.height, Bitmap.Config.ARGB_8888)
        view.draw(android.graphics.Canvas(bmp))
        File(dir, "$name.png").outputStream().use { bmp.compress(Bitmap.CompressFormat.PNG, 100, it) }
    }

    private fun start() {
        rule.mainClock.autoAdvance = false
        settle(1500)
        val deadline = System.nanoTime() + 90_000_000_000L
        while (System.nanoTime() < deadline && rule.onAllNodesWithContentDescription(string(R.string.cd_viewer)).fetchSemanticsNodes().isEmpty()) settle(250)
        settle(600)
    }

    private fun desc(id: Int) = rule.onNodeWithContentDescription(string(id))

    private fun assertTargetsAreBigEnough(where: String) {
        val minPx = 48f * rule.activity.resources.displayMetrics.density
        val nodes = rule.onAllNodes(hasClickAction()).fetchSemanticsNodes()
        assertTrue("$where has buttons", nodes.isNotEmpty())
        for (n in nodes) {
            val b = n.boundsInRoot
            if (b.width > 1f && b.height > 1f) {
                assertTrue("$where: a button is only ${b.width}x${b.height}px (needs at least ${minPx}px)", b.width >= minPx - 1f && b.height >= minPx - 1f)
            }
        }
    }

    private fun openRegion(region: BodyRegion) {
        rule.onNodeWithContentDescription(string(R.string.cd_open_part, string(Exploration[region].name))).performClick()
        settle(1600)
    }

    private fun openSystem(system: SystemInfo) {
        rule.onNodeWithContentDescription(string(R.string.cd_open_system, string(system.name))).performClick()
        settle(900)
    }

    @Test
    fun homeButtonsAreAllBigEnoughForSmallFingers() {
        start()
        shot("01-home")
        assertTargetsAreBigEnough("home")
        openRegion(BodyRegion.ARM)
        shot("02-arm-inside")
        assertTargetsAreBigEnough("inside")
    }

    @Test
    fun noViewTabsAreLeft() {
        start()
        for (old in listOf(R.string.layer_body, R.string.layer_inside, R.string.layer_bones, R.string.layer_muscles)) {
            assertTrue(rule.onAllNodesWithContentDescription(string(old)).fetchSemanticsNodes().isEmpty())
        }
    }

    @Test
    fun everySystemOfEveryPartCanBeOpenedAndClosed() {
        start()
        for (info in Exploration.ordered) {
            openRegion(info.region)
            for (system in info.systems) {
                openSystem(system)
                rule.onNodeWithText(string(PartCatalog[system.animation].steps[0])).assertIsDisplayed()
                desc(R.string.cd_back).performClick()
                settle(700)
            }
            desc(R.string.cd_home).performClick()
            settle(900)
            desc(R.string.cd_viewer).assertIsDisplayed()
        }
    }

    @Test
    fun stepControlsLetTheChildReplayAndStepThrough() {
        start()
        openRegion(BodyRegion.HEART)
        openSystem(Exploration[BodyRegion.HEART].systems.first { it.animation == PartId.HEART })
        rule.onNodeWithText(string(R.string.heart_1)).assertIsDisplayed()
        assertTargetsAreBigEnough("explain")
        shot("10-heart-explain")
        desc(R.string.cd_next_step).performClick(); settle(150)
        rule.onNodeWithText(string(R.string.heart_2)).assertIsDisplayed()
        desc(R.string.cd_next_step).performClick(); settle(150)
        rule.onNodeWithText(string(R.string.heart_3)).assertIsDisplayed()
        desc(R.string.cd_prev_step).performClick(); settle(150)
        rule.onNodeWithText(string(R.string.heart_2)).assertIsDisplayed()
        desc(R.string.cd_pause).performClick(); settle(1200)
        rule.onNodeWithText(string(R.string.heart_2)).assertIsDisplayed()
        desc(R.string.cd_play).assertIsDisplayed()
        desc(R.string.cd_replay).performClick(); settle(150)
        rule.onNodeWithText(string(R.string.heart_1)).assertIsDisplayed()
        desc(R.string.cd_home).performClick(); settle(900)
        desc(R.string.cd_viewer).assertIsDisplayed()
    }

    @Test
    fun theTurnButtonsAreOnTheHomeScreen() {
        start()
        desc(R.string.cd_rotate_left).performClick(); settle(600)
        desc(R.string.cd_rotate_right).performClick(); settle(600)
        desc(R.string.cd_viewer).assertIsDisplayed()
    }

    @Test
    fun settingsAreBehindTheGrownUpGate() {
        start()
        assertTrue("no settings on the home screen", rule.onAllNodesWithText(string(R.string.settings_title)).fetchSemanticsNodes().isEmpty())
        desc(R.string.cd_settings).performClick(); settle(400)
        rule.onNodeWithText(string(R.string.gate_title)).assertIsDisplayed()
        shot("20-parent-gate")
        // a wrong answer shows a friendly message and a new question, and does not open the settings
        var a = 0; var b = 0
        loop@ for (x in 6..9) for (y in 6..9) if (rule.onAllNodesWithText(string(R.string.gate_question, x, y)).fetchSemanticsNodes().isNotEmpty()) { a = x; b = y; break@loop }
        assertTrue(a != 0)
        val wrong = ((a * b + 11) % 90 + 10).toString().let { if (it.toInt() == a * b) "10" else it }
        wrong.forEach { rule.onNodeWithContentDescription(it.toString()).performClick() }
        settle(300)
        rule.onNodeWithText(string(R.string.gate_wrong)).assertIsDisplayed()
        assertTrue(rule.onAllNodesWithText(string(R.string.settings_title)).fetchSemanticsNodes().isEmpty())
        // the right answer opens them
        rule.solveParentGate({ x, y -> string(R.string.gate_question, x, y) }) { settle(700) }
        rule.onNodeWithText(string(R.string.settings_title)).assertIsDisplayed()
        rule.onNodeWithText(string(R.string.settings_privacy)).assertIsDisplayed()
        shot("21-settings")
        assertTargetsAreBigEnough("settings")
        desc(R.string.cd_home).performClick(); settle(600)
        desc(R.string.cd_viewer).assertIsDisplayed()
    }

    @Test
    fun theGateCanBeClosedWithoutAnswering() {
        start()
        desc(R.string.cd_settings).performClick(); settle(400)
        desc(R.string.cd_gate_close).performClick(); settle(400)
        assertTrue(rule.onAllNodesWithText(string(R.string.gate_title)).fetchSemanticsNodes().isEmpty())
        desc(R.string.cd_viewer).assertIsDisplayed()
    }

    @Test
    fun cartoonSoundsAreMadeFromScratch() {
        val fx = SoundFx(true)
        for (kind in SoundFx.Kind.entries) {
            val pcm = fx.synth(kind)
            assertTrue("$kind has sound", pcm.size > 500 && pcm.any { it.toInt() != 0 })
        }
        assertEquals(false, SoundFx(false).enabled)
    }
}
