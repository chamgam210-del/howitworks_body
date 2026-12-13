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
import com.howitworks.body.content.BodyRegion
import com.howitworks.body.content.CameraFocus
import com.howitworks.body.content.Exploration
import com.howitworks.body.engine.Layer
import com.howitworks.body.engine.LayerScene
import com.howitworks.body.engine.Part3D
import com.howitworks.body.engine.PartId
import com.howitworks.body.engine.RenderConfig
import com.howitworks.body.engine.SceneRenderer
import com.howitworks.body.engine.ShadeStyle
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.collectLatest
import kotlinx.coroutines.withContext
import androidx.compose.ui.graphics.drawscope.withTransform
import com.howitworks.body.engine.V3
import kotlin.math.PI
import kotlin.math.hypot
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

    /** Size of the viewer in pixels, set by [BodyViewer] so the camera can fly to a point on the body. */
    var viewW = 0f
    var viewH = 0f

    /** Flies the camera in on a part of the body with an ease-in-out swoop. */
    suspend fun flyTo(focus: CameraFocus, durationMs: Int = 850) {
        if (viewW <= 0f || viewH <= 0f) return
        val fromYaw = yaw; val fromPitch = pitch; val fromZoom = zoom; val fromX = panX; val fromY = panY
        val twoPi = 2 * PI.toFloat()
        val toYaw = focus.yaw + Math.round((fromYaw - focus.yaw) / twoPi) * twoPi
        val (toX, toY) = SceneRenderer.panToCentre(focus.target, toYaw, focus.pitch, focus.zoom, viewW, viewH)
        Animatable(0f).animateTo(1f, tween(durationMs, easing = androidx.compose.animation.core.FastOutSlowInEasing)) {
            val t = value
            yaw = fromYaw + (toYaw - fromYaw) * t
            pitch = fromPitch + (focus.pitch - fromPitch) * t
            zoom = fromZoom + (focus.zoom - fromZoom) * t
            panX = fromX + (toX - fromX) * t
            panY = fromY + (toY - fromY) * t
        }
    }

    companion object {
        const val DEFAULT_YAW = 0.45f
        const val DEFAULT_PITCH = 0.08f
    }
}

/** One body part's badge as it sits on screen right now. */
class BadgeSpot(val region: BodyRegion, val x: Float, val y: Float, val side: Int)

/**
 * The one rotatable body. Only the [Layer.BODY] picture is drawn. Parts the child can open wear a pulsing picture
 * badge; any other tap on the body calls [onElsewhere] (the home screen shows a friendly "coming soon").
 */
