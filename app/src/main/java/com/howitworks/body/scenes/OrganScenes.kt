package com.howitworks.body.scenes

import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.StrokeCap
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.max
import kotlin.math.sin

// ------------------------------------------------------------------ heart

private class Loop(val c: Offset, val rx: Float, val ry: Float, val dir: Float, val yDir: Float, val startBlue: Boolean) {
    fun at(phi: Float) = Offset(c.x + dir * rx * sin(phi), c.y + yDir * ry * cos(phi))
    fun color(phi: Float): Color {
        val m = smooth(seg(phi, 0.8f * PI.toFloat(), 1.2f * PI.toFloat()))
        return if (startBlue) colorMix(Pal.Blue, Pal.Red, m) else colorMix(Pal.Red, Pal.Blue, m)
    }
}

internal fun DrawScope.heartScene(t: Float) = unit {
    val beatPhase = frac(t * 7f)
    val beat = max(bump(beatPhase, 0f, 0.22f), 0.55f * bump(beatPhase, 0.28f, 0.45f))
    val loops = listOf(
        Loop(Offset(50f, 22f), 37f, 14f, -1f, 1f, true),
        Loop(Offset(50f, 79f), 37f, 13f, 1f, -1f, false),
    )
    for (lp in loops) {
        val n = 48
        for (i in 0 until n) {
            val a = lp.at(tau() * i / n)
            val b = lp.at(tau() * (i + 1.2f) / n)
            line(a, b, 6f, lp.color(tau() * (i + 0.5f) / n).copy(alpha = 0.35f))
        }
    }
    // lungs icon inside the top loop
    val pop = 1f + 0.08f * sin(t * tau() * 2f)
    scale(pop, pop, Offset(50f, 22f)) {
        oval(Offset(43.5f, 22f), 7f, 9.5f, Pal.Pink, 8f)
        oval(Offset(56.5f, 22f), 7f, 9.5f, Pal.Pink, -8f)
        line(Offset(50f, 11f), Offset(50f, 19f), 2.2f, Pal.PinkLight)
        oval(Offset(41f, 19f), 1.6f, 3f, Color(0x66FFFFFF), 8f)
        oval(Offset(53.5f, 19f), 1.6f, 3f, Color(0x66FFFFFF), -8f)
    }
    // little body inside the bottom loop
    disc(Offset(50f, 71.5f), 4.2f, Pal.Skin)
    line(Offset(50f, 76f), Offset(50f, 85f), 7f, Color(0xFFFF7A3D))
    line(Offset(46f, 78f), Offset(42f, 84f), 2.6f, Pal.Skin)
    line(Offset(54f, 78f), Offset(58f, 84f), 2.6f, Pal.Skin)
    line(Offset(48f, 85f), Offset(47f, 91f), 3f, Color(0xFF3F7BFF))
    line(Offset(52f, 85f), Offset(53f, 91f), 3f, Color(0xFF3F7BFF))
    disc(Offset(48.6f, 71f), 0.8f, Pal.Ink); disc(Offset(51.4f, 71f), 0.8f, Pal.Ink)

    for (lp in loops) {
        for (i in 0 until 12) {
            val phi = tau() * frac(i / 12f + t * 2f)
            val p = lp.at(phi)
            val col = lp.color(phi)
            disc(p, 3.1f, col)
            disc(p + Offset(-0.9f, -0.9f), 0.9f, Color(0x99FFFFFF))
        }
    }
    val hc = Offset(50f, 52f)
    val s = 14.5f * (1f + 0.17f * beat)
    if (beatPhase < 0.7f) {
        val ph = beatPhase / 0.7f
        drawCircle(Pal.Red.copy(alpha = 0.35f * (1f - ph)), s * (1.1f + 0.9f * ph), hc, style = Stroke(3f))
    }
    heart(hc + Offset(0f, 1.2f), s, Color(0x33000000))
    heart(hc, s, colorMix(Pal.Red, Color(0xFFFF6A7C), beat))
    oval(hc + Offset(-s * 0.55f, -s * 0.45f), s * 0.22f, s * 0.13f, Color(0x66FFFFFF), -30f)
    face(hc + Offset(0f, -s * 0.05f), s * 0.8f, t, surprised = beat * 0.7f)
}

