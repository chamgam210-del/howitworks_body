package com.howitworks.body.scenes

import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import kotlin.math.PI
import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.max
import kotlin.math.sin

internal val BoneFill = Color(0xFFFFF4D6)
internal val Jelly = Color(0xFF7FD3F5)

/** Direction for an angle measured from "straight down", turning towards +x. */
internal fun dirOf(angDeg: Float): Offset = Offset(sin(deg(angDeg)), cos(deg(angDeg)))

internal fun DrawScope.bone(a: Offset, b: Offset, w: Float, fill: Color = BoneFill, alpha: Float = 1f) {
    val ang = atan2(b.y - a.y, b.x - a.x)
    val nx = -sin(ang); val ny = cos(ang)
    val k = w * 0.62f
    val off = w * 0.34f
    val ends = listOf(a, b)
    val o = Outline.copy(alpha = alpha)
    line(a, b, w + 2f, o)
    for (e in ends) for (sgn in listOf(-1f, 1f)) drawCircle(o, k + 1f, Offset(e.x + nx * off * sgn, e.y + ny * off * sgn))
    val f = fill.copy(alpha = alpha)
    line(a, b, w, f)
    for (e in ends) for (sgn in listOf(-1f, 1f)) drawCircle(f, k, Offset(e.x + nx * off * sgn, e.y + ny * off * sgn))
}

internal fun DrawScope.skinLimb(pts: List<Offset>, w: Float, alpha: Float = 0.5f) {
    polyline(pts, w + 2.4f, Outline.copy(alpha = 0.55f))
    polyline(pts, w, Color(0xFFFFDDC4))
}

private fun DrawScope.kneeOrElbowWindow(c: Offset, r: Float, bend: Float, alpha: Float, knee: Boolean, t: Float) {
    magnify(c, r, Color(0xFF47B5E8), alpha) {
        drawRect(Color(0xFFFFEFEF), Offset(0f, 0f), Size(100f, 100f))
        val j = c.plus(0f, 1f)
        // two bone ends joined by a cushion
        val up = j.plus(0f, -r * 0.95f)
        val lowDir = dirOf(180f - bend)
        val low = j.plus(lowDir.x * r * 0.95f * -1f, lowDir.y * r * 0.95f * -1f)
        val lowEnd = Offset(j.x + sin(deg(bend)) * r * 0.95f, j.y + cos(deg(bend)) * r * 0.95f)
        bone(up, j.plus(0f, -3f), 9f)
        bone(j.plus(sin(deg(bend)) * 3f, cos(deg(bend)) * 3f), lowEnd, 8f)
        // soft blue cushions where bones meet
        discO(j.plus(0f, -3f), 6.5f, Jelly, 1f)
        discO(j.plus(sin(deg(bend)) * 3f, cos(deg(bend)) * 3f), 5.5f, Color(0xFF9BE0FA), 1f)
        for (i in 0 until 5) {
            val a = i * 1.3f + t * 8f
            disc(j.plus(cos(a) * 9f, sin(a * 1.2f) * 5f), 1f, Code.Water)
        }
        // stretchy bands (ligaments) hold the bones together
        line(j.plus(-9f, -8f), lowEnd.plus(-8f, -8f), 1.6f, Color(0xFFFFB347))
        line(j.plus(9f, -8f), lowEnd.plus(8f, -8f), 1.6f, Color(0xFFFFB347))
        if (knee) discO(j.plus(10f, -6f), 4.2f, BoneFill, 1f)
        // bend arrow
        curvedArrow(List(8) { i -> polar(j, r * 0.7f, deg(60f - i * (bend * 0.7f / 7f))) }, 1.3f, Pal.Orange)
    }
}

// ------------------------------------------------------------------ skull

