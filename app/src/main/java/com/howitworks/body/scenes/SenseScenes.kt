package com.howitworks.body.scenes

import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.drawscope.scale
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.sin

private fun DrawScope.miniBrain(c: Offset, r: Float, glowAmount: Float, t: Float, mood: Float = 0f) {
    glow(c, r * 1.8f, Color(0xFFFFEB3B), glowAmount)
    disc(c, r, Pal.Pink)
    for (i in 0 until 7) {
        val a = i * tau() / 7f + 0.4f
        disc(c + Offset(cos(a) * r * 0.78f, sin(a) * r * 0.7f), r * 0.32f, Pal.Pink)
    }
    face(c + Offset(0f, r * 0.1f), r * 0.75f, t, surprised = mood)
}

private fun DrawScope.pulseAlong(pts: List<Offset>, u: Float, color: Color = Pal.Yellow) {
    if (u <= 0f || u >= 1f) return
    val p = pointOn(pts, u)
    glow(p, 4f, color, 1f)
    disc(p, 2.1f, color)
    disc(p, 0.9f, Color.White)
}

// ------------------------------------------------------------------ eyes

private fun DrawScope.tree(base: Offset, h: Float, flip: Boolean = false, alpha: Float = 1f) {
    val s = if (flip) -1f else 1f
    line(base, base + Offset(0f, -h * 0.45f * s), h * 0.14f, Color(0xFF8D5A2B).copy(alpha = alpha))
    disc(base + Offset(0f, -h * 0.72f * s), h * 0.3f, Color(0xFF4CAF50).copy(alpha = alpha))
    disc(base + Offset(-h * 0.14f, -h * 0.62f * s), h * 0.2f, Color(0xFF66BB6A).copy(alpha = alpha))
    disc(base + Offset(h * 0.16f, -h * 0.6f * s), h * 0.18f, Color(0xFF66BB6A).copy(alpha = alpha))
}

internal fun DrawScope.eyesScene(t: Float) = unit {
    val bright = 0.5f + 0.5f * sin(t * tau() * 1.5f - 0.6f)
    val ec = Offset(60f, 52f)
    val er = 23f

    // sun, brighter and dimmer
    glow(Offset(10f, 12f), 12f, Color(0xFFFFD54F), 0.3f + 0.7f * bright)
    disc(Offset(10f, 12f), 5f + 1.5f * bright, Color(0xFFFFC107))

    tree(Offset(13f, 72f), 36f)

    // the eyeball
    disc(ec, er + 1.5f, Color(0xFFE0E0E0))
    disc(ec, er, Color.White)
    // retina at the back
    drawArc(
        Color(0xFFFF8A65), -55f, 110f, false,
        Offset(ec.x - er + 3f, ec.y - er + 3f), Size((er - 3f) * 2, (er - 3f) * 2), style = Stroke(3.6f, cap = StrokeCap.Round),
    )
    // light rays from the top and bottom of the tree to the eye
    val lensX = ec.x - 15f
    val showRays = seg(t, 0f, 0.1f)
    val dash = frac(t * 4f)
    val retina = Offset(ec.x + er - 2f, ec.y)
    for (k in 0 until 2) {
        val src = if (k == 0) Offset(15f, 40f) else Offset(13f, 72f)
        val lensPt = Offset(lensX, ec.y + (if (k == 0) -8f else 8f))
        val end = Offset(retina.x, ec.y + (if (k == 0) 13f else -13f))
        val col = if (k == 0) Color(0xFFFFB300) else Color(0xFFFF7043)
        val path = listOf(src, lensPt, end)
        polyline(path, 1.2f, col.copy(alpha = 0.55f * showRays))
        for (i in 0 until 4) {
            val p = pointOn(path, frac(dash + i * 0.25f))
            disc(p, 1.6f, col.copy(alpha = showRays))
        }
    }

    // cornea bump, iris and pupil
    drawArc(Color(0x88A5E1FF), 125f, 110f, true, Offset(ec.x - er - 3f, ec.y - 11f), Size(15f, 22f))
    val pupil = lerpF(8f, 3.2f, bright)
    val ix = ec.x - er + 6f
    drawRect(Color(0xFF2FA4D9), Offset(ix - 1.8f, ec.y - 11.5f), Size(3.6f, 11.5f - pupil))
    drawRect(Color(0xFF2FA4D9), Offset(ix - 1.8f, ec.y + pupil), Size(3.6f, 11.5f - pupil))
    // lens
    oval(Offset(lensX, ec.y), 3.6f, 9.5f, Color(0xAA9AD7FF))
    ovalStroke(Offset(lensX, ec.y), 3.6f, 9.5f, Color(0xFF5BB2E8), 0.9f)

    // upside-down picture on the retina
    val pic = smooth(seg(t, 0.25f, 0.4f))
    tree(Offset(retina.x - 3f, ec.y - 9f), 18f * pic, flip = true, alpha = pic)

    // nerve to the brain
    val nerve = listOf(Offset(ec.x + er - 1f, ec.y + 6f), Offset(ec.x + er + 5f, ec.y - 8f), Offset(86f, 30f), Offset(86f, 22f))
    polyline(nerve, 2.6f, Pal.Yellow.copy(alpha = 0.7f))
    pulseAlong(nerve, seg(t, 0.4f, 0.7f))
    val seen = smooth(seg(t, 0.68f, 0.78f))
    miniBrain(Offset(86f, 12f), 8.5f, bump(t, 0.68f, 0.9f), t, mood = seen)
    if (seen > 0f) {
        // thought bubble: the right-way-up tree
        disc(Offset(76f, 18f), 1.3f * seen, Color.White)
        disc(Offset(72f, 22f), 1.8f * seen, Color.White)
        disc(Offset(63f, 11f), 10f * seen, Color.White)
        tree(Offset(63f, 17f), 15f * seen)
    }
}