// ------------------------------------------------------------------ lungs

internal fun DrawScope.lungsScene(t: Float) = unit {
    val b = when {
        t < 0.333f -> smooth(seg(t, 0f, 0.333f))
        t < 0.666f -> 1f - smooth(seg(t, 0.333f, 0.666f))
        t < 0.833f -> smooth(seg(t, 0.666f, 0.833f))
        else -> 1f - smooth(seg(t, 0.833f, 1f))
    }
    val inhale = t < 0.333f || (t in 0.666f..0.833f)
    val flow = when {
        t < 0.333f -> seg(t, 0f, 0.333f)
        t < 0.666f -> seg(t, 0.333f, 0.666f)
        t < 0.833f -> seg(t, 0.666f, 0.833f)
        else -> seg(t, 0.833f, 1f)
    }

    // blood vessels around the lungs (step 3)
    val vesselAlpha = smooth(seg(t, 0.6f, 0.68f))
    if (vesselAlpha > 0f) {
        for (s in listOf(-1f, 1f)) {
            val pts = listOf(Offset(50f + s * 44f, 30f), Offset(50f + s * 46f, 52f), Offset(50f + s * 44f, 76f))
            polyline(pts, 3.2f, Pal.Red.copy(alpha = 0.55f * vesselAlpha))
        }
    }

    // diaphragm
    val dy = 4f * b
    val dome = Path().apply {
        moveTo(4f, 86f + dy); quadraticTo(50f, 72f + 10f * b, 96f, 86f + dy)
        lineTo(96f, 100f); lineTo(4f, 100f); close()
    }
    drawPath(dome, Color(0x33B07CC6))
    drawPath(Path().apply { moveTo(4f, 86f + dy); quadraticTo(50f, 72f + 10f * b, 96f, 86f + dy) }, Color(0xFFB07CC6), style = Stroke(3.5f, cap = StrokeCap.Round))

    // windpipe + branches
    line(Offset(50f, 0f), Offset(50f, 34f), 7f, Pal.PinkLight)
    for (s in listOf(-1f, 1f)) line(Offset(50f, 34f), Offset(50f + s * 17f, 46f), 5f, Pal.PinkLight)

    for (s in listOf(-1f, 1f)) {
        val c = Offset(50f + s * 19f, 56f)
        val sx = 1f + 0.15f * b
        val sy = 1f + 0.1f * b
        scale(sx, sy, Offset(c.x, 40f)) {
            oval(c, 18.5f, 23f, Pal.Pink, s * 7f)
            oval(c + Offset(-s * 7f, -8f), 4f, 7f, Color(0x55FFFFFF), s * 7f)
            // inner airways and tiny air sacs
            val tips = listOf(Offset(c.x + s * 4f, c.y + 12f), Offset(c.x - s * 9f, c.y + 6f), Offset(c.x + s * 7f, c.y - 2f), Offset(c.x - s * 4f, c.y + 17f))
            val root = Offset(50f + s * 17f, 46f)
            for (tip in tips) {
                line(root + Offset(s * -1f, 2f), tip, 1.4f, Color(0xFFFFD9E2))
                disc(tip, 2.3f + 1.7f * b, Color(0xFFFFB3C6))
            }
        }
        face(Offset(c.x - s * 1f, c.y + 6f), 8.5f, t + s * 0.1f, open = if (inhale) 0.1f else b * 0.6f)
    }

    // air bubbles flowing in or out
    for (i in 0 until 6) {
        val side = if (i % 2 == 0) -1f else 1f
        val u = (if (inhale) flow else 1f - flow) * 1.6f - i * 0.12f
        if (u <= 0f || u >= 1f) continue
        val p = if (u < 0.5f) Offset(50f, lerpF(-2f, 34f, u / 0.5f))
        else {
            val f = (u - 0.5f) / 0.5f
            Offset(lerpF(50f, 50f + side * 19f, f), lerpF(34f, 58f, f))
        }
        disc(p, 2.6f, Color(0xFFBFE9FF))
        drawCircle(Color.White, 2.6f, p, style = Stroke(0.8f))
    }

    // fresh air hops into the blood (step 3)
    if (t >= 0.62f) {
        for (s in listOf(-1f, 1f)) for (i in 0 until 3) {
            val k = frac(i / 3f + t * 2.5f)
            val from = Offset(50f + s * 26f, 50f + i * 7f)
            val to = Offset(50f + s * 45f, 52f)
            val p = Offset(lerpF(from.x, to.x, seg(k, 0f, 0.5f)), lerpF(from.y, to.y, seg(k, 0f, 0.5f)))
            if (k < 0.5f) {
                disc(p, 2f, Color(0xFFBFE9FF))
            } else {
                val down = seg(k, 0.5f, 1f)
                disc(Offset(to.x, lerpF(34f, 74f, down)), 2.4f, Pal.Red)
            }
        }
    }
}

