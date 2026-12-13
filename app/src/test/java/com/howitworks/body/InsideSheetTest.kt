package com.howitworks.body

import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.Shader
import com.howitworks.body.content.BodyRegion
import com.howitworks.body.engine.Layer
import com.howitworks.body.engine.LayerScene
import com.howitworks.body.engine.RenderConfig
import com.howitworks.body.engine.SceneRenderer
import com.howitworks.body.engine.ShadeStyle
import com.howitworks.body.scenes.InsideModels
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import java.io.File

/** Developer tool: a contact sheet of each low-poly inside model from a few angles, for design review. */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [34])
class InsideSheetTest {
    @Test
    fun renderSheets() {
        val dir = File(System.getProperty("screenshot.dir") ?: "build/screenshots", "inside").apply { mkdirs() }
        RenderConfig.synchronousFull = true
        val size = 560
        for (region in BodyRegion.entries) {
            val model = InsideModels.build(region)
            assertTrue("${region.name} has clickable systems", model.parts.any { it.tag >= 0 })
            val renderer = SceneRenderer(LayerScene(Layer.BODY, model.parts, ShadeStyle.FACET))
            val sheet = Bitmap.createBitmap(size * 3, size, Bitmap.Config.ARGB_8888)
            val canvas = Canvas(sheet)
            listOf(0f, 0.45f, -0.45f).forEachIndexed { i, dy ->
                canvas.save(); canvas.translate((i * size).toFloat(), 0f)
                canvas.drawRect(0f, 0f, size.toFloat(), size.toFloat(), Paint().apply { shader = LinearGradient(0f, 0f, 0f, size.toFloat(), 0xFFFFFFFF.toInt(), 0xFFFFE3E8.toInt(), Shader.TileMode.CLAMP) })
                renderer.update(model.yaw + dy, model.pitch, model.zoom, 0f, 0f, size.toFloat(), size.toFloat(), 0, null, if (i == 1) 0 else -1, 0.6f, if (i == 2) 0.8f else 0f, 0.5f)
                renderer.draw(canvas)
                canvas.restore()
            }
            File(dir, "${region.name.lowercase()}.png").outputStream().use { sheet.compress(Bitmap.CompressFormat.PNG, 100, it) }
            println("INSIDE ${region.name} triangles=${renderer.scene.indices.size / 3}")
        }
        RenderConfig.synchronousFull = false
    }
}