// ------------------------------------------------------------------ ears

internal fun DrawScope.earsScene(t: Float) = unit {
    // speaker with a bell
    val src = Offset(8f, 50f)
    val ring = wave(t, 12f)
    disc(src, 6f + ring, Color(0xFFFFC107))
    disc(src, 3.2f, Color(0xFFFFE082))
    for (k in 0 until 3) {
        val p = frac(t * 2f + k / 3f)
        val x = 14f + p * 30f
        val a = (1f - p) * 0.9f
        val arc = Path().apply { moveTo(x, 50f - 9f - 6f * p); quadraticTo(x + 4f, 50f, x, 50f + 9f + 6f * p) }
        drawPath(arc, Color(0xFF8E6BFF).copy(alpha = a), style = Stroke(2.2f, cap = StrokeCap.Round))
    }

    // outer ear + canal
    val canalY = 50f
    val earShape = Path().apply {
        moveTo(34f, 28f); cubicTo(18f, 26f, 18f, 74f, 34f, 72f); cubicTo(26f, 62f, 26f, 38f, 34f, 28f); close()
    }
    drawPath(earShape, Pal.Skin)
    drawPath(earShape, Pal.SkinDark, style = Stroke(1.2f))
    polyline(listOf(Offset(30f, canalY), Offset(53f, canalY)), 10f, Color(0xFFE8A08A))
    polyline(listOf(Offset(30f, canalY), Offset(53f, canalY)), 7f, Color(0xFFF9C9B8))

    // eardrum
    val heard = seg(t, 0.12f, 0.2f)
    val vib = heard * 1.8f * sin(t * tau() * 14f)
    val drum = Path().apply { moveTo(53f, canalY - 9f); quadraticTo(53f + vib * 2f, canalY, 53f, canalY + 9f) }
    drawPath(drum, Color(0xFFFFF3E0), style = Stroke(2.4f, cap = StrokeCap.Round))

    // three tiny bones
    val j = heard * sin(t * tau() * 14f + 0.6f)
    val hammer = listOf(Offset(53f + vib * 2f, canalY), Offset(60f, canalY - 6f))
    val anvil = listOf(Offset(60f, canalY - 6f), Offset(66f, canalY - 2f + j))
    val stirrup = listOf(Offset(66f, canalY - 2f + j), Offset(70f, canalY + 5f + j * 1.3f))
    for (b in listOf(hammer, anvil, stirrup)) {
        polyline(b, 3.4f, Pal.BoneShade)
        polyline(b, 2.4f, Pal.Bone)
    }
    disc(hammer[1], 2.4f, Pal.Bone)
    disc(anvil[1], 2f, Pal.Bone)

    // snail-shaped cochlea
    val cc = Offset(78f, 64f)
    val spiral = (0..40).map { i ->
        val f = i / 40f
        val a = f * 2.2f * tau() + 0.8f
        val r = 14f * (1f - f * 0.82f)
        cc + Offset(cos(a) * r, sin(a) * r)
    }
    polyline(spiral, 4.6f, Color(0xFFE5B24A))
    polyline(spiral, 2.8f, Color(0xFFFFE08A))
    pulseAlong(spiral, seg(t, 0.38f, 0.62f))

    // nerve to the brain
    val nerve = listOf(Offset(86f, 52f), Offset(92f, 40f), Offset(88f, 26f))
    polyline(nerve, 2.6f, Pal.Yellow.copy(alpha = 0.7f))
    pulseAlong(nerve, seg(t, 0.62f, 0.8f))
    miniBrain(Offset(82f, 16f), 9.5f, bump(t, 0.78f, 0.98f), t, mood = bump(t, 0.78f, 0.98f))
    if (bump(t, 0.78f, 0.98f) > 0.3f) {
        for (i in 0 until 3) sparkle(Offset(70f + i * 6f, 8f - i * 2f), 2.6f, Pal.Yellow)
    }
}

