package com.howitworks.body

import android.graphics.Bitmap
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.click
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onAllNodesWithContentDescription
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.test.pinch
import androidx.compose.ui.test.swipe
import com.howitworks.body.engine.BodyModel
import com.howitworks.body.engine.RenderConfig
import com.howitworks.body.engine.Layer
import com.howitworks.body.engine.LayerScene
import com.howitworks.body.engine.PartId
import com.howitworks.body.engine.SceneRenderer
import com.howitworks.body.engine.V3
import com.howitworks.body.content.BodyRegion
import com.howitworks.body.content.Exploration
import com.howitworks.body.ui.Settings
import com.howitworks.body.ui.ViewerCamera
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
 * Drives the real app UI on the JVM (Robolectric with native Skia graphics) and saves PNG screenshots of the
 * main flows to `app/build/screenshots`. It taps real body parts in the 3D view, so it doubles as a regression test.
 */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [34], qualifiers = "w411dp-h891dp-port-xxhdpi")
class ScreenshotTest {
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
        val dir = File(System.getProperty("screenshot.dir") ?: "build/screenshots").apply { mkdirs() }
        val view = rule.activity.window.decorView
        val bmp = Bitmap.createBitmap(view.width, view.height, Bitmap.Config.ARGB_8888)
        view.draw(android.graphics.Canvas(bmp))
        File(dir, "$name.png").outputStream().use { bmp.compress(Bitmap.CompressFormat.PNG, 100, it) }
    }

    private fun viewer() = rule.onNodeWithContentDescription(string(R.string.cd_viewer))

    private fun start() {
        rule.mainClock.autoAdvance = false
        settle(1500)
        val deadline = System.nanoTime() + 90_000_000_000L
        while (System.nanoTime() < deadline && rule.onAllNodesWithContentDescription(string(R.string.cd_viewer)).fetchSemanticsNodes().isEmpty()) settle(250)
        settle(600)
    }

    private fun open(region: BodyRegion): Unit {
        rule.onNodeWithContentDescription(string(R.string.cd_open_part, string(Exploration[region].name))).performClick()
    }

    /** Where the glowing badge of [region] sits for the default camera, i.e. where a child would tap the 3D body. */
    private fun badge(region: BodyRegion, side: Int = 1): Offset {
        val node = viewer()
        val size = node.fetchSemanticsNode().size
        val r = SceneRenderer(LayerScene(Layer.BODY, parts))
        r.update(ViewerCamera.DEFAULT_YAW, ViewerCamera.DEFAULT_PITCH, 1f, 0f, 0f, size.width.toFloat(), size.height.toFloat(), Settings.SKIN_TONES[1], null)
        val b = Exploration[region].badges.first { region != BodyRegion.ARM || (it.x > 0) == (side > 0) }
        val n = if (region == BodyRegion.ARM) V3(side * 0.8f, 0f, 0.6f) else V3.Z
        val p = r.project(b, n)
        return Offset(p.x, p.y)
    }

    private fun tapBadge(region: BodyRegion, side: Int = 1) {
        val at = badge(region, side)
        viewer().performTouchInput { click(at) }
    }

    @Test
    fun theHomeScreenIsOneBodyWithNoViewTabs() {
        start()
        shot("01-home-body")
        for (old in listOf(R.string.layer_body, R.string.layer_inside, R.string.layer_bones, R.string.layer_muscles)) {
            assertTrue("no tab called ${string(old)}", rule.onAllNodesWithContentDescription(string(old)).fetchSemanticsNodes().isEmpty())
        }
        viewer().assertIsDisplayed()
    }

    @Test
    fun dragToSpinAndPinchToZoom() {
        start()
        viewer().performTouchInput { swipe(Offset(width * 0.3f, height * 0.5f), Offset(width * 0.75f, height * 0.5f), 400) }
        settle(300)
        shot("05-spun-around")
        viewer().performTouchInput { pinch(Offset(width * 0.4f, height * 0.5f), Offset(width * 0.45f, height * 0.5f), Offset(width * 0.7f, height * 0.5f), Offset(width * 0.95f, height * 0.5f), 400) }
        settle(300)
        shot("06-zoomed-in")
    }

    @Test
    fun tappingTheArmZoomsInAndShowsItsSystems() {
        start()
        tapBadge(BodyRegion.ARM)
        settle(420)
        shot("02-zoom-to-arm-mid")
        settle(700)
        shot("03-zoom-to-arm-end")
        settle(900)
        rule.onNodeWithContentDescription(string(R.string.cd_open_system, string(R.string.layer_muscles))).assertIsDisplayed()
        shot("04-arm-inside")
        settle(1700)
        shot("05-arm-inside-next")
        // the muscles lead to the existing animation, back returns to the arm, home returns to the body
        rule.onNodeWithContentDescription(string(R.string.cd_open_system, string(R.string.layer_muscles))).performClick()
        settle(1400)
        rule.onNodeWithText(string(R.string.arm_muscles_1)).assertIsDisplayed()
        shot("06-arm-muscles-animation")
        rule.onNodeWithContentDescription(string(R.string.cd_back)).performClick()
        settle(900)
        rule.onNodeWithContentDescription(string(R.string.cd_open_system, string(R.string.sys_nerves))).assertIsDisplayed()
        rule.onNodeWithContentDescription(string(R.string.cd_open_system, string(R.string.sys_nerves))).performClick()
        settle(1400)
        rule.onNodeWithText(string(R.string.brain_1)).assertIsDisplayed()
        shot("07-arm-nerves-animation")
        rule.onNodeWithContentDescription(string(R.string.cd_home)).performClick()
        settle(1800)
        rule.onNodeWithContentDescription(string(R.string.cd_viewer)).assertIsDisplayed()
        shot("08-back-home")
    }

    @Test
    fun tappingTheHeartOpensItsPumpAndLungs() {
        start()
        tapBadge(BodyRegion.HEART)
        settle(1900)
        shot("10-heart-inside")
        rule.onNodeWithContentDescription(string(R.string.cd_open_system, string(R.string.sys_pump))).assertIsDisplayed()
        rule.onNodeWithContentDescription(string(R.string.cd_open_system, string(R.string.part_lungs))).assertIsDisplayed()
        rule.onNodeWithContentDescription(string(R.string.cd_open_system, string(R.string.sys_pump))).performClick()
        settle(1400)
        rule.onNodeWithText(string(R.string.heart_1)).assertIsDisplayed()
        shot("11-heart-step1")
        settle(2500)
        rule.onNodeWithText(string(R.string.heart_2)).assertIsDisplayed()
        shot("12-heart-step2")
        var waited = 0
        while (waited < 8000 && rule.onAllNodesWithText(string(R.string.heart_3)).fetchSemanticsNodes().isEmpty()) { settle(250); waited += 250 }
        rule.onNodeWithText(string(R.string.heart_3)).assertIsDisplayed()
        shot("13-heart-step3")
        rule.onNodeWithText(string(R.string.did_you_know), substring = true).performClick()
        settle(300)
        rule.onNodeWithText(string(R.string.heart_fact)).assertIsDisplayed()
        shot("14-heart-fact")
    }

    @Test
    fun tappingTheEyesOpensSeeingAndNerves() {
        start()
        tapBadge(BodyRegion.EYE)
        settle(1900)
        shot("20-eye-inside")
        rule.onNodeWithContentDescription(string(R.string.cd_open_system, string(R.string.sys_seeing))).performClick()
        settle(1400)
        rule.onNodeWithText(string(R.string.eyes_1)).assertIsDisplayed()
        shot("21-eye-step1")
        settle(3000)
        shot("22-eye-step2")
    }

    @Test
    fun otherPartsSaySoonInsteadOfOpening() {
        start()
        val node = viewer()
        val size = node.fetchSemanticsNode().size
        // the middle of the shorts: a body part that cannot be opened yet
        node.performTouchInput { click(Offset(size.width * 0.5f, size.height * 0.62f)) }
        settle(300)
        rule.onNodeWithText(string(R.string.coming_soon), substring = true).assertIsDisplayed()
        shot("30-coming-soon")
    }
}
