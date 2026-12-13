package com.howitworks.body.scenes

import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.clipPath
import androidx.compose.ui.graphics.drawscope.rotate
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.hypot
import kotlin.math.sin

/** Colours with a fixed meaning in every animation, so children can learn the code once. */
object Code {
    val Oxygen = Color(0xFF3FC1E8)
    val OxygenDark = Color(0xFF1B8FB8)
    val Carbon = Color(0xFF8D7BA8)
    val BloodRich = Color(0xFFEF3E55)
    val BloodPoor = Color(0xFF5B6FD8)
    val Nerve = Color(0xFFFFC928)
    val Signal = Color(0xFFFFF176)
    val Arrow = Color(0xFF2B2D42)
    val Food = Color(0xFFFFA24C)
    val Acid = Color(0xFFB6E34F)
    val Water = Color(0xFF7CCBFF)
    val Muscle = Color(0xFFE8505B)
    val MuscleRest = Color(0xFFF5A9AE)
    val Tendon = Color(0xFFFFF3E0)
    val Cartilage = Color(0xFF7FD3F5)
    val Skin = Color(0xFFFFCBA4)
}

/** Which step (0..2) the loop is in, and how strongly [step] is "on" (soft edges) at time [t]. */
fun stepIndex(t: Float): Int = (t * 3f).toInt().coerceIn(0, 2)

fun stepLocal(t: Float): Float = (t * 3f - stepIndex(t)).coerceIn(0f, 1f)

fun stepOn(t: Float, step: Int): Float {
    val s = t * 3f - step
    val fadeIn = if (step == 0) 1f else smooth(seg(s, -0.1f, 0.12f))
    val fadeOut = if (step == 2) 1f else 1f - smooth(seg(s, 0.9f, 1.12f))
    return fadeIn * fadeOut
}

/** Alpha for things that belong to a step: dim when it is not the step being explained. */
fun focusAlpha(t: Float, step: Int, dim: Float = 0.3f): Float = lerpF(dim, 1f, stepOn(t, step))

fun bez(a: Offset, b: Offset, c: Offset, d: Offset, n: Int = 24): List<Offset> = List(n + 1) { i ->
    val u = i / n.toFloat(); val v = 1f - u
    Offset(
        v * v * v * a.x + 3 * v * v * u * b.x + 3 * v * u * u * c.x + u * u * u * d.x,
        v * v * v * a.y + 3 * v * v * u * b.y + 3 * v * u * u * c.y + u * u * u * d.y,
    )
}

/** Smooth curve through [pts] (Catmull-Rom), as a dense polyline. */
fun curve(pts: List<Offset>, per: Int = 10): List<Offset> {
    if (pts.size < 3) return pts
    val out = ArrayList<Offset>()
    for (i in 0 until pts.size - 1) {
        val p0 = pts[maxOf(i - 1, 0)]; val p1 = pts[i]; val p2 = pts[i + 1]; val p3 = pts[minOf(i + 2, pts.size - 1)]
        for (k in 0 until per) {
            val u = k / per.toFloat(); val u2 = u * u; val u3 = u2 * u
            fun f(a: Float, b: Float, c: Float, d: Float) = 0.5f * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u2 + (-a + 3 * b - 3 * c + d) * u3)
            out += Offset(f(p0.x, p1.x, p2.x, p3.x), f(p0.y, p1.y, p2.y, p3.y))
        }
    }
    out += pts.last()
    return out
}

fun angleOn(pts: List<Offset>, u: Float): Float {
    val a = pointOn(pts, (u - 0.01f).coerceAtLeast(0f))
    val b = pointOn(pts, (u + 0.01f).coerceAtMost(1f))
    return atan2(b.y - a.y, b.x - a.x)
}

fun Offset.plus(dx: Float, dy: Float) = Offset(x + dx, y + dy)
fun Offset.mix(o: Offset, f: Float) = Offset(x + (o.x - x) * f, y + (o.y - y) * f)
fun polar(c: Offset, r: Float, rad: Float) = Offset(c.x + cos(rad) * r, c.y + sin(rad) * r)
fun deg(d: Float) = d * PI.toFloat() / 180f