// ------------------------------------------------------------------ nose

internal fun DrawScope.noseScene(t: Float) = unit {
    val hc = Offset(60f, 54f)
    // cookie
    val cookie = Offset(9f, 62f)
    disc(cookie, 8.5f, Color(0xFFD9A25B)); disc(cookie, 7f, Color(0xFFE8B873))
    for (p in listOf(Offset(-3f, -3f), Offset(3f, -2f), Offset(-1f, 3f), Offset(4f, 4f), Offset(-4f, 2f))) disc(cookie + p, 1.4f, Color(0xFF6D4C41))

    // head in profile with a big nose pointing at the cookie
    disc(hc, 33.5f, Color(0xFF5A3825))
    disc(hc + Offset(0f, 5f), 33f, Pal.Skin)
    disc(Offset(26f, 60f), 9f, Pal.Skin)
    ovalStroke(Offset(26f, 60f), 9f, 9f, Pal.SkinDark, 1f)
    disc(Offset(52f, 44f), 3f, Color.White); disc(Offset(51f, 44f), 1.6f, Pal.Ink)
    val smile = Path().apply { moveTo(34f, 76f); quadraticTo(44f, 84f, 56f, 76f) }
    drawPath(smile, Pal.Ink, style = Stroke(1.6f, cap = StrokeCap.Round))
    disc(Offset(44f, 66f), 3.5f, Color(0x55FF5C7A))

    // smell squiggles
    for (k in 0 until 3) {
        val p = frac(t * 1.5f + k / 3f)
        val start = Offset(14f, 52f + k * 9f - 6f)
        val end = Offset(24f, 60f)
        val a = lerpF(start.x, end.x, p)
        val y = lerpF(start.y, end.y, p)
        val wob = Path().apply {
            moveTo(a - 5f, y)
            for (i in 1..4) quadraticTo(a - 5f + i * 2.5f - 1.2f, y + (if (i % 2 == 0) -2.5f else 2.5f), a - 5f + i * 2.5f, y)
        }
        drawPath(wob, Color(0xFFFFB74D).copy(alpha = 1f - p * 0.6f), style = Stroke(1.6f, cap = StrokeCap.Round))
    }

    // inside the nose: tunnel and smell sensors
    val tunnel = listOf(Offset(24f, 60f), Offset(38f, 58f), Offset(48f, 52f))
    polyline(tunnel, 6f, Color(0xFFE8788F))
    polyline(tunnel, 3.6f, Color(0xFFFFC2D1))
    for (i in 0 until 4) disc(Offset(46f + (i % 2) * 3f, 49f + i * 2f), 1.4f, Pal.Yellow)
    val air = pointOn(tunnel, frac(t * 2f))
    if (t < 0.6f) disc(air, 1.8f, Color(0xFFFFE0B2))

    // nerve and brain
    val nerve = listOf(Offset(48f, 50f), Offset(56f, 44f), Offset(64f, 38f))
    polyline(nerve, 2f, Pal.Yellow.copy(alpha = 0.8f))
    pulseAlong(nerve, seg(t, 0.45f, 0.7f))
    val yum = bump(t, 0.68f, 1f)
    miniBrain(Offset(68f, 36f), 11f, yum, t, mood = yum)
    if (yum > 0.2f) {
        heart(Offset(86f, 16f - 4f * yum), 4f, Pal.Red)
        heart(Offset(78f, 10f - 2f * yum), 2.6f, Pal.Pink)
    }
}

