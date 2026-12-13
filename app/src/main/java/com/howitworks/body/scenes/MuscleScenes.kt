package com.howitworks.body.scenes

import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.drawscope.withTransform
import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.max
import kotlin.math.sin

private val MuscleHot = Color(0xFFE5384C)
private val MuscleCool = Color(0xFFFFA3AD)
private val Tendon = Color(0xFFFFF3E0)

private operator fun Offset.times(f: Float) = Offset(x * f, y * f)
private operator fun Offset.plus(o: Offset) = Offset(x + o.x, y + o.y)
private operator fun Offset.minus(o: Offset) = Offset(x - o.x, y - o.y)

/** A muscle belly between two attachment points. [pull] 0 = relaxed (long, thin, pale), 1 = squeezed (short, fat, bright). */
internal fun DrawScope.muscle(a: Offset, b: Offset, pull: Float, thinW: Float = 5f, fatW: Float = 10f) {
    val mid = a.mix(b, 0.5f)
    val ang = atan2(b.y - a.y, b.x - a.x)
    val len = dist(a, b)
    val belly = len * (0.78f - 0.1f * pull)
    val w = lerpF(thinW, fatW, pull)
    val tendA = a.mix(b, 0.5f - belly / len / 2f)
    val tendB = a.mix(b, 0.5f + belly / len / 2f)
    line(a, tendA, 2.2f, Outline); line(a, tendA, 1.2f, Tendon)
    line(tendB, b, 2.2f, Outline); line(tendB, b, 1.2f, Tendon)
    val col = colorMix(MuscleCool, MuscleHot, pull)
    rotate(ang * 180f / kotlin.math.PI.toFloat(), mid) {
        ovalO(mid, belly / 2f, w / 2f, col, 0f, 1.2f)
        for (k in -1..1) line(Offset(mid.x - belly * 0.36f, mid.y + k * w * 0.24f), Offset(mid.x + belly * 0.36f, mid.y + k * w * 0.24f), 0.7f, Color(0x55B3182B))
        oval(Offset(mid.x - belly * 0.12f, mid.y - w * 0.22f), belly * 0.22f, w * 0.1f, Color(0x77FFFFFF))
    }
}

internal fun DrawScope.arrowsToward(a: Offset, b: Offset, amount: Float, color: Color = Pal.Orange) {
    if (amount <= 0.02f) return
    val mid = a.mix(b, 0.5f)
    arrow(a.mix(mid, 0.1f), a.mix(mid, 0.55f), 1.5f, color, amount)
    arrow(b.mix(mid, 0.1f), b.mix(mid, 0.55f), 1.5f, color, amount)
}

// ------------------------------------------------------------------ arm muscles