internal fun DrawScope.skullScene(t: Float) = unit {
    val st = stepIndex(t)
    val lt = stepLocal(t)
    val impact = if (st == 0) seg(lt, 0.35f, 0.55f) else 0f
    val shake = if (st == 0 && lt in 0.4f..0.7f) sin(lt * 90f) * 1.2f else 0f
    val c = Offset(46f + shake, 36f)

    // the helmet-like skull
    discO(c, 29f, BoneFill, 1.8f)
    val faceBox = Offset(c.x, 72f)
    roundRectO(faceBox, 34f, 24f, 9f, BoneFill, 0f, 1.5f)
    for (i in 0 until 5) roundRectO(Offset(c.x - 12f + i * 6f, 80f), 5f, 6f, 1.6f, Color.White, 0f, 0.8f)
    ovalO(Offset(c.x - 9f, 67f), 6f, 6.5f, Color(0xFF4B3A66), 0f, 1.2f)
    ovalO(Offset(c.x + 9f, 67f), 6f, 6.5f, Color(0xFF4B3A66), 0f, 1.2f)
    disc(Offset(c.x - 9f, 67f), 2.2f, Color.White); disc(Offset(c.x + 9f, 67f), 2.2f, Color.White)
    drawPath(Path().apply { moveTo(c.x, 72f); lineTo(c.x - 2.8f, 76f); lineTo(c.x + 2.8f, 76f); close() }, Color(0xFF4B3A66))
    // seams between the skull plates
    val seam = Path().apply {
        moveTo(c.x - 24f, c.y - 16f)
        var x = c.x - 24f; var up = true
        while (x < c.x + 24f) { x += 6f; lineTo(x, c.y - 16f + (if (up) -3f else 3f)); up = !up }
    }
    drawPath(seam, Color(0xFFC8B58A), style = Stroke(1f))
    line(c.plus(0f, -29f), c.plus(0f, -16f), 1f, Color(0xFFC8B58A))
    // shell highlight when it takes the hit
    val glowShell = if (st == 1) stepOn(t, 1) else 0f
    if (glowShell > 0.01f) drawCircle(Color(0xFFFFC928).copy(alpha = glowShell), 29f, c, style = Stroke(2.6f))
    // window onto the soft brain inside
    val inside = Offset(c.x, c.y)
    val windowR = 21f
    drawCircle(Color(0xFFFFF0F4), windowR, inside)
    drawCircle(Color(0xFF9FDDFB).copy(alpha = 0.55f), windowR, inside, style = Stroke(5f))
    drawCircle(Outline, windowR + 2.4f, inside, style = Stroke(1.2f))
    val brainShake = if (st == 0 && lt in 0.55f..0.75f) 0.6f else 0f
    brainIcon(inside.plus(brainShake, 0f), 14f, 0f, t, mood = if (st == 2) 0.6f else 0f)
    // ball flies in, bonks and bounces off
    val ballU = if (st == 0) seg(lt, 0.05f, 0.5f) else if (st == 1) 1f - seg(lt, 0.0f, 0.5f) * 0f else 0f
    val ball = when (st) {
        0 -> Offset(lerpF(98f, c.x + 32f, smooth(ballU)), lerpF(14f, c.y - 8f, smooth(ballU)))
        1 -> Offset(lerpF(c.x + 32f, 100f, smooth(seg(lt, 0f, 0.5f))), lerpF(c.y - 8f, 4f, smooth(seg(lt, 0f, 0.5f))))
        else -> Offset(120f, 0f)
    }
    if (ball.x < 105f) {
        discO(ball, 4.2f, Color(0xFFFF7A59), 1.2f)
        line(ball.plus(-2.6f, -2f), ball.plus(2.6f, 2f), 0.9f, Color.White)
        // motion streaks
        if (st == 0 && ballU in 0.05f..0.95f) for (i in 1..3) line(ball.plus(4f * i, -2f * i), ball.plus(4f * i + 3f, -2f * i - 1.4f), 1.1f, Color(0x66FF7A59))
    }
    // BONK
    val bonk = if (st == 0) bump(lt, 0.48f, 0.9f) else 0f
    if (bonk > 0.02f) {
        val p = Offset(c.x + 31f, c.y - 7f)
        sparkle(p, 9f * bonk, Color(0xFFFFE347))
        for (i in 0 until 3) sparkle(p.plus(4f + i * 4f, -4f + i * 3f), 3.5f * bonk, Color(0xFFFF7A59))
    }
    // step 2: the hit spreads out round the hard shell and stops
    if (st == 1) {
        val a = stepOn(t, 1)
        for (side in listOf(-1f, 1f)) {
            val arc = List(10) { i -> polar(c, 34f, deg(-12f - side * (i * 7f))) }
            val prog = frac(lt * 2f)
            curvedArrow(trim(arc, 0.2f + 0.8f * prog), 1.7f, Pal.Orange, a * (1f - seg(prog, 0.8f, 1f)))
        }
    }
    // step 3: brain safe, cushion of water, a thumbs-up shield
    if (st == 2) {
        val a = stepOn(t, 2)
        for (i in 0 until 8) {
            val ang = i / 8f * tau() + t * 2f
            disc(polar(inside, windowR - 2.5f, ang), 1.2f, Code.Water.copy(alpha = a))
        }
        for (i in 0 until 4) arrow(polar(inside, 38f, deg(-40f + i * 28f)), polar(inside, 31.5f, deg(-40f + i * 28f)), 1.2f, Color(0xFFFF7A59), 0.5f * a * (0.5f + 0.5f * sin(t * 20f)))
        sparkle(inside.plus(20f, -20f), 3f, Pal.Yellow); sparkle(inside.plus(-22f, -18f), 2.4f, Pal.Yellow)
    }
    spot(Offset(c.x + 29f, c.y - 8f), 10f, t, alpha = stepOn(t, 0))
    spot(c.plus(0f, 12f), 36f, t, alpha = stepOn(t, 1) * 0.8f)
    spot(inside, 16f, t, alpha = stepOn(t, 2))
}

