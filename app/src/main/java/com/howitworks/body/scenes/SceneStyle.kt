package com.howitworks.body.scenes

import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.graphics.lerp
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.pow
import kotlin.math.sin

fun Color.lighter(f: Float) = lerp(this, Color.White, f).copy(alpha = alpha)
fun Color.darker(f: Float) = lerp(this, Color(0xFF2B1B4A), f).copy(alpha = alpha)

/** Smooth in and out (zero speed at both ends), so things never start or stop with a jerk. */
fun ease(x: Float): Float { val s = x.coerceIn(0f, 1f); return s * s * s * (s * (s * 6f - 15f) + 10f) }

/** Overshoots a little and settles: used for things that pop into place. */
fun easeOutBack(x: Float): Float {
    val s = x.coerceIn(0f, 1f) - 1f
    val k = 1.70158f
    return 1f + (k + 1f) * s * s * s + k * s * s
}

/** Eased progress between [a] and [b] (0..1 of the whole loop). */
fun at(t: Float, a: Float, b: Float): Float = ease(seg(t, a, b))

/** Eased progress inside step [step] (0..2), between local [a] and [b] (0..1 inside the step). */
fun inStep(t: Float, step: Int, a: Float, b: Float): Float = ease(seg(t * 3f - step, a, b))

/** 1 while inside step [step] between local [a] and [b], with soft ramps of [soft] each side. */
fun during(t: Float, step: Int, a: Float, b: Float, soft: Float = 0.08f): Float {
    val s = t * 3f - step
    return smooth(seg(s, a, a + soft)) * (1f - smooth(seg(s, b - soft, b)))
}

/** A squash-and-stretch factor for a thing that thumps: 1 at rest, [amount] more at the peak of [p] (0..1). */
fun thump(p: Float, amount: Float = 0.08f): Float = 1f + amount * sin(p.coerceIn(0f, 1f) * PI.toFloat()).pow(1.5f)

/** A point of view: the picture glides to focus on [centre] at [zoom] for each of the three steps. */
class Focus(val centre: Offset, val zoom: Float = 1f)

/** Pans and zooms the whole stage so each step looks at the right place. Moves in the first part of each step. */
inline fun DrawScope.stage(t: Float, f0: Focus, f1: Focus, f2: Focus, crossinline block: DrawScope.() -> Unit) {
    val st = stepIndex(t)
    val local = stepLocal(t)
    val foci = listOf(f0, f1, f2)
    val prev = foci[(st + 2) % 3]
    val cur = foci[st]
    val k = ease(seg(local, 0f, 0.3f))
    val from = prev
    val centre = from.centre.mix(cur.centre, k)
    val zoom = lerpF(from.zoom, cur.zoom, k)
    withTransform({
        translate(50f, 50f)
        scale(zoom, zoom, Offset.Zero)
        translate(-centre.x, -centre.y)
    }) { block() }
}

/** A vessel or pipe: dark outline, fill, and a light stripe so it looks round. */
fun DrawScope.pipe(pts: List<Offset>, w: Float, fill: Color, outline: Color = Outline, ow: Float = 1f) {
    val p = pathOf(pts)
    val st = Stroke(w + ow * 2f, cap = StrokeCap.Round, join = StrokeJoin.Round)
    drawPath(p, outline, style = st)
    drawPath(p, fill, style = Stroke(w, cap = StrokeCap.Round, join = StrokeJoin.Round))
    val hi = pathOf(pts.map { it.plus(-w * 0.16f, -w * 0.16f) })
    drawPath(hi, fill.lighter(0.55f).copy(alpha = 0.7f), style = Stroke(w * 0.22f, cap = StrokeCap.Round, join = StrokeJoin.Round))
}

/**
 * A little character: a round cell with a shiny body, rosy cheeks, eyes that look along [look] and a smile.
 * [mood] 0 = calm smile, 1 = big happy open mouth. Used for blood cells, food, oxygen bubbles and friends.
 */