// ------------------------------------------------------------------ mouth

internal fun DrawScope.mouthScene(t: Float) = unit {
    val open = if (t < 0.66f) 0.5f + 0.5f * cos(t * tau() * 5f) else 1f
    val top = 26f
    val bottom = 38f + 26f * open

    // throat (behind the mouth)
    polyline(listOf(Offset(50f, 56f), Offset(50f, 102f)), 14f, Color(0xFFE8788F))
    polyline(listOf(Offset(50f, 56f), Offset(50f, 102f)), 10f, Color(0xFFFFC2D1))

    // lips and cavity
    drawOval(Color(0xFFE5484D), Offset(6f, top - 6f), Size(88f, bottom - top + 14f))
    drawOval(Color(0xFF8E1F36), Offset(12f, top - 1f), Size(76f, bottom - top + 4f))
    // tongue
    val lift = smooth(seg(t, 0.7f, 0.85f))
    oval(Offset(50f, bottom - 5f - 3f * lift), 22f, 7f + 2.5f * lift, Color(0xFFFF7E92))
    // teeth
    for (i in 0 until 7) {
        val x = 24f + i * 8.7f
        val edge = 1f - 0.35f * kotlin.math.abs(i - 3) / 3f
        drawRoundRect(Color.White, Offset(x - 3.8f, top + 1f), Size(7.6f, 8f * edge + 3f), androidx.compose.ui.geometry.CornerRadius(2.6f))
        drawRoundRect(Color.White, Offset(x - 3.8f, bottom - 9f * edge - 3f), Size(7.6f, 8f * edge + 3f), androidx.compose.ui.geometry.CornerRadius(2.6f))
    }

    // the snack falls in and gets chomped into crumbs
    val fall = smooth(seg(t, 0f, 0.1f))
    if (t < 0.7f) {
        val crumbs = seg(t, 0.12f, 0.5f)
        val cy = lerpF(-4f, (top + bottom) / 2f, fall)
        if (crumbs < 0.4f) {
            val sz = 6.5f * (1f - crumbs)
            oval(Offset(50f, cy), sz * 1.4f, sz, Color(0xFFFF8F1F), 20f)
        } else {
            for (i in 0 until 5) {
                val a = i * 1.3f
                disc(Offset(50f + cos(a) * 9f * (1f - crumbs * 0.3f), cy + sin(a) * 3f), 2.4f - crumbs * 0.8f, Color(0xFFFF9A3C))
            }
        }
    }
    // saliva drops
    val spit = smooth(seg(t, 0.34f, 0.46f)) * (1f - smooth(seg(t, 0.8f, 0.9f)))
    for (i in 0 until 6) {
        val k = frac(i / 6f + t * 2.2f)
        disc(Offset(28f + i * 9f, top + 4f + (bottom - top - 8f) * k), 2f * spit, Color(0xCC8EDBFF))
    }
    // gulp
    val gulp = seg(t, 0.76f, 1f)
    if (gulp > 0f) {
        val pos = Offset(50f, lerpF(bottom - 10f, 98f, smooth(gulp)))
        disc(pos, 5.5f, Color(0xFFC9A15A))
        if (gulp < 0.4f) disc(pos + Offset(-2f, -1.5f), 1.2f, Color(0x99FFFFFF))
    }
}

// ------------------------------------------------------------------ skin

