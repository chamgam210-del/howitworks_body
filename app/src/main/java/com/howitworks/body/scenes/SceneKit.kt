package com.howitworks.body.scenes

import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.graphics.lerp
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.min
import kotlin.math.sin

/** A looping animation drawn on a virtual 100 x 100 canvas. [t] runs 0..1 over [durationMs] and then repeats. */
class SceneSpec(val durationMs: Int, val draw: DrawScope.(t: Float) -> Unit)

object Pal {
    val Skin = Color(0xFFFFCBA4)
    val SkinDark = Color(0xFFF2A97F)
    val Red = Color(0xFFEF3E55)
    val RedDark = Color(0xFFC62B42)
    val Blue = Color(0xFF4F83E8)
    val Pink = Color(0xFFFF8CA6)
    val PinkLight = Color(0xFFFFC2D1)
    val Orange = Color(0xFFFFA05E)
    val Yellow = Color(0xFFFFD54F)
    val Green = Color(0xFF5BC76B)
    val Bone = Color(0xFFF6EDD6)
    val BoneShade = Color(0xFFDCCBA0)
    val Muscle = Color(0xFFE8505B)
    val Ink = Color(0xFF2B2D42)
    val White = Color.White
    val Sky = Color(0xFFBDEBFF)
}

fun seg(t: Float, a: Float, b: Float): Float = ((t - a) / (b - a)).coerceIn(0f, 1f)
fun smooth(x: Float): Float = x * x * (3f - 2f * x)
fun lerpF(a: Float, b: Float, t: Float): Float = a + (b - a) * t
fun frac(x: Float): Float = x - kotlin.math.floor(x)
fun tau(): Float = (2 * PI).toFloat()
fun wave(t: Float, cycles: Float, phase: Float = 0f): Float = 0.5f - 0.5f * cos((t * cycles + phase) * tau())
fun colorMix(a: Color, b: Color, t: Float) = lerp(a, b, t.coerceIn(0f, 1f))
fun bump(x: Float, a: Float, b: Float): Float {
    val s = seg(x, a, b)
    return sin(s * PI.toFloat())
}

fun pointOn(pts: List<Offset>, u: Float): Offset {
    if (pts.size == 1) return pts[0]
    var total = 0f
    val lens = FloatArray(pts.size - 1) { (pts[it + 1] - pts[it]).getDistance().also { d -> total += d } }
    var target = u.coerceIn(0f, 1f) * total
    for (i in lens.indices) {
        if (target <= lens[i] || i == lens.lastIndex) {
            val f = if (lens[i] == 0f) 0f else (target / lens[i]).coerceIn(0f, 1f)
            return Offset(lerpF(pts[i].x, pts[i + 1].x, f), lerpF(pts[i].y, pts[i + 1].y, f))
        }
        target -= lens[i]
    }
    return pts.last()
}

fun pathOf(pts: List<Offset>): Path {
    val p = Path()
    pts.forEachIndexed { i, o -> if (i == 0) p.moveTo(o.x, o.y) else p.lineTo(o.x, o.y) }
    return p
}

/** Runs [block] in a centred 100 x 100 coordinate system. */
inline fun DrawScope.unit(crossinline block: DrawScope.() -> Unit) {
    val s = min(size.width, size.height) / 100f
    withTransform({
        translate((size.width - 100f * s) / 2f, (size.height - 100f * s) / 2f)
        scale(s, s, Offset.Zero)
    }) { block() }
}

fun DrawScope.disc(c: Offset, r: Float, color: Color) = drawCircle(color, r, c)

fun DrawScope.line(a: Offset, b: Offset, w: Float, color: Color) =
    drawLine(color, a, b, w, StrokeCap.Round)

fun DrawScope.polyline(pts: List<Offset>, w: Float, color: Color) =
    drawPath(pathOf(pts), color, style = Stroke(w, cap = StrokeCap.Round, join = androidx.compose.ui.graphics.StrokeJoin.Round))

