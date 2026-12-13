package com.howitworks.body

import android.graphics.Bitmap
import androidx.activity.ComponentActivity
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.unit.dp
import com.howitworks.body.content.BodyRegion
import com.howitworks.body.content.Exploration
import com.howitworks.body.scenes.insideScene
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import java.io.File

/** Developer tool: a contact sheet of each "inside" picture, one column per highlighted system and rows over time. */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [34], qualifiers = "w1200dp-h900dp-xhdpi")
class InsideSheetTest {
    @get:Rule
    val rule = createAndroidComposeRule<ComponentActivity>()

    @Test
    fun renderSheets() {
        val dir = File(System.getProperty("screenshot.dir") ?: "build/screenshots", "inside").apply { mkdirs() }
        var current by mutableStateOf(BodyRegion.ARM)
        rule.setContent {
            val info = Exploration[current]
            Column(Modifier.background(Color(0xFFFFF6E5))) {
                for (r in 0 until 2) Row {
                    for (c in 0 until 4) {
                        val sys = info.systems.getOrNull(c % info.systems.size)
                        Box(Modifier.size(300.dp).background(Color(0xFFFFF0D2))) {
                            Canvas(Modifier.size(300.dp).clipToBounds()) {
                                insideScene(current, ((r * 4 + c) + 0.5f) / 8f, if (r == 0) sys?.id else null, 1f)
                            }
                        }
                    }
                }
            }
        }
        for (region in BodyRegion.entries) {
            current = region
            rule.waitForIdle()
            val view = rule.activity.window.decorView
            val bmp = Bitmap.createBitmap(view.width, view.height, Bitmap.Config.ARGB_8888)
            view.draw(android.graphics.Canvas(bmp))
            File(dir, "${region.name.lowercase()}.png").outputStream().use { bmp.compress(Bitmap.CompressFormat.PNG, 100, it) }
        }
    }
}