fun DrawScope.buddy(c: Offset, r: Float, color: Color, t: Float, mood: Float = 0f, look: Offset = Offset(0f, 0f), alpha: Float = 1f, outline: Boolean = true) {
    if (alpha <= 0.01f) return
    ovalO(c, r, r, color.copy(alpha = alpha), 0f, if (outline) maxOf(0.5f, r * 0.14f) else 0f, Outline.copy(alpha = alpha))
    val ex = r * 0.36f
    val ey = -r * 0.12f
    val er = r * 0.2f
    val blink = if (frac(t * 2f + c.x * 0.013f) > 0.94f) 0.15f else 1f
    for (s in listOf(-1f, 1f)) {
        val e = Offset(c.x + s * ex, c.y + ey)
        disc(e, er * 1.35f, Color.White.copy(alpha = alpha))
        if (blink > 0.5f) disc(e.plus(look.x * er * 0.4f, look.y * er * 0.4f), er * 0.8f, Pal.Ink.copy(alpha = alpha))
    }
    val my = c.y + r * 0.3f
    if (mood > 0.4f) {
        val m = Path().apply {
            moveTo(c.x - r * 0.28f, my); quadraticTo(c.x, my + r * 0.55f * mood, c.x + r * 0.28f, my); close()
        }
        drawPath(m, Pal.Ink.copy(alpha = alpha))
    } else {
        val m = Path().apply { moveTo(c.x - r * 0.22f, my); quadraticTo(c.x, my + r * 0.26f, c.x + r * 0.22f, my) }
        drawPath(m, Pal.Ink.copy(alpha = alpha), style = Stroke(maxOf(0.35f, r * 0.08f), cap = StrokeCap.Round))
    }
    disc(Offset(c.x - r * 0.62f, c.y + r * 0.22f), r * 0.14f, Color(0x77FF5C7A).copy(alpha = 0.45f * alpha))
    disc(Offset(c.x + r * 0.62f, c.y + r * 0.22f), r * 0.14f, Color(0x77FF5C7A).copy(alpha = 0.45f * alpha))
}

/** A red blood cell: a squishy disc with a dimple, a face, and a wobble. */
fun DrawScope.redCell(c: Offset, r: Float, color: Color, t: Float, alpha: Float = 1f, mood: Float = 0f, angle: Float = 0f) {
    buddy(c, r, color, t, mood, Offset(cos(angle), sin(angle)), alpha)
}

/** Flowing beads that are smiling blood cells (or any buddy), with spacing so they never overlap. */
fun DrawScope.buddyStream(
    pts: List<Offset>, t: Float, n: Int, r: Float, speed: Float = 1f, alpha: Float = 1f, mood: Float = 0f,
    colorAt: (Float) -> Color,
) {
    if (alpha <= 0.01f) return
    for (i in 0 until n) {
        val u = frac(i / n.toFloat() + t * speed)
        val edge = minOf(seg(u, 0f, 0.04f), 1f - seg(u, 0.96f, 1f))
        val p = pointOn(pts, u)
        val a = angleOn(pts, u)
        buddy(p, r, colorAt(u), t + i * 0.37f, mood, Offset(cos(a), sin(a)), alpha * edge)
    }
}

/** Soft blob shadow below something, for a little depth. */
fun DrawScope.shadowUnder(c: Offset, rx: Float, ry: Float, alpha: Float = 0.18f) {
    oval(c, rx, ry, Color(0xFF3B2F5E).copy(alpha = alpha))
}

/** A vertical-gradient rounded panel for backdrops. */
fun DrawScope.backdrop(top: Color, bottom: Color, x: Float = 0f, y: Float = 0f, w: Float = 100f, h: Float = 100f, r: Float = 6f) {
    drawRoundRect(
        Brush.verticalGradient(listOf(top, bottom), startY = y, endY = y + h),
        Offset(x, y), androidx.compose.ui.geometry.Size(w, h), androidx.compose.ui.geometry.CornerRadius(r),
    )
}