internal fun DrawScope.skinScene(t: Float) = unit {
    val top = 34f
    val press = bump(t, 0.3f, 0.6f)
    val surface = { x: Float -> top + 1.2f * sin(x * 0.3f) + 6f * press * kotlin.math.exp(-((x - 30f) * (x - 30f)) / 60f) }
    fun layer(yOff: Float, color: Color) {
        val p = Path()
        p.moveTo(0f, 100f); p.lineTo(0f, surface(0f) + yOff)
        var x = 0f
        while (x <= 100f) { p.lineTo(x, surface(x) + yOff); x += 2f }
        p.lineTo(100f, 100f); p.close()
        drawPath(p, color)
    }
    layer(0f, Color(0xFFFFD9BC))
    layer(7f, Color(0xFFFFB39A))
    layer(36f, Color(0xFFFFE08A))
    // blood vessel and hair
    polyline(listOf(Offset(0f, 62f), Offset(30f, 66f), Offset(60f, 60f), Offset(100f, 64f)), 3f, Pal.Red.copy(alpha = 0.7f))
    line(Offset(70f, surface(70f) + 12f), Offset(70f, surface(70f) - 12f), 1.6f, Color(0xFF5A3825))
    oval(Offset(70f, surface(70f) + 12f), 3f, 4f, Color(0xFFE5886E))

    // sweat gland and pore
    val gland = Offset(48f, 66f)
    val duct = listOf(gland, Offset(46f, 56f), Offset(50f, 46f), Offset(48f, surface(48f)))
    polyline(duct, 2.2f, Color(0xFF8FD3FF))
    for (i in 0..6) { val a = i * 1.1f; disc(gland + Offset(cos(a) * 2f, sin(a) * 2f), 2.6f, Color(0xFF8FD3FF)) }
    val sweat = seg(t, 0.64f, 0.95f)
    if (sweat > 0f) {
        for (k in 0 until 3) {
            val u = frac(sweat * 1.3f + k / 3f)
            val p = pointOn(duct, if (sweat < 1f) u else 1f)
            disc(p, 1.9f, Color(0xFFBFE9FF))
        }
        val dropY = surface(48f) - 2f - 3f * sweat
        disc(Offset(48f, dropY), 2.4f + sweat * 1.2f, Color(0xFF8FD3FF))
        if (sweat > 0.6f) for (i in 0 until 3) sparkle(Offset(40f + i * 8f, dropY - 7f - (i % 2) * 3f), 2.2f, Color(0xFFDFF6FF))
    }

    // sun
    val heat = smooth(seg(t, 0.6f, 0.75f))
    val sun = Offset(86f, 12f)
    glow(sun, 12f, Color(0xFFFFC107), 0.4f + 0.6f * heat)
    disc(sun, 7f + 1.5f * heat, Color(0xFFFFB300))
    for (i in 0 until 8) {
        val a = i * tau() / 8f + t * 2f
        line(sun + Offset(cos(a) * 10f, sin(a) * 10f), sun + Offset(cos(a) * (13f + 3f * heat), sin(a) * (13f + 3f * heat)), 1.8f, Color(0xFFFFB300))
    }

    // a germ bounces off
    val g = seg(t, 0f, 0.28f)
    val germPos = Offset(lerpF(80f, 74f, smooth(g)) + (if (g >= 1f) 4f else 0f), top - 9f - 14f * (1f - g) * (1f - g) - 26f * seg(t, 0.28f, 0.34f))
    if (t < 0.34f) {
        disc(germPos, 4f, Color(0xFF7CB342))
        face(germPos, 4.4f, t, surprised = if (g >= 1f) 1f else 0f)
        if (g >= 1f) sparkle(Offset(germPos.x, top - 3f), 3.2f, Color.White)
    }

    // finger pressing down
    val fy = lerpF(-8f, surface(30f) - 6f, smooth(seg(t, 0.12f, 0.3f)))
    val raise = smooth(seg(t, 0.55f, 0.65f))
    val finger = Offset(30f, fy - 12f * raise)
    line(finger + Offset(0f, -30f), finger, 9f, Pal.Skin)
    // touch nerve: from the tip of the skin down and off to the brain
    val nerve = listOf(Offset(30f, surface(30f) + 4f), Offset(30f, 60f), Offset(30f, 78f), Offset(70f, 86f))
    polyline(nerve, 1.8f, Pal.Yellow.copy(alpha = 0.9f))
    pulseAlong(nerve, seg(t, 0.32f, 0.58f))
    miniBrain(Offset(86f, 84f), 8f, bump(t, 0.5f, 0.66f), t, mood = bump(t, 0.5f, 0.66f))
}