// ------------------------------------------------------------------ ribs

internal fun DrawScope.ribsScene(t: Float) = unit {
    val st = stepIndex(t)
    val lt = stepLocal(t)
    val breath = when (st) { 2 -> wave(lt * 2f, 1f); else -> 0.15f * wave(t, 6f) }
    val cx = 50f

    // lungs and heart behind the ribs
    val k = 1f + 0.12f * breath
    ovalO(Offset(cx - 17f * k, 52f), 14f * k, 22f * k, Color(0xFFFF9DB5), 5f, 1.2f)
    ovalO(Offset(cx + 17f * k, 52f), 14f * k, 22f * k, Color(0xFFFF9DB5), -5f, 1.2f)
    val hb = 1f + 0.08f * wave(t, 12f)
    heart(Offset(cx + 10f, 58f), 8.4f * hb, Outline)
    heart(Offset(cx + 10f, 58f), 7.4f * hb, Pal.Red)
    // spine behind
    for (i in 0 until 9) roundRectO(Offset(cx, 24f + i * 7f), 6f, 5f, 1.5f, Color(0xFFE9DCB4), 0f, 0.8f)
    // collar bone
    val lift = -3.2f * breath
    bone(Offset(cx - 3f, 24f + lift), Offset(cx - 26f, 22f + lift), 3f)
    bone(Offset(cx + 3f, 24f + lift), Offset(cx + 26f, 22f + lift), 3f)
    // the rib cage: 6 pairs of curved bones that join the breastbone in front
    for (side in listOf(-1f, 1f)) {
        for (i in 0 until 6) {
            val y0 = 30f + i * 8.4f + lift * (1f - i * 0.1f)
            val spread = (22f + (if (i < 4) i * 1.4f else (6f - i) * 4f)) * (1f + 0.1f * breath)
            val pts = bez(
                Offset(cx + side * 3f, y0),
                Offset(cx + side * spread * 0.9f, y0 - 2f),
                Offset(cx + side * spread * 1.15f, y0 + 9f),
                Offset(cx + side * 5f, y0 + 7.5f),
                14,
            )
            polyline(pts, 3.8f, Outline)
        }
        for (i in 0 until 6) {
            val y0 = 30f + i * 8.4f + lift * (1f - i * 0.1f)
            val spread = (22f + (if (i < 4) i * 1.4f else (6f - i) * 4f)) * (1f + 0.1f * breath)
            val pts = bez(
                Offset(cx + side * 3f, y0),
                Offset(cx + side * spread * 0.9f, y0 - 2f),
                Offset(cx + side * spread * 1.15f, y0 + 9f),
                Offset(cx + side * 5f, y0 + 7.5f),
                14,
            )
            polyline(pts, 2.2f, BoneFill)
        }
    }
    // breastbone (front, tie-shaped)
    roundRectO(Offset(cx, 52f + lift), 5.5f, 40f, 2.5f, BoneFill, 0f, 1.2f)

    // step 2: a bump from outside bounces off the cage
    if (st == 1) {
        val u = lt
        val ball = Offset(lerpF(98f, 74f, smooth(seg(u, 0.05f, 0.4f))) + (if (u > 0.4f) smooth(seg(u, 0.4f, 0.8f)) * 24f else 0f), lerpF(52f, 56f, smooth(seg(u, 0.05f, 0.4f))) - (if (u > 0.4f) smooth(seg(u, 0.4f, 0.8f)) * 14f else 0f))
        discO(ball, 5f, Color(0xFFFF7A59), 1.2f)
        if (u in 0.38f..0.7f) sparkle(Offset(74f, 56f), 7f * bump(u, 0.38f, 0.7f), Color(0xFFFFE347))
        val shield = stepOn(t, 1)
        drawCircle(Color(0xFFFFC928).copy(alpha = 0.7f * shield), 35f, Offset(cx, 52f), style = Stroke(1.6f))
    }
    // step 3: the cage swings up and out
    if (st == 2) {
        val a = stepOn(t, 2)
        val inhale = breath
        for (side in listOf(-1f, 1f)) {
            arrow(Offset(cx + side * 30f, 66f), Offset(cx + side * (30f + 9f * inhale), 66f - 5f * inhale), 1.6f, Pal.Orange, a)
            curvedArrow(List(6) { i -> polar(Offset(cx + side * 6f, 28f), 9f, deg(-90f + side * (20f + i * 12f))) }, 1.1f, Color(0xFF3FC1E8), a * 0.8f)
        }
        chevrons(listOf(Offset(cx, 2f), Offset(cx, 22f)), t, 2, 1.8f, Color(0xFF3FC1E8), alpha = a * (if (breath > 0.5f) 1f else 0.4f), speed = 1.2f)
    }
    spot(Offset(cx, 52f), 33f, t, alpha = stepOn(t, 0) * 0.6f)
    spot(Offset(cx + 10f, 58f), 12f, t, alpha = stepOn(t, 1) * 0.8f)
    spot(Offset(cx + 20f, 60f), 12f, t, alpha = stepOn(t, 2) * 0.8f)
}

