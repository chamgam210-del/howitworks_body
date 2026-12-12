package com.howitworks.body.scenes

import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.clipPath
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.drawscope.scale
import kotlin.math.PI
import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.sin

internal fun degToRad(d: Float) = d * PI.toFloat() / 180f
internal fun dirDown(deg: Float) = Offset(sin(degToRad(deg)), cos(degToRad(deg)))

/** A bone with round knobs at both ends. */
internal fun DrawScope.bone(a: Offset, b: Offset, w: Float, color: Color = Pal.Bone) {
    line(a, b, w + 1.6f, Pal.BoneShade)
    line(a, b, w, color)
    val d = (b - a)
    val len = d.getDistance().coerceAtLeast(0.001f)
    val n = Offset(-d.y / len, d.x / len) * (w * 0.32f)
    for (end in listOf(a, b)) {
        disc(end + n, w * 0.62f, Pal.BoneShade); disc(end - n, w * 0.62f, Pal.BoneShade)
        disc(end + n, w * 0.52f, color); disc(end - n, w * 0.52f, color)
    }
}

// ------------------------------------------------------------------ skull

internal fun DrawScope.skullScene(t: Float) = unit {
    val sc = Offset(55f, 46f)
    val hit = seg(t, 0.04f, 0.2f)
    val bounce = seg(t, 0.2f, 0.34f)
    val shake = bump(t, 0.2f, 0.3f) * sin(t * 90f) * 1.6f
    val happy = smooth(seg(t, 0.66f, 0.8f))

    // skull
    scale(1f, 1f, sc) {
        val o = Offset(shake, 0f)
        // jaw
        drawRoundRect(Pal.BoneShade, Offset(40f + o.x, 70f), Size(30f, 20f), androidx.compose.ui.geometry.CornerRadius(8f))
        drawRoundRect(Pal.Bone, Offset(41.5f + o.x, 70f), Size(27f, 17.5f), androidx.compose.ui.geometry.CornerRadius(7f))
        for (i in 0 until 5) line(Offset(46f + i * 4.5f + o.x, 71f), Offset(46f + i * 4.5f + o.x, 79f), 0.9f, Pal.BoneShade)
        disc(sc + o, 31f, Pal.BoneShade)
        disc(sc + o, 29.5f, Pal.Bone)
        // sockets and nose
        oval(Offset(45f + o.x, 62f), 5.2f, 5.8f, Pal.Ink)
        oval(Offset(65f + o.x, 62f), 5.2f, 5.8f, Pal.Ink)
        val nose = Path().apply { moveTo(55f + o.x, 66f); lineTo(52f + o.x, 72f); lineTo(58f + o.x, 72f); close() }
        drawPath(nose, Pal.Ink)
        // brain safe inside the thick bone
        val bc = Offset(55f + o.x, 36f - 1.2f * wave(t, 4f) * happy)
        disc(bc, 19f, Color(0xFFE56B9B))
        disc(bc, 17.5f, Pal.Pink)
        for (i in 0 until 7) { val a = i * tau() / 7f; disc(bc + Offset(cos(a) * 12f, sin(a) * 11f), 5f, Pal.Pink) }
        face(bc + Offset(0f, 1f), 11f, t, open = happy * 0.6f, surprised = bump(t, 0.2f, 0.32f))
        // shine sweeping over the hard bone
        val sweep = seg(t, 0.34f, 0.64f)
        if (sweep > 0f && sweep < 1f) {
            clipPath(Path().apply { addOval(Rect(sc.x - 29.5f + o.x, sc.y - 29.5f, sc.x + 29.5f + o.x, sc.y + 29.5f)) }) {
                rotate(25f, sc) {
                    drawRect(Color(0x99FFFFFF), Offset(lerpF(10f, 95f, sweep), 0f), Size(9f, 100f))
                    drawRect(Color(0x66FFFFFF), Offset(lerpF(10f, 95f, sweep) - 7f, 0f), Size(4f, 100f))
                }
            }
        }
    }
    // the bonking ball
    if (t < 0.36f) {
        val p = if (t < 0.2f) {
            Offset(lerpF(2f, 33f, hit), lerpF(2f, 26f, hit * hit))
        } else {
            Offset(lerpF(33f, 8f, bounce), lerpF(26f, 8f, bounce) - 18f * sin(bounce * PI.toFloat()))
        }
        disc(p, 6f, Color(0xFFFF7043))
        drawArc(Color(0xFFFFEB3B), 200f, 140f, false, Offset(p.x - 6f, p.y - 6f), Size(12f, 12f), style = Stroke(2.2f))
        drawArc(Color(0xFF42A5F5), 20f, 140f, false, Offset(p.x - 6f, p.y - 6f), Size(12f, 12f), style = Stroke(2.2f))
        disc(p, 2f, Color.White)
        if (t in 0.2f..0.3f) {
            for (i in 0 until 5) {
                val a = i * tau() / 5f + 0.5f
                sparkle(Offset(30f, 28f) + Offset(cos(a) * 8f, sin(a) * 8f), 3f, Pal.Yellow)
            }
        }
    }
    if (happy > 0.3f) {
        heart(Offset(86f, 16f - 3f * wave(t, 5f)), 4f, Pal.Red)
        heart(Offset(20f, 30f - 3f * wave(t, 5f, 0.4f)), 3f, Pal.Pink)
    }
}

