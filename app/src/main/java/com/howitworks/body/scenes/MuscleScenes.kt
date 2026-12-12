package com.howitworks.body.scenes

import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.rotate
import kotlin.math.PI
import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.max
import kotlin.math.sin

private fun muscleColor(c: Float) = colorMix(Color(0xFFF3A0A6), Color(0xFFD8333F), c)

private fun DrawScope.muscleBlob(a: Offset, b: Offset, halfWidth: Float, c: Float, sideShift: Offset = Offset.Zero) {
    val mid = Offset((a.x + b.x) / 2f, (a.y + b.y) / 2f) + sideShift
    val ang = atan2(b.y - a.y, b.x - a.x) * 180f / PI.toFloat()
    val len = (b - a).getDistance() / 2f
    if (c > 0.05f) glow(mid, len * 0.9f, Color(0xFFFF5252), c * 0.8f)
    rotate(ang, mid) {
        drawOval(Color(0xFFB02A38), Offset(mid.x - len - 0.8f, mid.y - halfWidth - 0.8f), Size(len * 2 + 1.6f, halfWidth * 2 + 1.6f))
        drawOval(muscleColor(c), Offset(mid.x - len, mid.y - halfWidth), Size(len * 2, halfWidth * 2))
        drawOval(Color(0x44FFFFFF), Offset(mid.x - len * 0.6f, mid.y - halfWidth * 0.7f), Size(len * 1.2f, halfWidth * 0.5f))
        // fibres
        for (i in -1..1) drawLine(Color(0x33B02A38), Offset(mid.x - len * 0.8f, mid.y + i * halfWidth * 0.4f), Offset(mid.x + len * 0.8f, mid.y + i * halfWidth * 0.4f), 0.7f)
    }
}

internal fun DrawScope.armMusclesScene(t: Float) = unit {
    val curl = smooth(seg(t, 0.25f, 0.5f)) * (1f - smooth(seg(t, 0.7f, 0.92f)))
    val bend = 8f + 125f * curl
    val sh = Offset(34f, 28f)
    val el = Offset(34f, 62f)
    val wr = el + dirDown(bend) * 28f
    val biceps = curl
    val triceps = bump(t, 0.68f, 0.96f)

    // head and body peeking in
    disc(Offset(24f, 9f), 9f, Pal.Skin)
    face(Offset(24f, 9f), 8.5f, t, surprised = curl * 0.8f)
    oval(Offset(24f, 40f), 14f, 22f, Color(0xFFFF7A3D))

    line(sh, el, 15f, Pal.Skin); line(el, wr, 12f, Pal.Skin)
    disc(sh, 8f, Pal.Skin)
    // dumbbell
    val hd = dirDown(bend)
    val hp = wr + hd * 3f
    val across = Offset(-hd.y, hd.x)
    line(hp - across * 9f, hp + across * 9f, 2.6f, Color(0xFF78909C))
    disc(hp - across * 9f, 4.4f, Color(0xFF455A64)); disc(hp + across * 9f, 4.4f, Color(0xFF455A64))
    disc(wr, 6f, Pal.Skin)

    // the two muscles that work as a pair
    val bTop = sh + Offset(8f, 7f)
    val bBot = el + Offset(6.5f, -5f - 2f * curl)
    muscleBlob(bTop.lerp(bBot, 0.06f + 0.1f * curl), bBot.lerp(bTop, 0.06f), 4.2f + 5.8f * biceps, biceps)
    val tTop = sh + Offset(-8f, 7f)
    val tBot = el + Offset(-6.5f, -5f)
    muscleBlob(tTop, tBot, 3.8f + 2.6f * triceps - 1.2f * curl, triceps)
    if (biceps > 0.5f) for (i in 0 until 3) sparkle(Offset(52f + i * 4f, 40f - i * 6f), 2.8f, Pal.Yellow)
    if (triceps > 0.5f) for (i in 0 until 3) sparkle(Offset(14f - i * 2f, 44f - i * 5f), 2.6f, Pal.Yellow)
}

private fun Offset.lerp(o: Offset, f: Float) = Offset(x + (o.x - x) * f, y + (o.y - y) * f)