internal fun DrawScope.armMusclesScene(t: Float) = unit {
    val st = stepIndex(t)
    val lt = stepLocal(t)
    val sh = Offset(34f, 34f)
    val l1 = 30f; val l2 = 27f
    val c = when (st) {
        0 -> 0.15f
        1 -> smooth(seg(lt, 0.1f, 0.55f))
        else -> 1f - smooth(seg(lt, 0.1f, 0.55f))
    }
    val a2 = 135f * c
    val el = sh + dirOf(0f) * l1
    val wr = el + dirOf(a2) * l2
    val n2 = Offset(cos(deg(a2)), -sin(deg(a2)))
    val d2 = dirOf(a2)

    kidBust(sh, t, open = if (c > 0.7f) 0.5f else 0f)
    skinLimb(listOf(sh, el, wr), 25f)
    discO(sh, 11f, Color(0xFFFFDDC4), 0.8f)
    // bones inside, small and behind
    bone(sh, el, 4f, alpha = 0.9f)
    bone(el, wr, 3.4f, alpha = 0.9f)
    // hand
    discO(wr + d2 * 4f, 4.8f, Color(0xFFFFDDC4), 1.2f)

    // biceps in front, triceps behind
    val bicA = sh + Offset(5f, 4f)
    val bicB = el + d2 * 6f + n2 * 3.2f
    val triA = sh + Offset(-5f, 6f)
    val triB = el + Offset(-3.2f, -3f) - d2 * 1f - n2 * 3f
    muscle(triA, triB, 1f - c, 6f, 11f)
    muscle(bicA, bicB, c, 6.5f, 15f)

    if (c > 0.92f) crunch(bicA.mix(bicB, 0.5f).plus(-9f, -6f), 9f, seg(frac(lt * 1.0f), 0f, 0.5f))
    val a = stepOn(t, 0)
    // step 1: ropes -> a close-up of the stretchy fibres
    val zoom = a
    if (zoom > 0.01f) {
        val wc = Offset(74f, 30f)
        spot(Offset(bicA.mix(bicB, 0.5f).x, bicA.mix(bicB, 0.5f).y), 8f, t, alpha = zoom)
        line(bicA.mix(bicB, 0.5f).plus(6f, 0f), wc.plus(-20f, 6f), 1.2f, Outline.copy(alpha = 0.4f * zoom))
        magnify(wc, 24f * (0.6f + 0.4f * zoom), MuscleHot, zoom) {
            drawRect(Color(0xFFFFF2F2), Offset(0f, 0f), androidx.compose.ui.geometry.Size(100f, 100f))
            val sq = 0.5f + 0.5f * sin(t * 18f)
            for (k in 0 until 5) {
                val y = wc.y - 12f + k * 6f
                val pts = List(16) { i ->
                    val x = wc.x - 20f * (1f - 0.35f * sq) + i / 15f * 40f * (1f - 0.35f * sq)
                    Offset(x, y + sin(i * 1.6f + k) * (1.2f + 2.2f * sq))
                }
                polyline(pts, 3.6f * (0.8f + 0.5f * sq), Outline)
                polyline(pts, 2.4f * (0.8f + 0.5f * sq), colorMix(MuscleCool, MuscleHot, sq))
            }
            arrow(wc.plus(-23f, -17f), wc.plus(-14f, -17f), 1.3f, Pal.Orange)
            arrow(wc.plus(23f, -17f), wc.plus(14f, -17f), 1.3f, Pal.Orange)
        }
    }
    if (st == 1) {
        val s = stepOn(t, 1)
        arrowsToward(bicA, bicB, s)
        // brain signal into the muscle
        val sig = listOf(Offset(22f, 14f), Offset(28f, 24f), bicA.plus(2f, 4f))
        signal(sig, seg(lt, 0f, 0.35f), 2.3f)
        curvedArrow(List(7) { i -> polar(el, 14f, deg(92f - i * (a2 * 0.75f / 6f))) }, 1.3f, Pal.Orange, s * c)
        spot(bicA.mix(bicB, 0.5f), 12f, t, alpha = s)
    }
    if (st == 2) {
        val s = stepOn(t, 2)
        arrow(bicA.plus(-6f, 10f), bicA.plus(-6f, 0f), 1.4f, Color(0xFF3FA1E8), s * (1f - c))
        spot(bicA.mix(bicB, 0.5f), 12f, t, alpha = s * 0.9f)
        spot(triA.mix(triB, 0.5f), 10f, t, alpha = s * 0.6f)
    }
}

// ------------------------------------------------------------------ leg muscles

