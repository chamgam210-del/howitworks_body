package com.howitworks.body

import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.Shader
import com.howitworks.body.engine.BodyModel
import com.howitworks.body.engine.Layer
import com.howitworks.body.engine.LayerScene
import com.howitworks.body.engine.RenderConfig
import com.howitworks.body.engine.SceneRenderer
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import java.io.File

/** Developer tool: draws the four views of the 3D body (several angles) to PNG files for design review. */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [34])
class BodySheetTest {
    @Test
    fun renderBodyViews() {
        val dir = File(System.getProperty("screenshot.dir") ?: "build/screenshots", "body").apply { mkdirs() }
        val parts = BodyModel.build()
        val w = 540; val h = 960
        RenderConfig.synchronousFull = true
        val yaws = (System.getProperty("body.yaws") ?: "0.45").split(",").map { it.toFloat() }
        for (layer in Layer.entries) {
            val renderer = SceneRenderer(LayerScene(layer, parts))
            val sheet = Bitmap.createBitmap(w * yaws.size, h, Bitmap.Config.ARGB_8888)
            val canvas = Canvas(sheet)
            yaws.forEachIndexed { i, yaw ->
                canvas.save()
                canvas.translate((i * w).toFloat(), 0f)
                val p = Paint().apply { shader = LinearGradient(0f, 0f, 0f, h.toFloat(), 0xFF9AD8FF.toInt(), 0xFFFFF1CC.toInt(), Shader.TileMode.CLAMP) }
                canvas.drawRect(0f, 0f, w.toFloat(), h.toFloat(), p)
                val t0 = System.nanoTime()
                renderer.update(yaw, 0.08f, 1f, 0f, 0f, w.toFloat(), h.toFloat(), 0xFFFFCBA4.toInt(), null)
                val t1 = System.nanoTime()
                renderer.draw(canvas)
                println("BODYSHEET $layer yaw=$yaw tris=${renderer.scene.indices.size / 3} fastAndFull=${(t1 - t0) / 1_000_000} ms")
                canvas.restore()
            }
            File(dir, "${layer.name.lowercase()}.png").outputStream().use { sheet.compress(Bitmap.CompressFormat.PNG, 100, it) }
        }
        RenderConfig.synchronousFull = false
    }
}