// ------------------------------------------------------------------ spine

internal fun DrawScope.spineScene(t: Float) = unit {
    val st = stepIndex(t)
    val lt = stepLocal(t)
    val bend = when (st) { 1 -> sin(lt * tau()) * 1f * smooth(seg(lt, 0f, 0.15f)) * (1f - smooth(seg(lt, 0.85f, 1f))); else -> 0f }
    val twist = if (st == 1) sin(lt * tau() * 1f + 0.4f) else 0f
    val base = listOf(Offset(52f, 88f), Offset(48f, 72f), Offset(52f, 54f), Offset(48f, 38f), Offset(50f, 22f))
    val ctrl = base.mapIndexed { i, p -> Offset(p.x + bend * 14f * (i / 4f) * (i / 4f) * 2f, p.y + abs(bend) * 3f * (i / 4f)) }
    val spine = curve(ctrl, 12)
    val n = 18
    val hop = if (st == 0) lt * 1.4f else 2f
    val showCord = stepOn(t, 2)
    // vertebrae stacked on the curve
    for (i in 0 until n) {
        val u = i / (n - 1f)
        val p = pointOn(spine, 1f - u)
        val ang = angleOn(spine, 1f - u)
        val sz = 1.5f - 0.5f * u
        val pop = if (st == 0) bump(hop, u * 0.75f, u * 0.75f + 0.25f) else 0f
        rotate(ang * 180f / PI.toFloat() + 90f, p) {
            // jelly cushion
            roundRectO(p.plus(0f, 3.2f * sz), 9f * sz, 2.4f * sz, 1f, Jelly, 0f, 0.7f)
            roundRectO(p.plus(0f, -pop * 2f), 11f * sz, 4.6f * sz, 1.8f, if (pop > 0.1f) Color(0xFFFFE9A0) else BoneFill, 0f, 1f)
            // knob at the back
            roundRectO(p.plus(-7.4f * sz, -pop * 2f), 5f * sz, 2.4f * sz, 1f, BoneFill, 0f, 0.8f)
        }
    }
    // nerve cord and branches
    if (showCord > 0.01f) {
        val backSide = List(24) { i ->
            val u = i / 23f
            val p = pointOn(spine, u); p.plus(-6.4f, 0f)
        }
        tube(backSide, 3f, Code.Nerve.copy(alpha = showCord), Outline.copy(alpha = showCord), 0.8f)
        for (i in 1 until 8) {
            val p = backSide[(i * 3).coerceAtMost(backSide.lastIndex)]
            line(p, p.plus(-8f, 2f), 1.2f, Code.Nerve.copy(alpha = showCord))
            line(p, p.plus(-8f, 2f), 0.5f, Outline.copy(alpha = showCord * 0.6f))
        }
        signal(backSide.reversed(), seg(lt, 0.1f, 0.9f), 2.2f, alpha = showCord)
        brainIcon(Offset(46f, 10f), 8f, 0.5f * showCord, t, mood = showCord)
    } else {
        // head
        val head = pointOn(spine, 1f).plus(0f, -9f)
        discO(head, 9f, Color(0xFFFFE3CC), 1.3f)
        face(head, 9f, t)
    }
    // arrows for bending
    if (st == 1) {
        val a = stepOn(t, 1)
        curvedArrow(List(8) { i -> polar(Offset(50f, 82f), 38f, deg(-100f + i * 5f + bend * 0f)) }, 1.5f, Pal.Orange, a * (if (bend > 0f) 1f else 0f))
        curvedArrow(List(8) { i -> polar(Offset(50f, 82f), 38f, deg(-80f - i * 5f)) }, 1.5f, Pal.Orange, a * (if (bend < 0f) 1f else 0f))
    }
    spot(Offset(50f, 60f), 28f, t, alpha = stepOn(t, 0) * 0.6f)
    spot(Offset(50f, 56f), 26f, t, alpha = stepOn(t, 1) * 0.6f)
    spot(Offset(42f, 46f), 22f, t, alpha = stepOn(t, 2) * 0.7f)
}