/** Little sparkle stars that twinkle around [c]. */
fun DrawScope.twinkles(c: Offset, r: Float, t: Float, alpha: Float = 1f, n: Int = 4, size: Float = 2.2f) {
    if (alpha <= 0.02f) return
    for (i in 0 until n) {
        val a = i * tau() / n + 0.6f
        val ph = frac(t * 2f + i * 0.27f)
        val k = sin(ph * PI.toFloat())
        sparkle(polar(c, r * (0.85f + 0.2f * ph), a), size * k, Color(0xFFFFD54F).copy(alpha = alpha))
    }
}

/** Keyframes: eased value that passes through each (x to value) pair in order. */
fun keys(x: Float, vararg k: Pair<Float, Float>): Float {
    if (x <= k.first().first) return k.first().second
    for (i in 0 until k.size - 1) {
        val (a, va) = k[i]; val (b, vb) = k[i + 1]
        if (x <= b) return lerpF(va, vb, ease(seg(x, a, b)))
    }
    return k.last().second
}

/** A cartoon crunch star that pops out when [p] (0..1) is running. */
fun DrawScope.crunch(c: Offset, r: Float, p: Float, color: Color = Color(0xFFFFE066)) {
    if (p <= 0f || p >= 1f) return
    val k = easeOutBack(seg(p, 0f, 0.4f)) * (1f - ease(seg(p, 0.55f, 1f)))
    val path = Path()
    for (i in 0 until 14) {
        val a = i * tau() / 14f
        val rr = if (i % 2 == 0) r * k else r * 0.55f * k
        val q = polar(c, rr, a)
        if (i == 0) path.moveTo(q.x, q.y) else path.lineTo(q.x, q.y)
    }
    path.close()
    drawPath(path, color)
    drawPath(path, Outline, style = Stroke(0.8f, join = StrokeJoin.Round))
}

/** A food bit with a face: rounded block, eyes, smile. */
fun DrawScope.foodBit(c: Offset, w: Float, h: Float, color: Color, t: Float, rot: Float = 0f, mood: Float = 0f, alpha: Float = 1f) {
    if (alpha <= 0.02f) return
    roundRectO(c, w, h, minOf(w, h) * 0.38f, color.copy(alpha = alpha), rot, 0.9f)
    rotate(rot, c) {
        val m = minOf(w, h)
        for (s in listOf(-1f, 1f)) {
            disc(c.plus(s * m * 0.2f, -m * 0.08f), m * 0.1f, Pal.Ink.copy(alpha = alpha))
        }
        val my = c.y + m * 0.14f
        if (mood > 0.4f) drawPath(Path().apply { moveTo(c.x - m * 0.14f, my); quadraticTo(c.x, my + m * 0.3f, c.x + m * 0.14f, my); close() }, Pal.Ink.copy(alpha = alpha))
        else drawPath(Path().apply { moveTo(c.x - m * 0.13f, my); quadraticTo(c.x, my + m * 0.15f, c.x + m * 0.13f, my) }, Pal.Ink.copy(alpha = alpha), style = Stroke(maxOf(0.3f, m * 0.05f), cap = StrokeCap.Round))
    }
}

/** Radially squeezes a closed outline toward [c] by [amount] around position [pos] (0..1 around the loop), like a walking squeeze. */
fun squeezeWave(pts: List<Offset>, c: Offset, pos: Float, amount: Float, width: Float = 0.12f): List<Offset> =
    pts.mapIndexed { i, p ->
        val u = i / pts.size.toFloat()
        var d = kotlin.math.abs(u - pos)
        if (d > 0.5f) d = 1f - d
        val k = 1f - amount * kotlin.math.exp(-(d / width) * (d / width))
        c.mix(p, k)
    }

/** Shrinks and nudges a whole scene (in 100-unit steps) so nothing touches the edge of the card. */
fun DrawScope.fitted(scale: Float, dx: Float, dy: Float, block: DrawScope.() -> Unit) {
    val s = minOf(size.width, size.height) / 100f
    withTransform({
        translate(dx * s, dy * s)
        scale(scale, scale, Offset(size.width / 2f, size.height / 2f))
    }) { block() }
}