internal fun DrawScope.legMusclesScene(t: Float) = unit {
    val hip = Offset(44f, 28f)
    val phase = t * tau() * 3f
    val ground = 92f
    line(Offset(0f, ground + 2f), Offset(100f, ground + 2f), 2.5f, Color(0xFF8BC34A))
    for (i in 0 until 6) {
        val x = 100f - frac(i / 6f + t * 3f) * 110f + 5f
        line(Offset(x, ground + 7f), Offset(x + 6f, ground + 7f), 1.6f, Color(0xFF8BC34A).copy(alpha = 0.6f))
    }
    // shorts
    oval(Offset(hip.x, hip.y - 3f), 16f, 9f, Color(0xFF3F7BFF))
    for (back in listOf(true, false)) {
        val ph = phase + if (back) PI.toFloat() else 0f
        val p = legPose(ph, hip)
        val skin = if (back) Pal.SkinDark else Pal.Skin
        line(p.hip, p.knee, 16f, skin); line(p.knee, p.ankle, 12.5f, skin)
        disc(p.knee, 6.2f, skin)
        val front = max(0f, cos(ph))
        val behind = max(0f, -cos(ph))
        val push = max(0f, -sin(ph))
        val dThigh = (p.knee - p.hip)
        val nThigh = Offset(-dThigh.y, dThigh.x) / dThigh.getDistance()
        val dShin = (p.ankle - p.knee)
        val nShin = Offset(-dShin.y, dShin.x) / dShin.getDistance()
        if (!back) {
            // quads on the front of the thigh, hamstring on the back, calf behind the shin
            muscleBlob(p.hip.lerp(p.knee, 0.12f), p.hip.lerp(p.knee, 0.88f), 3.6f + 3.2f * front, front, nThigh * -3.6f)
            muscleBlob(p.hip.lerp(p.knee, 0.15f), p.hip.lerp(p.knee, 0.85f), 3.2f + 2.6f * behind, behind, nThigh * 3.6f)
            muscleBlob(p.knee.lerp(p.ankle, 0.08f), p.knee.lerp(p.ankle, 0.6f), 3f + 3.6f * push, push, nShin * 3.4f)
        }
        val fd = Offset(9f, 3.5f)
        line(p.ankle, p.ankle + fd, 5f, Color(0xFFE5484D))
    }
    // head and shirt
    disc(Offset(46f, 7f), 8f, Pal.Skin); face(Offset(47f, 7f), 7.5f, t)
    oval(Offset(44f, 21f), 12f, 9f, Color(0xFFFF7A3D))
}

internal fun DrawScope.coreMusclesScene(t: Float) = unit {
    val sit = smooth(seg(t, 0.3f, 0.55f)) * (1f - smooth(seg(t, 0.72f, 0.95f)))
    val squeeze = sit
    val hip = Offset(60f, 74f)
    val a = 180f - 85f * sit
    val dir = Offset(cos(degToRad(a)), -sin(degToRad(a)))
    val front = Offset(sin(degToRad(a)), cos(degToRad(a)))
    val shoulder = hip + dir * 32f

    // mat
    drawRoundRect(Color(0xFF7E57C2), Offset(4f, 82f), Size(92f, 8f), androidx.compose.ui.geometry.CornerRadius(4f))
    // legs with bent knees
    val knee = Offset(78f, 60f)
    val foot = Offset(90f, 80f)
    line(hip, knee, 13f, Color(0xFF3F7BFF)); line(knee, foot, 10f, Pal.Skin)
    line(foot, foot + Offset(6f, 0f), 5f, Color(0xFFE5484D))
    // torso
    line(hip, shoulder, 22f, Color(0xFFFF7A3D))
    disc(hip, 11f, Color(0xFF3F7BFF))
    // tummy muscles on the front, chest on top
    for (i in 0 until 3) {
        val p = hip + dir * (10f + i * 7.5f) + front * 9.5f
        val sx = 3.4f + 1.4f * squeeze
        rotate(-a + 90f, p) {
            drawOval(Color(0xFFB02A38), Offset(p.x - sx - 0.6f, p.y - 3.4f - 0.6f), Size(sx * 2 + 1.2f, 6.8f + 1.2f))
            drawOval(muscleColor(squeeze), Offset(p.x - sx, p.y - 3.4f), Size(sx * 2, 6.8f))
        }
    }
    // head
    val head = shoulder + dir * 10f
    disc(head - front * 2.2f, 9.4f, Color(0xFF5A3825))
    disc(head + front * 0.6f, 8.8f, Pal.Skin)
    face(head + front * 1.6f, 8.2f, t, surprised = squeeze)
    if (squeeze > 0.5f) for (i in 0 until 3) sparkle(hip + dir * (14f + i * 7f) + front * 20f, 2.6f, Pal.Yellow)
    // arms crossed? simple fists on chest
    disc(shoulder - dir * 4f + front * 11f, 3.6f, Pal.Skin)
}