// ------------------------------------------------------------------ ribs

internal fun DrawScope.ribsScene(t: Float) = unit {
    val b = wave(t, 2.5f)
    val beatPhase = frac(t * 8f)
    val beat = maxOf(bump(beatPhase, 0f, 0.22f), 0.55f * bump(beatPhase, 0.28f, 0.45f))
    val protect = bump(t, 0.3f, 0.66f)

    // lungs and heart tucked inside
    for (s in listOf(-1f, 1f)) {
        oval(Offset(50f + s * 15f, 44f), 13f * (1f + 0.15f * b), 21f * (1f + 0.08f * b), Pal.Pink, s * 5f)
    }
    heart(Offset(57f, 50f), 8f * (1f + 0.14f * beat), Pal.Red)
    face(Offset(57f, 49f), 6.4f, t, surprised = beat)

    // shield glow when something bonks the cage
    if (protect > 0.02f) {
        drawCircle(Color(0xFF64B5F6).copy(alpha = 0.35f * protect), 44f, Offset(50f, 48f), style = Stroke(3f))
        drawCircle(Color(0xFF64B5F6).copy(alpha = 0.15f * protect), 41f, Offset(50f, 48f))
    }
    val ball = seg(t, 0.3f, 0.66f)
    if (ball > 0f && ball < 1f) {
        val bx = if (ball < 0.5f) lerpF(104f, 84f, ball / 0.5f) else lerpF(84f, 104f, (ball - 0.5f) / 0.5f)
        val by = if (ball < 0.5f) lerpF(14f, 36f, ball / 0.5f) else lerpF(36f, 66f, (ball - 0.5f) / 0.5f)
        disc(Offset(bx, by), 5f, Color(0xFFFFB300))
        if (ball in 0.45f..0.58f) sparkle(Offset(80f, 36f), 4f, Color.White)
    }

    // spine
    for (i in 0 until 14) {
        drawRoundRect(Pal.BoneShade, Offset(46f, 12f + i * 5.8f), Size(8f, 4.6f), androidx.compose.ui.geometry.CornerRadius(1.6f))
        drawRoundRect(Pal.Bone, Offset(46.6f, 12.6f + i * 5.8f), Size(6.8f, 3.4f), androidx.compose.ui.geometry.CornerRadius(1.4f))
    }
    // ribs (cage) + breastbone
    val expand = 1f + 0.13f * b
    for (i in 0 until 6) {
        val y0 = 17f + 11.2f * i - 2.2f * b
        val reach = (21f + 9f * kotlin.math.sin(i / 6f * 2.6f)) * expand
        for (s in listOf(-1f, 1f)) {
            val p = Path().apply {
                moveTo(50f + s * 4f, y0)
                cubicTo(50f + s * reach * 1.15f, y0 - 5f, 50f + s * reach * 1.3f, y0 + 10f, 50f + s * 5f, y0 + 13f)
            }
            drawPath(p, Pal.BoneShade, style = Stroke(4.8f, cap = StrokeCap.Round))
            drawPath(p, Pal.Bone, style = Stroke(3.2f, cap = StrokeCap.Round))
        }
    }
    drawRoundRect(Pal.BoneShade, Offset(47.5f, 18f), Size(5f, 46f), androidx.compose.ui.geometry.CornerRadius(2.5f))
    drawRoundRect(Pal.Bone, Offset(48.3f, 19f), Size(3.4f, 44f), androidx.compose.ui.geometry.CornerRadius(1.7f))
}