// ------------------------------------------------------------------ stomach

internal fun DrawScope.stomachScene(t: Float) = unit {
    val sc = Offset(52f, 50f)
    val churn = smooth(seg(t, 0.3f, 0.4f)) * (1f - smooth(seg(t, 0.64f, 0.7f)))
    val esoph = listOf(Offset(22f, -4f), Offset(24f, 14f), Offset(33f, 30f), Offset(44f, 40f))
    val exitPath = listOf(Offset(68f, 60f), Offset(78f, 66f), Offset(82f, 78f), Offset(72f, 90f), Offset(60f, 87f), Offset(50f, 92f), Offset(40f, 86f), Offset(30f, 92f), Offset(18f, 87f))

    polyline(esoph, 9f, Color(0xFFE8788F))
    polyline(esoph, 6.5f, Pal.PinkLight)
    polyline(exitPath, 9f, Color(0xFFE59A85))
    polyline(exitPath, 6.5f, Color(0xFFFFB6A3))

    val sq = churn * sin(t * tau() * 9f)
    scale(1f + 0.07f * sq, 1f - 0.07f * sq, sc) {
        rotate(28f, sc) {
            drawOval(Color(0xFFE8803F), Offset(sc.x - 26f, sc.y - 19f), androidx.compose.ui.geometry.Size(52f, 38f))
            drawOval(Pal.Orange, Offset(sc.x - 24f, sc.y - 17f), androidx.compose.ui.geometry.Size(48f, 34f))
            drawOval(Color(0xFFFFC699), Offset(sc.x - 20f, sc.y - 12f), androidx.compose.ui.geometry.Size(40f, 24f))
        }
    }

    // acid bubbles and mush
    val mush = smooth(seg(t, 0.38f, 0.62f))
    if (t in 0.3f..0.66f) {
        for (i in 0 until 7) {
            val k = frac(i / 7f + t * 3f)
            disc(Offset(sc.x - 14f + (i * 5f) % 28f, sc.y + 12f - 22f * k), 1.5f + (i % 3) * 0.4f, Color(0xAA9BE86B))
        }
        for (i in 0 until 12) {
            val a = t * tau() * 2.5f + i * 0.9f
            val r = 4f + (i % 4) * 3f
            disc(sc + Offset(cos(a) * r * 1.5f, sin(a) * r * 0.9f), 1.8f, Color(0xFFC9A15A).copy(alpha = mush))
        }
    }

    // food chunks
    val kinds = listOf(Color(0xFFE53935), Color(0xFFE0B66B), Color(0xFFFF8F1F))
    for (k in 0 until 3) {
        val enter = seg(t, 0.02f + 0.07f * k, 0.3f + 0.04f * k)
        if (enter <= 0f) continue
        val shrink = 1f - 0.85f * seg(t, 0.38f, 0.62f)
        if (shrink <= 0.05f || t > 0.66f) continue
        val pos = if (t < 0.34f) {
            pointOn(esoph, enter)
        } else {
            val a = t * tau() * 2f + k * 2.1f
            sc + Offset(cos(a) * 9f, sin(a) * 6f)
        }
        val r = 4.6f * shrink
        when (k) {
            0 -> { disc(pos, r, kinds[0]); line(pos + Offset(0f, -r), pos + Offset(1.5f, -r - 2f), 1f, Pal.Green) }
            1 -> oval(pos, r * 1.1f, r * 0.9f, kinds[1], t * 90f)
            else -> oval(pos, r * 1.25f, r * 0.65f, kinds[2], 35f + t * 60f)
        }
    }

    // mush heads down the exit tube
    val head = seg(t, 0.68f, 1f)
    if (head > 0f) {
        for (i in 0 until 5) {
            val u = (head - i * 0.035f).coerceIn(0f, 1f)
            if (head - i * 0.035f < 0f) continue
            disc(pointOn(exitPath, u), 3.4f, Color(0xFFC9A15A))
        }
    }

    face(sc + Offset(-1f, 0f), 10f, t, open = if (t < 0.3f) 0.8f else 0.2f + 0.4f * churn, look = Offset(-0.5f, -0.6f), surprised = if (t < 0.3f) 0.6f else 0f)
}

