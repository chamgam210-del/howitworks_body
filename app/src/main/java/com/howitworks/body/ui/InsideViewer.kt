package com.howitworks.body.ui

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.drawscope.drawIntoCanvas
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.unit.dp
import com.howitworks.body.content.BodyRegion
import com.howitworks.body.engine.Layer
import com.howitworks.body.engine.LayerScene
import com.howitworks.body.engine.SceneRenderer
import com.howitworks.body.engine.ShadeStyle
import com.howitworks.body.scenes.InsideModels
import kotlin.math.PI
import kotlin.math.sin

/**
 * The bright low-poly picture of what is inside a part. It sways gently, can be turned with a finger, and every
 * system is its own set of tagged triangles, so a tap on the picture says which system was touched ([onTag] gets the
 * system's tag, see [com.howitworks.body.scenes.InsideModels]). [activeTag] glows with [glow] to point out one system.
 */
@Composable
fun InsideViewer(
    region: BodyRegion,
    activeTag: Int,
    glow: Float,
    onTag: (Int) -> Unit,
    modifier: Modifier = Modifier,
    animate: Boolean = true,
) {
    val context = LocalContext.current
    val density = LocalDensity.current.density
    val model = remember(region) { InsideModels.load(context, region) }
    val renderer = remember(model) { SceneRenderer(LayerScene(Layer.BODY, model.parts, ShadeStyle.FACET), fastLongSide = 880f) }
    var time by remember(region) { mutableFloatStateOf(0f) }
    var turnYaw by remember(region) { mutableFloatStateOf(0f) }
    var turnPitch by remember(region) { mutableFloatStateOf(0f) }
    val onTagNow by rememberUpdatedState(onTag)
    val tagNow by rememberUpdatedState(activeTag)
    val glowNow by rememberUpdatedState(glow)

    LaunchedEffect(region, animate) {
        if (!animate) return@LaunchedEffect
        var last = withFrameNanosCompat()
        while (true) {
            val now = withFrameNanosCompat()
            time += (now - last) / 1_000_000_000f
            last = now
        }
    }

    fun refresh(w: Float, h: Float) {
        val yaw = model.yaw + turnYaw + model.sway * sin(time * 0.9f)
        val pitch = (model.pitch + turnPitch).coerceIn(-0.6f, 0.7f)
        val p = (time * 1.15f) % 1f
        val beat = when {
            p < 0.12f -> sin(p / 0.12f * PI.toFloat())
            p in 0.22f..0.34f -> 0.55f * sin((p - 0.22f) / 0.12f * PI.toFloat())
            else -> 0f
        }
        val breath = 0.5f + 0.5f * sin(time * 1.4f)
        renderer.update(yaw, pitch, model.zoom, 0f, 0f, w, h, 0, null, tagNow, glowNow, beat, breath)
    }

    Canvas(
        modifier
            .fillMaxSize()
            .pointerInput(region) {
                detectDragGestures { change, drag ->
                    change.consume()
                    turnYaw += drag.x / density * 0.012f
                    turnPitch += drag.y / density * 0.008f
                }
            }
            .pointerInput(region) {
                detectTapGestures { pos ->
                    refresh(size.width.toFloat(), size.height.toFloat())
                    val exact = renderer.tagAt(pos.x, pos.y)
                    val tag = if (exact >= 0) exact else renderer.tagNear(pos.x, pos.y, 30.dp.toPx())
                    if (tag >= 0) onTagNow(tag)
                }
            },
    ) {
        refresh(size.width, size.height)
        drawIntoCanvas { renderer.draw(it.nativeCanvas) }
    }
}
