package com.howitworks.body.ui

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.gestures.calculatePan
import androidx.compose.foundation.gestures.calculateZoom
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.Stable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.snapshotFlow
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.drawIntoCanvas
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.input.pointer.PointerInputChange
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.input.pointer.positionChanged
import androidx.compose.ui.platform.LocalViewConfiguration
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import com.howitworks.body.engine.Layer
import com.howitworks.body.engine.LayerScene
import com.howitworks.body.engine.Part3D
import com.howitworks.body.engine.PartId
import com.howitworks.body.engine.RenderConfig
import com.howitworks.body.engine.SceneRenderer
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.collectLatest
import kotlinx.coroutines.withContext
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.sin

/** Camera for the 3D body: spin (yaw/pitch), pinch zoom and a little pan once zoomed in. */
@Stable
class ViewerCamera {
    var yaw by mutableFloatStateOf(DEFAULT_YAW)
    var pitch by mutableFloatStateOf(DEFAULT_PITCH)
    var zoom by mutableFloatStateOf(1f)
    var panX by mutableFloatStateOf(0f)
    var panY by mutableFloatStateOf(0f)

    fun rotateBy(dx: Float, dy: Float) {
        yaw += dx * 0.011f
        pitch = (pitch + dy * 0.007f).coerceIn(-0.7f, 0.7f)
    }

    fun zoomBy(factor: Float, panDx: Float, panDy: Float, w: Float, h: Float) {
        zoom = (zoom * factor).coerceIn(0.7f, 3.2f)
        panX += panDx
        panY += panDy
        clampPan(w, h)
    }

    fun clampPan(w: Float, h: Float) {
        val mx = if (zoom > 1f) (zoom - 1f) * w * 0.5f else 0f
        val my = if (zoom > 1f) (zoom - 1f) * h * 0.5f else 0f
        panX = panX.coerceIn(-mx, mx)
        panY = panY.coerceIn(-my, my)
    }

    /** Spins the body by [delta] radians with a smooth ease, for the big turn buttons. */
    suspend fun animateYawBy(delta: Float) {
        val from = yaw
        Animatable(0f).animateTo(1f, tween(420)) { yaw = from + delta * value }
    }

    suspend fun animateReset() {
        val fromYaw = yaw
        val fromPitch = pitch
        val fromZoom = zoom
        val fromPanX = panX
        val fromPanY = panY
        // take the shortest way round for the spin
        val targetYaw = fromYaw - Math.round((fromYaw - DEFAULT_YAW) / (2 * PI.toFloat())) * 2 * PI.toFloat()
        val a = Animatable(0f)
        a.animateTo(1f, tween(450)) {
            val t = value
            yaw = fromYaw + (targetYaw - fromYaw) * t
            pitch = fromPitch + (DEFAULT_PITCH - fromPitch) * t
            zoom = fromZoom + (1f - fromZoom) * t
            panX = fromPanX * (1f - t)
            panY = fromPanY * (1f - t)
        }
        yaw = DEFAULT_YAW
    }

    companion object {
        const val DEFAULT_YAW = 0.45f
        const val DEFAULT_PITCH = 0.08f
    }
}