/** A tube with an outline: [edge] is drawn slightly wider underneath [fill]. */
fun DrawScope.tube(pts: List<Offset>, w: Float, fill: Color, edge: Color = Color(0x33000000), edgeW: Float = 1.2f) {
    val p = pathOf(pts)
    drawPath(p, edge, style = Stroke(w + edgeW * 2, cap = StrokeCap.Round, join = StrokeJoin.Round))
    drawPath(p, fill, style = Stroke(w, cap = StrokeCap.Round, join = StrokeJoin.Round))
    if (w >= 2.4f) {
        val hi = pathOf(pts.map { it.plus(-w * 0.16f, -w * 0.16f) })
        drawPath(hi, fill.lighter(0.55f).copy(alpha = 0.65f), style = Stroke(w * 0.22f, cap = StrokeCap.Round, join = StrokeJoin.Round))
    }
}

fun DrawScope.arrowHead(tip: Offset, rad: Float, size: Float, color: Color) {
    val back = rad + PI.toFloat()
    val p = Path().apply {
        moveTo(tip.x, tip.y)
        lineTo(tip.x + cos(back + 0.5f) * size, tip.y + sin(back + 0.5f) * size)
        lineTo(tip.x + cos(back - 0.5f) * size, tip.y + sin(back - 0.5f) * size)
        close()
    }
    drawPath(p, color)
}

fun DrawScope.arrow(a: Offset, b: Offset, w: Float = 1.6f, color: Color = Code.Arrow, alpha: Float = 1f) {
    if (alpha <= 0.01f) return
    val c = color.copy(alpha = color.alpha * alpha)
    val rad = atan2(b.y - a.y, b.x - a.x)
    val head = w * 3.2f
    val end = Offset(b.x - cos(rad) * head * 0.6f, b.y - sin(rad) * head * 0.6f)
    line(a, end, w, c)
    arrowHead(b, rad, head, c)
}

fun DrawScope.curvedArrow(pts: List<Offset>, w: Float = 1.6f, color: Color = Code.Arrow, alpha: Float = 1f) {
    if (alpha <= 0.01f || pts.size < 2) return
    val c = color.copy(alpha = color.alpha * alpha)
    polyline(pts, w, c)
    arrowHead(pts.last(), angleOn(pts, 1f), w * 3.2f, c)
}

/** Chevrons that march along [pts] to show which way something flows. */
fun DrawScope.chevrons(pts: List<Offset>, t: Float, count: Int, size: Float, color: Color, alpha: Float = 1f, speed: Float = 1f) {
    if (alpha <= 0.01f) return
    for (i in 0 until count) {
        val u = frac(i / count.toFloat() + t * speed)
        val p = pointOn(pts, u)
        val a = angleOn(pts, u)
        val edge = minOf(seg(u, 0f, 0.06f), 1f - seg(u, 0.94f, 1f))
        val c = color.copy(alpha = color.alpha * alpha * edge)
        val path = Path().apply {
            moveTo(p.x + cos(a + 2.5f) * size, p.y + sin(a + 2.5f) * size)
            lineTo(p.x, p.y)
            lineTo(p.x + cos(a - 2.5f) * size, p.y + sin(a - 2.5f) * size)
        }
        drawPath(path, c, style = Stroke(size * 0.45f, cap = StrokeCap.Round, join = StrokeJoin.Round))
    }
}

/** Round beads (blood cells, food, signals...) flowing along [pts]; [colorAt] may depend on progress 0..1. */
fun DrawScope.beads(
    pts: List<Offset>, t: Float, n: Int, r: Float, speed: Float = 1f, alpha: Float = 1f, shine: Boolean = true,
    colorAt: (Float) -> Color,
) {
    if (alpha <= 0.01f) return
    for (i in 0 until n) {
        val u = frac(i / n.toFloat() + t * speed)
        val c = colorAt(u).copy(alpha = alpha)
        val p = pointOn(pts, u)
        disc(p, r, c)
        if (shine) disc(p.plus(-r * 0.32f, -r * 0.32f), r * 0.32f, Color.White.copy(alpha = 0.55f * alpha))
    }
}

fun DrawScope.glowDot(c: Offset, r: Float, color: Color, strength: Float = 1f) {
    if (strength <= 0.01f) return
    glow(c, r * 1.6f, color, strength)
    disc(c, r, Color.White.copy(alpha = strength))
    disc(c, r * 0.65f, color.copy(alpha = strength))
}