internal fun DrawScope.legMusclesScene(t: Float) = unit {
  withTransform({ translate(8f, 3f); scale(1.04f, 1.04f, Offset(50f, 50f)) }) {
    val st = stepIndex(t)
    val lt = stepLocal(t)
    val hip = Offset(42f, 20f)
    val l1 = 33f; val l2 = 29f
    val phase = lt * tau() * 2f
    val bendAmt = when (st) {
        0 -> 0.25f
        1 -> wave(lt * 2f, 1f)
        else -> max(0f, sin(phase + 1.2f))
    }
    val a1 = when (st) { 2 -> 28f * sin(phase); 1 -> 18f * (bendAmt - 0.5f); else -> 0f }
    val a2 = -100f * bendAmt
    val kn = hip + dirOf(a1) * l1
    val abs2 = a1 + a2
    val an = kn + dirOf(abs2) * l2
    val d1 = dirOf(a1); val d2 = dirOf(abs2)
    val n1 = Offset(cos(deg(a1)), -sin(deg(a1)))
    val n2 = Offset(cos(deg(abs2)), -sin(deg(abs2)))

    drawRect(Color(0xFF8ED36B), Offset(0f, 91f), androidx.compose.ui.geometry.Size(100f, 9f))
    drawRect(Outline, Offset(0f, 91f), androidx.compose.ui.geometry.Size(100f, 9f), style = Stroke(1.2f))

    skinLimb(listOf(hip, kn, an), 22f)
    discO(hip, 11f, Color(0xFFFFDDC4), 0.8f)
    bone(hip, kn, 4.2f, alpha = 0.9f)
    bone(kn, an, 3.4f, alpha = 0.9f)
    discO(kn, 3.4f, BoneFill, 1f)
    val toe = an + dirOf(abs2 + 90f) * 9f
    ovalO(an.mix(toe, 0.55f).plus(0f, 2.5f), 8.5f, 4.5f, Color(0xFF6A7BFF), 0f, 1.2f)

    val quad = 1f - bendAmt
    val hams = bendAmt
    val calf = if (st == 2) max(0f, sin(phase + 3f)) else if (st == 1) 1f - bendAmt * 0.6f else 0.3f
    // front of the thigh pulls the shin straight; back of the thigh bends the knee
    muscle(hip + n1 * 4f + d1 * 5f, kn + n2 * 3f + d2 * 6f, quad, 6f, 12f)
    muscle(hip - n1 * 4f + d1 * 5f, kn - n2 * 3f + d2 * 7f, hams, 5.5f, 11f)
    muscle(kn - n2 * 3f + d2 * 3f, an - n2 * 1.8f - d2 * 1f, calf, 5f, 10f)

    if (st == 0) {
        val a = stepOn(t, 0)
        arrowsToward(hip + n1 * 4f + d1 * 5f, kn + n2 * 3f + d2 * 6f, a * (0.4f + 0.6f * bump(frac(lt * 2f), 0f, 1f)))
        spot(hip.mix(kn, 0.5f), 14f, t, alpha = a)
        spot(kn.mix(an, 0.5f), 12f, t, alpha = a * 0.7f)
    }
    if (st == 1) {
        val a = stepOn(t, 1)
        // thigh and calf muscles take turns: the active one is bright, the sleeping one pale
        spot(hip.mix(kn, 0.5f).plus(if (quad > 0.5f) 4f else -4f, 0f), 11f, t, alpha = a)
        spot(kn.mix(an, 0.4f).plus(-4f, 0f), 10f, t, alpha = a * calf)
        curvedArrow(List(6) { i -> polar(kn, 14f, deg(100f - i * 12f)) }, 1.3f, Pal.Orange, a * hams)
        curvedArrow(List(6) { i -> polar(kn, 14f, deg(40f + i * 12f)) }, 1.3f, Pal.Orange, a * quad)
    }
    if (st == 2) {
        val a = stepOn(t, 2)
        arrow(Offset(86f, 82f), Offset(94f, 82f), 1.8f, Pal.Orange, a)
        if (an.y > 82f) for (i in 0 until 3) disc(Offset(toe.x - 3f + i * 3f, 90f - i), 1.4f, Color(0xB3D9C4A0))
    }
  }
}

// ------------------------------------------------------------------ core muscles