@Composable
fun BodyViewer(
    layer: Layer,
    parts: List<Part3D>,
    camera: ViewerCamera,
    skinColor: Int,
    pressed: PartId?,
    describe: String,
    onPartTap: (PartId) -> Unit,
    onEmptyTap: () -> Unit,
    modifier: Modifier = Modifier,
    active: Boolean = true,
) {
    val renderers = remember(parts) { Layer.entries.associateWith { SceneRenderer(LayerScene(it, parts)) } }
    val renderer = renderers.getValue(layer)
    val density = androidx.compose.ui.platform.LocalDensity.current.density
    val fade = remember { Animatable(1f) }
    LaunchedEffect(layer) {
        fade.snapTo(0f)
        fade.animateTo(1f, tween(280))
    }
    val slop = LocalViewConfiguration.current.touchSlop
    val currentLayer by rememberUpdatedState(layer)
    val currentPressed by rememberUpdatedState(pressed)
    val currentSkin by rememberUpdatedState(skinColor)
    val onTap by rememberUpdatedState(onPartTap)
    val onEmpty by rememberUpdatedState(onEmptyTap)

    if (!active) {
        Box(modifier.fillMaxSize())
        return
    }

    val fineTick = remember { mutableIntStateOf(0) }
    if (!RenderConfig.synchronousFull) {
        // while the body is being turned a quick low-resolution picture is shown; once it holds still a smooth one is made off the main thread
        LaunchedEffect(renderer) {
            snapshotFlow { listOf(camera.yaw, camera.pitch, camera.zoom, camera.panX, camera.panY, currentLayer, currentSkin, currentPressed) }
                .collectLatest {
                    delay(110)
                    val job = renderer.fullJob() ?: return@collectLatest
                    val result = withContext(Dispatchers.Default) { job() }
                    if (renderer.publishFull(result.first, result.second)) fineTick.intValue++
                }
        }
    }

    val pulse by rememberInfiniteTransition(label = "pulse").animateFloat(
        initialValue = 0f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(tween(1300, easing = LinearEasing), RepeatMode.Restart),
        label = "pulse",
    )

    Box(
        modifier
            .fillMaxSize()
            .semantics { contentDescription = describe }
            .pointerInput(Unit) {
                awaitEachGesture {
                    awaitFirstDown(requireUnconsumed = false)
                    var pastSlop = false
                    var moved = 0f
                    do {
                        val event = awaitPointerEvent()
                        val pressedCount = event.changes.count { it.pressed }
                        val zoomChange = event.calculateZoom()
                        val pan = event.calculatePan()
                        if (!pastSlop) {
                            moved += pan.getDistance() + abs(zoomChange - 1f) * 300f
                            if (moved > slop) pastSlop = true
                        }
                        if (pastSlop) {
                            if (pressedCount >= 2) {
                                camera.zoomBy(zoomChange, pan.x, pan.y, size.width.toFloat(), size.height.toFloat())
                            } else if (pressedCount == 1) {
                                camera.rotateBy(pan.x / density * 1.6f, pan.y / density * 1.6f)
                            }
                            event.changes.forEach { c: PointerInputChange -> if (c.positionChanged()) c.consume() }
                        }
                    } while (event.changes.any { it.pressed })
                }
            }
            .pointerInput(Unit) {
                detectTapGestures { pos ->
                    val r = renderers.getValue(currentLayer)
                    r.update(camera.yaw, camera.pitch, camera.zoom, camera.panX, camera.panY, size.width.toFloat(), size.height.toFloat(), currentSkin, currentPressed)
                    val hit = r.hitTest(pos.x, pos.y, 52f * density)
                    if (hit != null) onTap(hit) else onEmpty()
                }
            },
    ) {
        Canvas(Modifier.fillMaxSize().graphicsLayer { alpha = fade.value }) {
            fineTick.intValue
            renderer.update(camera.yaw, camera.pitch, camera.zoom, camera.panX, camera.panY, size.width, size.height, skinColor, pressed)
            drawIntoCanvas { renderer.draw(it.nativeCanvas) }
        }
        Canvas(Modifier.fillMaxSize().graphicsLayer { alpha = fade.value }) {
            renderer.update(camera.yaw, camera.pitch, camera.zoom, camera.panX, camera.panY, size.width, size.height, skinColor, pressed)
            val r = 11.dp.toPx()
            for (a in renderer.anchors()) {
                if (!a.visible) continue
                val c = Offset(a.x, a.y)
                val ringR = r * (1.1f + 1.3f * pulse)
                drawCircle(Color.White.copy(alpha = 0.75f * (1f - pulse)), ringR, c, style = Stroke(3.dp.toPx()))
                val bob = 1f + 0.12f * sin(pulse * 2f * PI.toFloat())
                drawPath(sparkle(c, r * 1.25f * bob), Color(0xFF7A4DFF))
                drawPath(sparkle(c, r * 0.95f * bob), Color(0xFFFFE347))
            }
        }
    }
}

private fun sparkle(c: Offset, r: Float): Path {
    val p = Path()
    val inner = r * 0.38f
    for (i in 0 until 8) {
        val ang = (PI.toFloat() / 4f) * i - PI.toFloat() / 2f
        val rad = if (i % 2 == 0) r else inner
        val x = c.x + cos(ang) * rad
        val y = c.y + sin(ang) * rad
        if (i == 0) p.moveTo(x, y) else p.lineTo(x, y)
    }
    p.close()
    return p
}