private fun abs(x: Float) = if (x < 0f) -x else x

// ------------------------------------------------------------------ arm bones

/** The kid the limb belongs to: a head and a shirt on the left, so the arm has someone to be part of. */
internal fun DrawScope.kidBust(shoulder: Offset, t: Float, open: Float = 0f, look: Offset = Offset(1f, 0.2f), shirt: Color = Color(0xFF6AA7FF)) {
    roundRectO(shoulder.plus(-12f, 22f), 30f, 56f, 12f, shirt, 0f, 1.4f)
    ovalO(shoulder.plus(-12f, -22f), 12.5f, 13f, Pal.Skin, 0f, 1.4f)
    // hair
    drawPath(Path().apply {
        moveTo(shoulder.x - 25f, shoulder.y - 24f)
        quadraticTo(shoulder.x - 22f, shoulder.y - 40f, shoulder.x - 12f, shoulder.y - 36f)
        quadraticTo(shoulder.x - 2f, shoulder.y - 40f, shoulder.x + 1f, shoulder.y - 25f)
        quadraticTo(shoulder.x - 8f, shoulder.y - 30f, shoulder.x - 25f, shoulder.y - 24f)
    }, Color(0xFF5A3825))
    face(shoulder.plus(-11f, -21f), 11.5f, t, open = open, look = look)
}

