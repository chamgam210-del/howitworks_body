package com.howitworks.body

import android.graphics.Bitmap
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.click
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.onAllNodesWithText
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
    }

    private fun selectLayer(label: Int) {
        rule.onNodeWithContentDescription(string(label)).performClick()
        settle(500)
    }

    /** Taps the "sparkle" of [id] exactly where the renderer puts it for the default camera. */
    private fun tapPart(layer: Layer, id: PartId) {
        val node = viewer()
        val size = node.fetchSemanticsNode().size
        val r = SceneRenderer(LayerScene(layer, parts))
        r.update(ViewerCamera.DEFAULT_YAW, ViewerCamera.DEFAULT_PITCH, 1f, 0f, 0f, size.width.toFloat(), size.height.toFloat(), Settings.SKIN_TONES[1], null)
        val a = r.anchors().first { it.id == id && it.visible }
        node.performTouchInput { click(Offset(a.x, a.y)) }
        settle(900)
    }

    @Test
    fun tourOfTheFourViews() {
        start()
        shot("01-home-me")
        selectLayer(R.string.layer_inside); shot("02-home-inside")
        selectLayer(R.string.layer_bones); shot("03-home-bones")
        selectLayer(R.string.layer_muscles); shot("04-home-muscles")
        selectLayer(R.string.layer_body)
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
    fun tappingTheHeartShowsAnAnimatedExplanation() {
        start()
        selectLayer(R.string.layer_inside)
        tapPart(Layer.INSIDE, PartId.HEART)
        rule.onNodeWithText(string(R.string.heart_1)).assertIsDisplayed()
        shot("07-heart-step1")
        settle(2500)
        rule.onNodeWithText(string(R.string.heart_2)).assertIsDisplayed()
        shot("08-heart-step2")
        var waited = 0
        while (waited < 8000 && rule.onAllNodesWithText(string(R.string.heart_3)).fetchSemanticsNodes().isEmpty()) { settle(250); waited += 250 }
        rule.onNodeWithText(string(R.string.heart_3)).assertIsDisplayed()
        shot("09-heart-step3")
        rule.onNodeWithText(string(R.string.did_you_know), substring = true).performClick()
        settle(300)
        rule.onNodeWithText(string(R.string.heart_fact)).assertIsDisplayed()
        shot("10-heart-fact")
        rule.onNodeWithContentDescription(string(R.string.cd_close)).performClick()
        settle(600)
        rule.onNodeWithContentDescription(string(R.string.cd_viewer)).assertIsDisplayed()
        shot("11-back-home")
    }

    @Test
    fun tappingTheEyesOnTheFaceOpensEyes() {
        start()
        tapPart(Layer.BODY, PartId.EYES)
        rule.onNodeWithText(string(R.string.eyes_1)).assertIsDisplayed()
        shot("12-eyes")
        assertTrue(true)
    }
}