// ------------------------------------------------------------------ spine

internal fun DrawScope.spineScene(t: Float) = unit {
    val sway = sin(t * tau() * 2f) * (0.6f + 0.4f * smooth(seg(t, 0.2f, 0.5f)))
    fun cx(y: Float): Float {
        val f = ((y - 20f) / 68f).coerceIn(0f, 1f)
        return 50f + 5f * sin(f * PI.toFloat() * 1.5f) + 14f * sway * f * f
    }
    val ys = (0..10).map { 24f + 6.4f * it }
    val cord = (0..20).map { Offset(cx(20f + it * 3.5f), 20f + it * 3.5f) }
    // head
    val head = Offset(cx(15f), 11f)
    // pelvis
    val pel = Offset(cx(94f), 94f)
    oval(pel, 18f, 6f, Pal.BoneShade)
    oval(pel, 16.6f, 4.8f, Pal.Bone)

    polyline(cord, 3.2f, Pal.Yellow)
    val cordPulse = seg(t, 0.62f, 0.98f)
    for (i in 0 until 3) pulseAlongSpine(cord, frac(cordPulse * 1.5f + i / 3f), cordPulse)

    ys.forEachIndexed { i, y ->
        val x = cx(y)
        val ang = atan2(cx(y + 2f) - cx(y - 2f), 4f) * 180f / PI.toFloat()
        val w = 11f + 0.8f * i
        rotate(-ang, Offset(x, y)) {
            drawRoundRect(Pal.BoneShade, Offset(x - w / 2f - 0.8f, y - 2.8f), Size(w + 1.6f, 5.6f), androidx.compose.ui.geometry.CornerRadius(2.6f))
            drawRoundRect(Pal.Bone, Offset(x - w / 2f, y - 2f), Size(w, 4f), androidx.compose.ui.geometry.CornerRadius(2.2f))
            drawRect(Color(0xFFE7B86B), Offset(x - w / 2f + 1f, y + 2.7f), Size(w - 2f, 1.4f))
            // little side bumps
            disc(Offset(x - w / 2f - 1f, y), 1.6f, Pal.Bone); disc(Offset(x + w / 2f + 1f, y), 1.6f, Pal.Bone)
        }
    }
    disc(head, 10.5f, Pal.Skin)
    face(head, 9.5f, t)
    oval(head + Offset(0f, -7f), 10.5f, 5f, Color(0xFF5A3825))
}

private fun DrawScope.pulseAlongSpine(pts: List<Offset>, u: Float, gate: Float) {
    if (gate <= 0f || gate >= 1f) return
    val p = pointOn(pts, u)
    glow(p, 4f, Color(0xFFFFA000), 1f)
    disc(p, 2f, Color(0xFFFFA000)); disc(p, 0.9f, Color.White)
}

// ------------------------------------------------------------------ limbs