internal fun DrawScope.armBonesScene(t: Float) = unit {
    val st = stepIndex(t)
    val lt = stepLocal(t)
    val sh = Offset(34f, 46f)
    val l1 = 27f; val l2 = 25f
    // upper arm angle (0 = hanging down, 90 = straight out, 180 = straight up) and forearm bend
    val a1 = when (st) {
        0 -> 72f + 5f * sin(lt * tau())
        1 -> 72f
        else -> 72f + 22f * ease(seg(lt, 0f, 0.22f))
    }
    val bend = when (st) {
        0 -> 0f
        1 -> keys(lt, 0f to 0f, 0.3f to 105f, 0.5f to 105f, 0.85f to 0f, 1f to 0f)
        else -> 64f * ease(seg(lt, 0f, 0.22f)) + 22f * sin(lt * tau() * 3f) * ease(seg(lt, 0.22f, 0.4f))
    }
    val el = sh + dirOf(a1) * l1
    val abs2 = a1 + bend
    val wr = el + dirOf(abs2) * l2

    kidBust(sh, t, open = 0f)
    skinLimb(listOf(sh, el, wr), 16f)
    discO(sh, 9f, Pal.Skin.copy(alpha = 0.5f), 0.6f)

    // bones glow one after another in step 1
    fun lit(i: Int): Float = if (st == 0) bump(frac(lt * 1.5f) , i / 3f, (i + 1) / 3f + 0.2f).coerceIn(0f, 1f) else 0f
    val n2 = Offset(cos(deg(abs2)), -sin(deg(abs2)))
    glow(sh.mix(el, 0.5f), 12f, Color(0xFFFFE347), lit(0))
    glow(el.mix(wr, 0.5f), 11f, Color(0xFFFFE347), lit(1))
    bone(sh, el, 6.4f)
    bone(el + n2 * 2f, wr + n2 * 2f, 3f)
    bone(el - n2 * 2f, wr - n2 * 2f, 3f)
    discO(sh, 4.6f, BoneFill, 1f)
    val hand = wr + dirOf(abs2) * 4.5f
    glow(hand, 8f, Color(0xFFFFE347), lit(2))
    discO(hand, 3.6f, BoneFill, 1f)
    for (f in -2..2) bone(hand, hand + dirOf(abs2 + f * 17f) * 7.6f, 2f)

    if (st == 0) {
        val a = stepOn(t, 0)
        // holding an apple: strong bones carry the weight
        apple(hand.plus(0f, -8f), 6.2f)
    }
    if (st == 1) {
        val a = stepOn(t, 1)
        curvedArrow(List(7) { i -> polar(el, 11f, deg(70f - i * (bend * 0.8f / 6f))) }, 1.5f, Pal.Orange, a * seg(bend, 5f, 20f))
        val win = Offset(78f, 80f)
        line(el.plus(0f, 7f), win.plus(-14f, -10f), 1.4f, Outline.copy(alpha = 0.45f * a))
        kneeOrElbowWindow(win, 20f * (0.5f + 0.5f * a), bend, a, false, t)
        glow(el, 8f, Color(0xFF47B5E8), a * 0.6f)
    }
    if (st == 2) {
        val a = stepOn(t, 2)
        twinkles(hand.plus(0f, -8f), 9f, t, a * ease(seg(lt, 0.3f, 0.5f)), 4, 2.6f)
        // little heart pops out when the arm hugs the air
        if (lt > 0.5f) heart(Offset(hand.x + 12f, hand.y - 14f - 6f * frac(lt * 3f)), 3f * (1f - frac(lt * 3f) * 0.4f), Color(0xFFFF6F91).copy(alpha = a * (1f - frac(lt * 3f))))
    }
}

// ------------------------------------------------------------------ leg bones

