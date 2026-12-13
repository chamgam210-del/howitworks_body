package com.howitworks.body

import android.graphics.Bitmap
import androidx.activity.ComponentActivity
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import com.howitworks.body.content.PartCatalog
import com.howitworks.body.engine.PartId
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import java.io.File

/** Draws each scene as a 4 x 3 contact sheet of evenly spaced frames, for design review. */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [34], qualifiers = "w1200dp-h900dp-xhdpi")
class SceneSheetTest {
    @get:Rule
    val rule = createAndroidComposeRule<ComponentActivity>()

    @Test
    fun renderSheets() {
        val only = System.getProperty("gallery.parts")?.split(",")?.map { it.trim() }
        val dir = File(System.getProperty("screenshot.dir") ?: "build/screenshots", "sheets").apply { mkdirs() }
        var current by mutableStateOf(PartId.HEART)
        rule.setContent {
            val scene = PartCatalog[current].scene
            run {
                Column(Modifier.background(Color(0xFFFFF6E5))) {
                    for (r in 0 until 3) Row {
                        for (c in 0 until 4) {
                            val k = r * 4 + c
                            Box(Modifier.size(300.dp).background(Color(0xFFFFF0D2))) {
                                Canvas(Modifier.size(300.dp).clipToBounds()) { scene.draw(this, (k + 0.5f) / 12f) }
                            }
                        }
                    }
                }
            }
        }
        for (id in PartId.entries) {
            if (only != null && id.name !in only) continue
            current = id
            rule.waitForIdle()
            val view = rule.activity.window.decorView
            val bmp = Bitmap.createBitmap(view.width, view.height, Bitmap.Config.ARGB_8888)
            view.draw(android.graphics.Canvas(bmp))
            File(dir, "${id.name.lowercase()}.png").outputStream().use { bmp.compress(Bitmap.CompressFormat.PNG, 100, it) }
        }
    }
}