internal fun DrawScope.armBonesScene(t: Float) = unit {
    val wave1 = smooth(seg(t, 0.58f, 0.72f))
    val bend = if (t < 0.58f) 15f + 95f * wave(t, 1.7f, 0.1f) else lerpF(15f, 70f, wave1) + 22f * wave1 * sin(t * tau() * 7f)
    val sh = Offset(34f, 22f)
    val th1 = 80f * wave1
    val el = sh + dirDown(th1) * 34f
    val wr = el + dirDown(th1 + bend) * 32f
    val joint = bump(t, 0.33f, 0.66f)

    // faint skin silhouette
    line(sh, el, 17f, Pal.Skin.copy(alpha = 0.35f)); line(el, wr, 14f, Pal.Skin.copy(alpha = 0.35f))
    disc(sh, 9.5f, Pal.Skin.copy(alpha = 0.35f))
    glow(el, 10f, Pal.Yellow, joint)
    // shoulder blade and collar bone
    bone(sh + Offset(-18f, -4f), sh, 5.5f)
    bone(sh, el, 8f)
    bone(el, wr, 5.5f)
    bone(el + Offset(2.4f, 0f), wr + dirDown(th1 + bend + 90f) * 2f, 4.4f)
    // hand
    val hd = dirDown(th1 + bend)
    val hc = wr + hd * 5f
    oval(hc, 5f, 6f, Pal.Bone, -(th1 + bend))
    for (i in -1..1) line(hc + hd * 3f + Offset(-hd.y, hd.x) * (i * 2.6f), hc + hd * 10f + Offset(-hd.y, hd.x) * (i * 3.4f), 2.2f, Pal.Bone)
    if (joint > 0.05f) {
        drawCircle(Pal.Yellow, 7f + 2f * joint, el, style = Stroke(2.2f))
        val arc = Path().apply { addArc(Rect(el.x - 14f, el.y - 14f, el.x + 14f, el.y + 14f), 90f - th1 - bend, bend) }
        drawPath(arc, Pal.Orange.copy(alpha = joint), style = Stroke(1.8f, cap = StrokeCap.Round))
    }
}

/** Shared walking pose for the legs scenes. */
internal class LegPose(val hip: Offset, val knee: Offset, val ankle: Offset, val thighDeg: Float, val shinDeg: Float, val bend: Float)

internal fun legPose(phase: Float, hip: Offset): LegPose {
    val thigh = 30f * sin(phase)
    val bend = 38f * (1f + sin(phase - 1.1f)) / 2f
    val knee = hip + dirDown(thigh) * 30f
    val ankle = knee + dirDown(thigh - bend) * 30f
    return LegPose(hip, knee, ankle, thigh, thigh - bend, bend)
}

internal fun DrawScope.legBonesScene(t: Float) = unit {
    val hip = Offset(44f, 28f)
    val phase = t * tau() * 3f
    val ground = 92f
    val femurGlow = bump(t, 0f, 0.34f)
    val kneeGlow = bump(t, 0.33f, 0.67f)

    // ground that scrolls by
    line(Offset(0f, ground + 2f), Offset(100f, ground + 2f), 2.5f, Color(0xFF8BC34A))
    for (i in 0 until 6) {
        val x = 100f - frac(i / 6f + t * 3f) * 110f + 5f
        line(Offset(x, ground + 7f), Offset(x + 6f, ground + 7f), 1.6f, Color(0xFF8BC34A).copy(alpha = 0.6f))
    }
    oval(Offset(hip.x, hip.y - 3f), 17f, 6f, Pal.BoneShade)
    oval(Offset(hip.x, hip.y - 3f), 15.6f, 4.8f, Pal.Bone)

    for (back in listOf(true, false)) {
        val p = legPose(phase + if (back) PI.toFloat() else 0f, hip)
        val tint = if (back) Pal.BoneShade else Pal.Bone
        val skinA = if (back) 0.2f else 0.35f
        line(p.hip, p.knee, 16f, Pal.Skin.copy(alpha = skinA)); line(p.knee, p.ankle, 13f, Pal.Skin.copy(alpha = skinA))
        if (!back) glow(p.hip.lerp(p.knee, 0.5f), 12f, Pal.Yellow, femurGlow)
        bone(p.hip, p.knee, 7f, tint)
        bone(p.knee, p.ankle, 5f, tint)
        disc(p.knee + Offset(3f, 0f), 3f, tint)
        bone(p.ankle, p.ankle + Offset(9f, 3f), 3.4f, tint)
        if (!back) {
            glow(p.knee, 8f, Pal.Yellow, kneeGlow)
            if (kneeGlow > 0.05f) drawCircle(Pal.Yellow, 7f + 2f * kneeGlow, p.knee, style = Stroke(2f))
        }
    }
}

private fun Offset.lerp(o: Offset, f: Float) = Offset(x + (o.x - x) * f, y + (o.y - y) * f)