internal fun DrawScope.legBonesScene(t: Float) = unit {
    val st = stepIndex(t)
    val lt = stepLocal(t)
    val hip = Offset(44f, 20f)
    val l1 = 33f; val l2 = 29f
    val phase = lt * tau() * 2f
    val a1 = if (st == 2) 26f * sin(phase) else 0f
    val bendA = when (st) {
        0 -> 0f
        1 -> -110f * wave(lt * 1.5f, 1f)
        else -> -70f * max(0f, sin(phase + 1.2f)) - 4f
    }
    val kn = hip + dirOf(a1) * l1
    val abs2 = a1 + bendA
    val an = kn + dirOf(abs2) * l2

    // ground
    drawRect(Color(0xFF8ED36B), Offset(0f, 91f), Size(100f, 9f))
    drawRect(Outline, Offset(0f, 91f), Size(100f, 9f), style = Stroke(1.2f))

    // ground stripes slide by while walking
    if (st == 2) for (i in 0 until 6) { val x = ((i * 20f - lt * 160f) % 120f + 120f) % 120f - 10f; roundRectO(Offset(x, 95.5f), 9f, 2f, 1f, Color(0xFFB6E79A), 0f, 0.6f) }
    roundRectO(hip.plus(0f, -6f), 28f, 22f, 8f, Color(0xFF4F83E8), 0f, 1.3f)
    skinLimb(listOf(hip, kn, an), 17f)
    discO(hip, 7f, Pal.Skin.copy(alpha = 0.5f), 0.6f)
    val big = if (st == 0) 1f + 0.18f * bump(frac(lt * 2f), 0f, 1f) else 1f
    bone(hip, kn, 7f * big)
    val n2 = Offset(cos(deg(abs2)), -sin(deg(abs2)))
    bone(kn, an, 5f)
    bone(kn - n2 * 3f, an - n2 * 3f + dirOf(abs2) * -2f, 1.8f)
    discO(hip, 5f, BoneFill, 1f)
    // kneecap in front
    val cap = kn + n2 * 3.8f + dirOf(a1 + bendA * 0.5f) * 0f
    discO(cap, 3.4f, BoneFill, 1f)
    // foot
    val toe = an + dirOf(abs2 + 90f) * 10f
    bone(an, toe, 3.2f)
    val shoeA = an + dirOf(abs2 + 90f) * 5f
    ovalO(shoeA.plus(0f, 2.5f), 8.5f, 4.5f, Color(0xFF6A7BFF), 0f, 1.2f)
    val ankleY = max(an.y, toe.y)
    if (st == 2 && ankleY > 84f) {
        val p = Offset(toe.x, 90f)
        for (i in 0 until 3) disc(p.plus(-3f + i * 3f, -1f - i), 1.4f, Color(0xB3D9C4A0))
    }

    if (st == 0) {
        val a = stepOn(t, 0)
        // big bone ruler
        arrow(Offset(hip.x + 18f, hip.y + 4f), Offset(hip.x + 18f, kn.y - 2f), 1.4f, Pal.Orange, a)
        arrow(Offset(hip.x + 18f, kn.y - 2f), Offset(hip.x + 18f, hip.y + 4f), 1.4f, Pal.Orange, a)
        spot(Offset((hip.x + kn.x) / 2f, (hip.y + kn.y) / 2f), 14f, t, alpha = a)
        // tiny finger bone for comparison
        bone(Offset(80f, 40f), Offset(80f, 48f), 2.4f)
        for (i in 0 until 3) sparkle(Offset(hip.x - 8f, hip.y + 8f + i * 8f), 2.4f, Color(0xFFFFE347).copy(alpha = a))
    }
    if (st == 1) {
        val a = stepOn(t, 1)
        spot(kn, 10f, t, alpha = a)
        val win = Offset(78f, 44f)
        line(kn.plus(8f, 0f), win.plus(-22f, 0f), 1.2f, Outline.copy(alpha = 0.4f * a))
        kneeOrElbowWindow(win, 22f * (0.6f + 0.4f * a), -bendA, a, true, t)
    }
    if (st == 2) {
        val a = stepOn(t, 2)
        arrow(Offset(86f, 82f), Offset(94f, 82f), 1.8f, Pal.Orange, a)
        spot(hip, 9f, t, alpha = a * 0.8f); spot(kn, 9f, t, alpha = a * 0.8f); spot(an, 9f, t, alpha = a * 0.8f)
    }
}

private operator fun Offset.times(f: Float) = Offset(x * f, y * f)
private operator fun Offset.plus(o: Offset) = Offset(x + o.x, y + o.y)
private operator fun Offset.minus(o: Offset) = Offset(x - o.x, y - o.y)