internal fun DrawScope.coreMusclesScene(t: Float) = unit {
  withTransform({ translate(0f, -1f); scale(1.05f, 1.05f, Offset(50f, 60f)) }) {
    val st = stepIndex(t)
    val lt = stepLocal(t)
    val ground = 88f
    val hip = Offset(54f, 74f)
    val len = 34f
    val phi = when (st) {
        0 -> 8f * sin(lt * tau() * 2f)
        1 -> lerpF(60f, 4f, smooth(seg(lt, 0.1f, 0.5f))) + 56f * smooth(seg(lt, 0.7f, 0.95f))
        else -> 3f
    }
    val c = when (st) {
        0 -> 0.5f + 0.5f * sin(lt * tau() * 4f)
        1 -> if (lt < 0.5f) smooth(seg(lt, 0.05f, 0.4f)) else 1f - smooth(seg(lt, 0.7f, 0.95f)) * 0.7f
        else -> 0.5f + 0.5f * sin(t * 90f)
    }
    val dir = Offset(-sin(deg(phi)), -cos(deg(phi)))
    val nrm = Offset(cos(deg(phi)), -sin(deg(phi)))
    val top = hip + dir * len
    val shake = if (st == 2) sin(t * 90f) * 0.7f else 0f

    // ground and legs (knees up, feet flat)
    drawRect(Color(0xFFFFD66B), Offset(0f, ground), androidx.compose.ui.geometry.Size(100f, 12f))
    drawRect(Outline, Offset(0f, ground), androidx.compose.ui.geometry.Size(100f, 12f), style = Stroke(1.2f))
    val knee = Offset(76f, 58f)
    val foot = Offset(86f, ground - 3f)
    polyline(listOf(hip, knee, foot), 11f, Outline)
    polyline(listOf(hip, knee, foot), 9f, Color(0xFF7E6BD6))
    ovalO(foot.plus(3f, 0f), 7f, 3.2f, Color(0xFF6A7BFF), 0f, 1.1f)

    // torso
    val torso = listOf(hip, hip.mix(top, 0.5f), top)
    polyline(torso, 19f, Outline)
    polyline(torso, 17f, Color(0xFFFFDDC4))
    // ribs hint and pelvis
    ovalO(hip, 9f, 6f, Color(0xFFFFF4D6), 0f, 0.9f)
    ovalO(top.mix(hip, 0.12f), 9f, 5f, Color(0xFFFFF4D6), 0f, 0.9f)
    // belly muscles on the front, in three bands that get shorter and fatter
    val absA = hip + dir * 6f + nrm * 5.4f
    val absB = hip + dir * (len - 5f) + nrm * 5.4f
    val bands = 3
    for (i in 0 until bands) {
        val u0 = i / bands.toFloat(); val u1 = (i + 1) / bands.toFloat()
        val p0 = absA.mix(absB, u0 + 0.03f); val p1 = absA.mix(absB, u1 - 0.03f)
        val m = p0.mix(p1, 0.5f)
        val ang = atan2(p1.y - p0.y, p1.x - p0.x)
        rotate(ang * 180f / kotlin.math.PI.toFloat(), m) {
            ovalO(m, dist(p0, p1) / 2f * (1.1f - 0.12f * c), 2.8f + 1.6f * c, colorMix(MuscleCool, MuscleHot, c), 0f, 1f)
        }
    }
    // side belly muscle (strap)
    val back = hip + dir * (len * 0.5f) - nrm * 6.5f
    ovalO(back, 3f, len * 0.35f, colorMix(MuscleCool, Color(0xFFEA6A78), c), -phi, 0.9f)

    // head and arms
    val head = top + dir * 11f + Offset(shake, 0f)
    discO(head, 9.5f, Color(0xFFFFE3CC), 1.3f)
    val mouthOpen = if (st == 2) 0.5f + 0.5f * sin(t * 90f) else if (st == 1) 0.2f else 0f
    face(head, 9.5f, t, open = mouthOpen, surprised = if (st == 2) 0.2f else 0f)
    val shoulder = top.mix(hip, 0.12f) + nrm * 3f
    val hand = shoulder + nrm * 11f + dir * -3f
    polyline(listOf(shoulder, shoulder + nrm * 8f + dir * -6f, hand), 6f, Outline)
    polyline(listOf(shoulder, shoulder + nrm * 8f + dir * -6f, hand), 4.4f, Color(0xFFFFDDC4))

    // arrows
    val mid = absA.mix(absB, 0.5f)
    if (st == 0) {
        val a = stepOn(t, 0)
        for (side in listOf(-1f, 1f)) arrow(mid + nrm * (side * 14f), mid + nrm * (side * 8f), 1.5f, Pal.Orange, a)
        spot(mid, 13f, t, alpha = a)
    }
    if (st == 1) {
        val a = stepOn(t, 1)
        arrowsToward(absA, absB, a * c)
        curvedArrow(List(8) { i -> polar(hip, 26f, deg(-100f + i * (if (phi > 20f) 6f else 0f) - 30f)) }, 1.4f, Pal.Orange, a * seg(phi, 20f, 60f) * 0f)
        curvedArrow(List(7) { i -> polar(hip, 42f, deg(-165f + i * 14f)) }, 1.5f, Pal.Orange, a * (1f - seg(phi, 0f, 40f)))
        spot(mid, 13f, t, alpha = a)
    }
    if (st == 2) {
        val a = stepOn(t, 2)
        for (i in 0 until 3) {
            val p = head.plus(13f + i * 4f, -8f + i * 4f)
            val k = 0.5f + 0.5f * sin(t * 90f + i)
            sparkle(p, 2.6f * (0.6f + k), Color(0xFFFFE347).copy(alpha = a))
        }
        for (i in 0 until 3) arrow(mid + nrm * 12f + dir * (i * 4f - 4f), mid + nrm * 7f + dir * (i * 4f - 4f), 1.1f, Pal.Orange, a * (0.4f + 0.6f * c))
        spot(mid, 13f, t, alpha = a * 0.9f)
    }
  }
}