fun DrawScope.oval(c: Offset, rx: Float, ry: Float, color: Color, rotateDeg: Float = 0f) {
    rotate(rotateDeg, c) { drawOval(color, Offset(c.x - rx, c.y - ry), Size(rx * 2, ry * 2)) }
}

fun DrawScope.ovalStroke(c: Offset, rx: Float, ry: Float, color: Color, w: Float, rotateDeg: Float = 0f) {
    rotate(rotateDeg, c) { drawOval(color, Offset(c.x - rx, c.y - ry), Size(rx * 2, ry * 2), style = Stroke(w)) }
}

fun DrawScope.heart(c: Offset, s: Float, color: Color) {
    val p = Path().apply {
        moveTo(c.x, c.y + 0.95f * s)
        cubicTo(c.x - 0.4f * s, c.y + 0.6f * s, c.x - 1.2f * s, c.y + 0.2f * s, c.x - 1.2f * s, c.y - 0.35f * s)
        cubicTo(c.x - 1.2f * s, c.y - 0.85f * s, c.x - 0.5f * s, c.y - 1.1f * s, c.x, c.y - 0.55f * s)
        cubicTo(c.x + 0.5f * s, c.y - 1.1f * s, c.x + 1.2f * s, c.y - 0.85f * s, c.x + 1.2f * s, c.y - 0.35f * s)
        cubicTo(c.x + 1.2f * s, c.y + 0.2f * s, c.x + 0.4f * s, c.y + 0.6f * s, c.x, c.y + 0.95f * s)
        close()
    }
    drawPath(p, color)
}

fun DrawScope.sparkle(c: Offset, r: Float, color: Color) {
    val p = Path()
    for (i in 0 until 8) {
        val a = (PI / 4 * i - PI / 2).toFloat()
        val rad = if (i % 2 == 0) r else r * 0.35f
        val x = c.x + cos(a) * rad
        val y = c.y + sin(a) * rad
        if (i == 0) p.moveTo(x, y) else p.lineTo(x, y)
    }
    p.close()
    drawPath(p, color)
}

/** A friendly face. [open] 0..1 opens the mouth, [look] nudges the pupils, [t] drives blinking. */
fun DrawScope.face(c: Offset, r: Float, t: Float, open: Float = 0f, look: Offset = Offset.Zero, surprised: Float = 0f) {
    val blink = if (frac(t * 3f) > 0.93f) 0.12f else 1f
    val ex = r * 0.36f
    val ey = -r * 0.12f
    val er = r * (0.2f + 0.06f * surprised)
    for (s in listOf(-1f, 1f)) {
        val ec = Offset(c.x + s * ex, c.y + ey)
        oval(ec, er, er * 1.15f * blink, Pal.White)
        if (blink > 0.5f) disc(ec + Offset(look.x * er * 0.4f, look.y * er * 0.4f), er * 0.55f, Pal.Ink)
    }
    disc(Offset(c.x - r * 0.62f, c.y + r * 0.28f), r * 0.14f, Color(0x66FF5C7A))
    disc(Offset(c.x + r * 0.62f, c.y + r * 0.28f), r * 0.14f, Color(0x66FF5C7A))
    val my = c.y + r * 0.34f
    val o = maxOf(open, surprised * 0.8f)
    if (o > 0.05f) {
        oval(Offset(c.x, my + r * 0.05f), r * 0.2f, r * (0.06f + 0.16f * o), Pal.Ink)
    } else {
        val p = Path().apply {
            moveTo(c.x - r * 0.22f, my)
            quadraticTo(c.x, my + r * 0.24f, c.x + r * 0.22f, my)
        }
        drawPath(p, Pal.Ink, style = Stroke(r * 0.07f, cap = StrokeCap.Round))
    }
}

/** Soft cloud-like glow used behind highlighted things. */
fun DrawScope.glow(c: Offset, r: Float, color: Color, strength: Float) {
    if (strength <= 0.01f) return
    for (i in 4 downTo 1) {
        drawCircle(color.copy(alpha = 0.12f * strength), r * (0.6f + 0.25f * i), c)
    }
}