/** A bright pulse travelling along a nerve; [u] is progress 0..1, [length] the tail length in progress units. */
fun DrawScope.signal(pts: List<Offset>, u: Float, r: Float = 2.6f, color: Color = Code.Signal, length: Float = 0.12f, alpha: Float = 1f) {
    if (u <= 0f || u >= 1f || alpha <= 0.01f) return
    for (k in 5 downTo 1) {
        val uu = (u - length * k / 5f).coerceAtLeast(0f)
        disc(pointOn(pts, uu), r * (1f - k * 0.1f), color.copy(alpha = 0.16f * alpha * (6 - k)))
    }
    glowDot(pointOn(pts, u), r, color, alpha)
}

fun DrawScope.ring(c: Offset, r: Float, color: Color, w: Float = 1.6f) = drawCircle(color, r, c, style = Stroke(w))

/** A pulsing highlight ring that says "look here". */
fun DrawScope.spot(c: Offset, r: Float, t: Float, color: Color = Color(0xFFFFC928), alpha: Float = 1f) {
    if (alpha <= 0.01f) return
    val p = frac(t * 3f)
    ring(c, r * (1f + 0.18f * p), color.copy(alpha = alpha * (1f - p) * 0.9f), 1.8f)
    ring(c, r, color.copy(alpha = alpha * 0.9f), 1.4f)
}

/** Round "magnifying glass" window onto a close-up drawn by [content] (in the same 100 x 100 space). */
fun DrawScope.magnify(c: Offset, r: Float, border: Color, alpha: Float = 1f, content: DrawScope.() -> Unit) {
    if (alpha <= 0.01f) return
    val circle = Path().apply { addOval(Rect(c.x - r, c.y - r, c.x + r, c.y + r)) }
    drawCircle(Color.Black.copy(alpha = 0.12f * alpha), r + 1.2f, c.plus(0f, 1.2f))
    drawCircle(Color.White.copy(alpha = alpha), r, c)
    clipPath(circle) { content() }
    drawCircle(border.copy(alpha = alpha), r, c, style = Stroke(2.4f))
}

/** O2: two joined atoms, the oxygen pictogram. */
fun DrawScope.o2(c: Offset, s: Float = 1f, alpha: Float = 1f) {
    val a = c.plus(-1.7f * s, 0f); val b = c.plus(1.7f * s, 0f)
    disc(a, 2.2f * s, Code.Oxygen.copy(alpha = alpha)); disc(b, 2.2f * s, Code.Oxygen.copy(alpha = alpha))
    disc(a.plus(-0.6f * s, -0.7f * s), 0.7f * s, Color.White.copy(alpha = 0.6f * alpha))
    disc(b.plus(-0.6f * s, -0.7f * s), 0.7f * s, Color.White.copy(alpha = 0.6f * alpha))
}

/** CO2: one big atom with two small ones, the carbon-dioxide pictogram. */
fun DrawScope.co2(c: Offset, s: Float = 1f, alpha: Float = 1f) {
    disc(c, 2.3f * s, Code.Carbon.copy(alpha = alpha))
    disc(c.plus(-3.4f * s, 0f), 1.6f * s, Code.Carbon.copy(alpha = 0.7f * alpha))
    disc(c.plus(3.4f * s, 0f), 1.6f * s, Code.Carbon.copy(alpha = 0.7f * alpha))
}

fun DrawScope.roundRect(c: Offset, w: Float, h: Float, r: Float, color: Color, rotateDeg: Float = 0f) {
    rotate(rotateDeg, c) {
        drawRoundRect(color, Offset(c.x - w / 2f, c.y - h / 2f), Size(w, h), androidx.compose.ui.geometry.CornerRadius(r))
    }
}

fun DrawScope.blob(pts: List<Offset>, fill: Color, edge: Color? = null, edgeW: Float = 1.2f) {
    val p = Path()
    val c = curve(pts + pts.first() + pts[1], 8)
    // drop the helper points that only exist to close the loop smoothly
    val body = c.subList(8, c.size - 8)
    body.forEachIndexed { i, o -> if (i == 0) p.moveTo(o.x, o.y) else p.lineTo(o.x, o.y) }
    p.close()
    val b = p.getBounds()
    val brush = androidx.compose.ui.graphics.Brush.linearGradient(
        0f to fill.lighter(0.22f), 0.55f to fill, 1f to fill.darker(0.13f),
        start = Offset(b.left + b.width * 0.2f, b.top), end = Offset(b.right - b.width * 0.1f, b.bottom),
    )
    drawPath(p, brush, alpha = fill.alpha)
    if (edge != null) drawPath(p, edge, style = Stroke(edgeW, join = StrokeJoin.Round))
}