// ------------------------------------------------------------------ intestines

internal fun DrawScope.intestinesScene(t: Float) = unit {
    val pts = ArrayList<Offset>()
    val rows = listOf(16f, 30f, 44f, 58f, 72f)
    rows.forEachIndexed { r, y ->
        val xs = (0..8).map { 12f + 8f * it }
        val ordered = if (r % 2 == 0) xs else xs.reversed()
        ordered.forEach { x -> pts += Offset(x, y + 2.2f * sin(x * 0.28f + r)) }
        if (r < rows.lastIndex) {
            val tx = if (r % 2 == 0) 84f else 4f
            pts += Offset(tx, y + 7f)
        }
    }
    val vesselX = 94f
    polyline(listOf(Offset(vesselX, 86f), Offset(vesselX, 12f)), 4.5f, Pal.Red.copy(alpha = 0.5f))
    polyline(pts, 10f, Color(0xFFE59A85))
    polyline(pts, 7.6f, Color(0xFFFFB6A3))

    val head = seg(t, 0f, 0.72f)
    if (head > 0f && head < 1f) {
        for (i in 0 until 7) {
            val u = head - i * 0.012f
            if (u < 0f) continue
            disc(pointOn(pts, u), 3.6f - i * 0.18f, Color(0xFFC9A15A))
        }
    }
    var arrived = 0
    for (k in 0 until 10) {
        val uk = 0.06f + 0.085f * k
        val start = uk * 0.72f
        val src = pointOn(pts, uk)
        val hop = seg(t, start, start + 0.1f)
        val climb = seg(t, start + 0.1f, start + 0.32f)
        if (hop <= 0f) continue
        if (climb >= 1f) { arrived++; continue }
        if (climb <= 0f) {
            val p = Offset(lerpF(src.x, vesselX, smooth(hop)), src.y - 7f * sin(hop * PI.toFloat()))
            sparkle(p, 3.4f, Pal.Yellow)
        } else {
            val p = Offset(vesselX, lerpF(src.y, 10f, smooth(climb)))
            disc(p, 2.6f, Pal.Red); disc(p, 1.2f, Pal.Yellow)
        }
    }
    val energy = (arrived / 10f)
    val bolt = Offset(88f, 6f)
    glow(bolt, 9f, Pal.Yellow, 0.4f + energy * 0.6f + 0.3f * wave(t, 6f))
    val boltPath = Path().apply {
        moveTo(bolt.x + 1f, bolt.y - 7f); lineTo(bolt.x - 4f, bolt.y + 1f); lineTo(bolt.x, bolt.y + 1f)
        lineTo(bolt.x - 1f, bolt.y + 8f); lineTo(bolt.x + 5f, bolt.y - 1.5f); lineTo(bolt.x + 1f, bolt.y - 1.5f); close()
    }
    drawPath(boltPath, Color(0xFFFFB300))
}

// ------------------------------------------------------------------ brain