@Composable
fun BodyViewer(
    parts: List<Part3D>,
    camera: ViewerCamera,
    skinColor: Int,
    pressed: BodyRegion?,
    describe: String,
    onRegionTap: (BodyRegion, Int, Offset) -> Unit,
    onElsewhere: (Offset) -> Unit,
    modifier: Modifier = Modifier,
    active: Boolean = true,
) {
    val renderer = remember(parts) { SceneRenderer(LayerScene(Layer.BODY, parts, ShadeStyle.SOFT)) }
    val density = androidx.compose.ui.platform.LocalDensity.current.density
    val slop = LocalViewConfiguration.current.touchSlop
    val currentPressed by rememberUpdatedState(pressed)
    val currentSkin by rememberUpdatedState(skinColor)
    val onTap by rememberUpdatedState(onRegionTap)
    val onOther by rememberUpdatedState(onElsewhere)

    if (!active) {
        Box(modifier.fillMaxSize())
        return
    }

    val fineTick = remember { mutableIntStateOf(0) }
    if (!RenderConfig.synchronousFull) {
        // while the body is being turned a quick low-resolution picture is shown; once it holds still a smooth one is made off the main thread
        LaunchedEffect(renderer) {
            snapshotFlow { listOf(camera.yaw, camera.pitch, camera.zoom, camera.panX, camera.panY, currentSkin) }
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

    fun update(w: Float, h: Float) {
        camera.viewW = w; camera.viewH = h
        renderer.update(camera.yaw, camera.pitch, camera.zoom, camera.panX, camera.panY, w, h, currentSkin, null)
    }

    fun badgesNow(): List<BadgeSpot> = buildList {
        for (info in Exploration.ordered) info.badges.forEachIndexed { i, b ->
            val side = if (info.region == BodyRegion.ARM) (if (b.x > 0) 1 else -1) else 0
            val n = if (info.region == BodyRegion.ARM) V3(side * 0.8f, 0f, 0.6f) else V3.Z
            val p = renderer.project(b, n)
            if (p.facing > 0.12f) add(BadgeSpot(info.region, p.x, p.y, side))
        }
    }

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
                    update(size.width.toFloat(), size.height.toFloat())
                    val hit = hitRegion(renderer, pos, density)
                    if (hit != null) onTap(hit.first, hit.second, pos)
                    else if (renderer.partAt(pos.x, pos.y) != null) onOther(pos)
                }
            },
    ) {
        Canvas(Modifier.fillMaxSize()) {
            fineTick.intValue
            update(size.width, size.height)
            drawIntoCanvas { renderer.draw(it.nativeCanvas) }
        }
        Canvas(Modifier.fillMaxSize()) {
            update(size.width, size.height)
            val r = 26.dp.toPx()
            for (b in badgesNow()) {
                val info = Exploration[b.region]
                val c = Offset(b.x, b.y)
                val ringR = r * (1.05f + 0.7f * pulse)
                drawCircle(info.accent.copy(alpha = 0.7f * (1f - pulse)), ringR, c, style = Stroke(4.dp.toPx()))
                val bob = 1f + 0.06f * sin(pulse * 2f * PI.toFloat())
                val rr = r * bob * (if (b.region == pressed) 1.2f else 1f)
                drawCircle(Color(0x33000000), rr + 2.dp.toPx(), c + Offset(0f, 3.dp.toPx()))
                drawCircle(Color.White, rr, c)
                drawCircle(info.accent, rr, c, style = Stroke(3.dp.toPx()))
                val s = rr * 1.5f
                withTransform({ translate(c.x - s / 2f, c.y - s / 2f); scale(s / 100f, s / 100f, Offset.Zero) }) { drawPartIcon(info.icon) }
            }
        }
    }
}

/** Which body part, and which side of the body, did the finger land on? Generous with arms and the small badges. */
private fun hitRegion(renderer: SceneRenderer, pos: Offset, density: Float): Pair<BodyRegion, Int>? {
    val badgeSnap = 36f * density
    // 1. the glowing badges themselves
    var best: Pair<BodyRegion, Int>? = null
    var bestD = badgeSnap
    for (info in Exploration.ordered) info.badges.forEach { b ->
        val side = if (info.region == BodyRegion.ARM) (if (b.x > 0) 1 else -1) else 0
        val n = if (info.region == BodyRegion.ARM) V3(side * 0.8f, 0f, 0.6f) else V3.Z
        val p = renderer.project(b, n)
        if (p.facing <= 0.12f) return@forEach
        val d = hypot(p.x - pos.x, p.y - pos.y)
        if (d < bestD) { bestD = d; best = info.region to side }
    }
    if (best != null) return best
    // 2. the picture: eyes, then close to the heart or an arm
    val part = renderer.partAt(pos.x, pos.y)
    if (part == PartId.EYES) return BodyRegion.EYE to 0
    if (part == null) return null
    for (info in Exploration.ordered) {
        info.pickLines.forEachIndexed { i, line ->
            val pts = line.map { renderer.project(it) }
            val rad = info.pickRadius * renderer.scale
            for (k in 0 until maxOf(1, pts.size - 1)) {
                val a = pts[k]; val b = pts[minOf(k + 1, pts.lastIndex)]
                if (distToSegment(pos.x, pos.y, a.x, a.y, b.x, b.y) <= rad && (info.region != BodyRegion.HEART || a.depth > -0.1f)) {
                    val side = if (info.region == BodyRegion.ARM) (if (line.first().x > 0) 1 else -1) else 0
                    return info.region to side
                }
            }
        }
    }
    return null
}

private fun distToSegment(px: Float, py: Float, ax: Float, ay: Float, bx: Float, by: Float): Float {
    val dx = bx - ax; val dy = by - ay
    val l2 = dx * dx + dy * dy
    val t = if (l2 < 1e-6f) 0f else (((px - ax) * dx + (py - ay) * dy) / l2).coerceIn(0f, 1f)
    return hypot(px - (ax + dx * t), py - (ay + dy * t))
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