/** A cartoon brain: wrinkly pink blob that lights up with activity 0..1. */
fun DrawScope.brainIcon(c: Offset, r: Float, activity: Float, t: Float, mood: Float = 0f) {
    glow(c, r * 1.2f, Color(0xFFFFE066), activity)
    for (dx in listOf(-0.42f, 0.42f)) {
        oval(c.plus(dx * r, 0f), r * 0.62f, r * 0.85f, Pal.Pink)
    }
    oval(c.plus(0f, -r * 0.28f), r * 0.72f, r * 0.62f, Pal.Pink)
    val fold = Color(0xFFE0698A)
    for (k in 0 until 3) {
        val y = c.y - r * 0.5f + k * r * 0.42f
        drawPath(Path().apply {
            moveTo(c.x - r * 0.8f, y); quadraticTo(c.x - r * 0.4f, y - r * 0.2f, c.x, y + r * 0.05f)
            quadraticTo(c.x + r * 0.4f, y + r * 0.3f, c.x + r * 0.8f, y)
        }, fold, style = Stroke(r * 0.07f, cap = StrokeCap.Round))
    }
    line(c.plus(0f, -r * 0.85f), c.plus(0f, r * 0.55f), r * 0.05f, fold)
    if (activity > 0.05f) {
        for (i in 0 until 5) {
            val a = i * 1.7f + t * 6f
            val p = c.plus(cos(a) * r * 0.5f, sin(a * 1.3f) * r * 0.45f)
            disc(p, r * 0.1f * (0.5f + activity * (0.5f + 0.5f * sin(a * 3f))), Color(0xFFFFE066).copy(alpha = activity))
        }
    }
    if (mood >= 0f) face(c.plus(0f, r * 0.05f), r * 0.55f, t, surprised = mood)
}

/** Two cartoon lungs with a windpipe; [inflate] 0..1 scales them. */
fun DrawScope.lungsIcon(c: Offset, s: Float, inflate: Float, tint: Color = Pal.Pink) {
    val k = 1f + 0.16f * inflate
    line(c.plus(0f, -s * 1.1f), c.plus(0f, -s * 0.2f), s * 0.16f, Pal.PinkLight)
    oval(c.plus(-s * 0.55f * k, 0f), s * 0.5f * k, s * 0.9f * k, tint, 6f)
    oval(c.plus(s * 0.55f * k, 0f), s * 0.5f * k, s * 0.9f * k, tint, -6f)
    oval(c.plus(-s * 0.7f * k, -s * 0.3f), s * 0.12f, s * 0.3f, Color(0x66FFFFFF), 6f)
}

fun dist(a: Offset, b: Offset) = hypot(a.x - b.x, a.y - b.y)

fun DrawScope.tapHand(tip: Offset, press: Float, alpha: Float = 1f) {
    // a simple cartoon finger pointing down-left onto [tip]
    val a = alpha
    val base = tip.plus(10f, -12f + 3f * press)
    line(tip.plus(0f, -1f * press), base, 4.6f, Pal.Skin.copy(alpha = a))
    disc(tip.plus(0.4f, -0.8f), 2.5f, Pal.SkinDark.copy(alpha = a))
    line(base, base.plus(7f, -6f), 7.5f, Pal.Skin.copy(alpha = a))
}

internal fun absf(x: Float) = abs(x)

val Outline = Color(0xFF3B2F5E)

/** Cartoon oval with a chunky dark outline and a soft light-from-top-left shading. */
fun DrawScope.ovalO(c: Offset, rx: Float, ry: Float, fill: Color, rotateDeg: Float = 0f, w: Float = 1.1f, outline: Color = Outline) {
    rotate(rotateDeg, c) {
        val tl = Offset(c.x - rx, c.y - ry)
        val sz = Size(rx * 2, ry * 2)
        if (fill.alpha < 0.05f) return@rotate
        val r = maxOf(rx, ry) * 1.25f
        val brush = androidx.compose.ui.graphics.Brush.radialGradient(
            0f to fill.lighter(0.28f), 0.55f to fill, 1f to fill.darker(0.16f),
            center = Offset(c.x - rx * 0.32f, c.y - ry * 0.38f), radius = r,
        )
        drawOval(brush, tl, sz, alpha = fill.alpha)
        drawOval(outline.copy(alpha = outline.alpha * fill.alpha), tl, sz, style = Stroke(w))
    }
}