internal fun DrawScope.brainScene(t: Float) = unit {
    val reach = smooth(seg(t, 0.04f, 0.2f))
    val up = seg(t, 0.22f, 0.5f)
    val flash = bump(t, 0.5f, 0.64f)
    val down = seg(t, 0.62f, 0.86f)
    val away = smooth(seg(t, 0.84f, 0.96f))

    val nerve = listOf(Offset(50f, 36f), Offset(50f, 52f), Offset(58f, 60f), Offset(68f, 62f), Offset(76f, 68f), Offset(80f, 76f))

    // flame
    val flick = 1f + 0.12f * sin(t * tau() * 12f)
    val fc = Offset(93f, 82f)
    scale(1f, flick, Offset(fc.x, fc.y + 8f)) {
        oval(fc, 7f, 11f, Color(0xFFFF7043))
        oval(fc + Offset(0f, 2f), 4.6f, 7.5f, Color(0xFFFFB300))
        oval(fc + Offset(0f, 4f), 2.3f, 4.2f, Color(0xFFFFF59D))
    }

    // body: shirt, neck, arm (with the nerve inside it)
    drawRoundRect(Color(0xFFFF7A3D), Offset(32f, 54f), androidx.compose.ui.geometry.Size(38f, 44f), androidx.compose.ui.geometry.CornerRadius(16f))
    line(Offset(50f, 44f), Offset(50f, 56f), 9f, Pal.Skin)
    val hand = Offset(lerpF(79f, 86f, reach) - 12f * away, lerpF(75f, 81f, reach) - 8f * away)
    polyline(listOf(Offset(64f, 62f), Offset(75f, 68f), hand), 9f, Pal.Skin)
    polyline(nerve, 2.2f, Pal.Yellow.copy(alpha = 0.6f))
    disc(hand + Offset(1f, 1f), 6.4f, Pal.Skin)
    for (i in -1..1) disc(hand + Offset(6f, 2f + i * 3.6f), 2.2f, Pal.Skin)
    if (reach > 0.8f && away < 0.2f) {
        sparkle(hand + Offset(4f, -9f), 4f, Pal.Yellow)
        sparkle(hand + Offset(10f, 6f), 3f, Color(0xFFFF7043))
    }

    // head (see-through) with the brain inside
    val bc = Offset(50f, 24f)
    disc(bc, 26f, Color(0xFF5A3825))
    disc(bc + Offset(0f, 2.5f), 25.5f, Pal.Skin)
    disc(Offset(24f, 26f), 4f, Pal.SkinDark); disc(Offset(76f, 26f), 4f, Pal.SkinDark)
    glow(bc, 26f, Color(0xFFFFEB3B), flash)
    val bs = 1f + 0.08f * flash
    scale(bs, bs, bc) {
        disc(bc, 18.5f, Color(0xFFE56B9B))
        disc(bc, 17.2f, Pal.Pink)
        for (i in 0 until 8) {
            val a = i * tau() / 8f + 0.3f
            disc(bc + Offset(cos(a) * 14f, sin(a) * 12.5f), 5.4f, Pal.Pink)
        }
        val squig = Path().apply {
            moveTo(bc.x - 12f, bc.y - 5f); quadraticTo(bc.x - 7f, bc.y - 12f, bc.x - 2f, bc.y - 7f)
            moveTo(bc.x + 12f, bc.y - 4f); quadraticTo(bc.x + 7f, bc.y - 11f, bc.x + 2f, bc.y - 6f)
            moveTo(bc.x - 10f, bc.y + 11f); quadraticTo(bc.x - 5f, bc.y + 4f, bc.x, bc.y + 11f)
            moveTo(bc.x + 10f, bc.y + 11f); quadraticTo(bc.x + 5f, bc.y + 4f, bc.x, bc.y + 11f)
        }
        drawPath(squig, Color(0xFFE56B9B), style = Stroke(1.5f, cap = StrokeCap.Round))
        face(bc + Offset(0f, 1.5f), 11.5f, t, open = flash * 0.6f, surprised = flash)
    }

    // signals travelling along the nerve
    fun signal(u: Float, color: Color, fromHand: Boolean) {
        if (u <= 0f || u >= 1f) return
        val pts = if (fromHand) nerve.reversed() else nerve
        val p = pointOn(pts, u)
        glow(p, 5f, color, 1f)
        disc(p, 2.6f, color)
        disc(p, 1.2f, Color.White)
    }
    signal(up, Pal.Yellow, true)
    signal(down, Color(0xFFFF9F1C), false)

    if (flash > 0.2f) {
        for (i in 0 until 6) {
            val a = i * tau() / 6f + t * 4f
            sparkle(bc + Offset(cos(a) * 33f, sin(a) * 30f), 3.2f * flash + 1f, Pal.Yellow)
        }
    }
}
