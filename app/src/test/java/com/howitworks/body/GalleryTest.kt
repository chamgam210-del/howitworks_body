package com.howitworks.body

import android.graphics.Bitmap
import androidx.activity.ComponentActivity
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import com.howitworks.body.content.PartCatalog
import com.howitworks.body.engine.PartId
import com.howitworks.body.speech.Speaker
import com.howitworks.body.ui.ExplainScreen
import com.howitworks.body.ui.HowItWorksTheme
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import java.io.File

/** Renders every explanation screen at the start of each of its three steps. */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [34], qualifiers = "w411dp-h891dp-port-xxhdpi")
class GalleryTest {
    @get:Rule
    val rule = createAndroidComposeRule<ComponentActivity>()

    @Test
    fun renderEveryExplanation() {
        var current by mutableStateOf(PartId.HEART)
        rule.mainClock.autoAdvance = false
        rule.setContent {
            HowItWorksTheme {
                val speaker = remember { Speaker(rule.activity, java.util.Locale.US) }
                ExplainScreen(PartCatalog[current], speaker, false, {}, {})
            }
        }
        val dir = File(System.getProperty("screenshot.dir") ?: "build/screenshots", "gallery").apply { mkdirs() }
        val only = System.getProperty("gallery.parts")?.split(",")?.map { it.trim() }
        for (id in PartId.entries) {
            if (only != null && id.name !in only) continue
            current = id
            val info = PartCatalog[id]
            rule.mainClock.advanceTimeBy(100)
            var elapsed = 0L
            val total = (info.scene.durationMs * 1.15f).toLong()
            for (k in 0 until 6) {
                val target = (total * (k + 0.5f) / 6f).toLong()
                while (elapsed < target) { rule.mainClock.advanceTimeBy(40); elapsed += 40 }
                val view = rule.activity.window.decorView
                val bmp = Bitmap.createBitmap(view.width, view.height, Bitmap.Config.ARGB_8888)
                view.draw(android.graphics.Canvas(bmp))
                File(dir, "${id.name.lowercase()}-$k.png").outputStream().use { bmp.compress(Bitmap.CompressFormat.PNG, 100, it) }
            }
        }
    }
}