fun DrawScope.discO(c: Offset, r: Float, fill: Color, w: Float = 1.1f) = ovalO(c, r, r, fill, 0f, w)

fun DrawScope.roundRectO(c: Offset, w: Float, h: Float, r: Float, fill: Color, rotateDeg: Float = 0f, ow: Float = 1.1f) {
    rotate(rotateDeg, c) {
        val tl = Offset(c.x - w / 2f, c.y - h / 2f)
        val brush = androidx.compose.ui.graphics.Brush.linearGradient(
            0f to fill.lighter(0.22f), 0.5f to fill, 1f to fill.darker(0.14f),
            start = Offset(tl.x, tl.y), end = Offset(tl.x + w * 0.7f, tl.y + h),
        )
        val cr = androidx.compose.ui.geometry.CornerRadius(r)
        drawRoundRect(brush, tl, Size(w, h), cr, alpha = fill.alpha)
        drawRoundRect(Outline.copy(alpha = fill.alpha), tl, Size(w, h), cr, style = Stroke(ow))
    }
}

/** The first [u] (0..1) of a polyline. */
fun trim(pts: List<Offset>, u: Float): List<Offset> {
    if (u >= 1f) return pts
    if (u <= 0f) return listOf(pts.first())
    var total = 0f
    for (i in 0 until pts.size - 1) total += dist(pts[i], pts[i + 1])
    var left = total * u
    val out = arrayListOf(pts.first())
    for (i in 0 until pts.size - 1) {
        val d = dist(pts[i], pts[i + 1])
        if (left >= d) { out += pts[i + 1]; left -= d } else { out += pts[i].mix(pts[i + 1], left / d); break }
    }
    return out
}

fun DrawScope.fillPath(pts: List<Offset>, fill: Color, outline: Color? = Outline, w: Float = 1.1f) {
    val p = Path()
    pts.forEachIndexed { i, o -> if (i == 0) p.moveTo(o.x, o.y) else p.lineTo(o.x, o.y) }
    p.close()
    val b = p.getBounds()
    val brush = androidx.compose.ui.graphics.Brush.linearGradient(
        0f to fill.lighter(0.2f), 0.6f to fill, 1f to fill.darker(0.12f),
        start = Offset(b.left, b.top), end = Offset(b.right, b.bottom),
    )
    drawPath(p, brush, alpha = fill.alpha)
    if (outline != null) drawPath(p, outline, style = Stroke(w, join = StrokeJoin.Round))
}

fun DrawScope.apple(c: Offset, r: Float, alpha: Float = 1f, face: Boolean = true) {
    ovalO(c.plus(-r * 0.3f, 0f), r * 0.62f, r * 0.82f, Color(0xFFEF4B4B).copy(alpha = alpha))
    ovalO(c.plus(r * 0.3f, 0f), r * 0.62f, r * 0.82f, Color(0xFFEF4B4B).copy(alpha = alpha))
    oval(c.plus(-r * 0.5f, -r * 0.3f), r * 0.14f, r * 0.3f, Color.White.copy(alpha = 0.5f * alpha), 20f)
    line(c.plus(0f, -r * 0.75f), c.plus(r * 0.1f, -r * 1.15f), r * 0.14f, Color(0xFF7A4B2A).copy(alpha = alpha))
    ovalO(c.plus(r * 0.5f, -r * 1.05f), r * 0.42f, r * 0.2f, Color(0xFF4CC95F).copy(alpha = alpha), -25f, 0.8f)
    if (face && r >= 3f) {
        for (sx in listOf(-1f, 1f)) {
            disc(c.plus(sx * r * 0.3f, -r * 0.08f), r * 0.17f, Color.White.copy(alpha = alpha))
            disc(c.plus(sx * r * 0.3f, -r * 0.05f), r * 0.09f, Pal.Ink.copy(alpha = alpha))
        }
        drawPath(Path().apply { moveTo(c.x - r * 0.22f, c.y + r * 0.3f); quadraticTo(c.x, c.y + r * 0.52f, c.x + r * 0.22f, c.y + r * 0.3f) }, Pal.Ink.copy(alpha = alpha), style = Stroke(maxOf(0.35f, r * 0.07f), cap = StrokeCap.Round))
    }
}
