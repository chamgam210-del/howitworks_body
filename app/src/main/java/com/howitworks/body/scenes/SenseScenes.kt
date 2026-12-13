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
import kotlin.math.cos
import kotlin.math.sin

private val SkinLight = Color(0xFFFFE3CC)
private val Leaf = Color(0xFF4CC95F)
private val AppleRed = Color(0xFFEF4B4B)

// ------------------------------------------------------------------ eyes

internal fun DrawScope.eyesScene(t: Float) = unit {
    val st = stepIndex(t)
    val lt = stepLocal(t)
    val e = Offset(56f, 56f)
    val big = 24f
    val pupil = 5.2f + 2.6f * sin(t * tau() * 2f)

    // the sun lights up the apple
    val sun = Offset(12f, 12f)
    for (i in 0 until 10) {
        val a = i * tau() / 10f + t * 2f
        line(polar(sun, 7.5f, a), polar(sun, 10f, a), 1.6f, Pal.Yellow)
    }
    discO(sun, 6f, Pal.Yellow)
    face(sun, 5f, t)
    val apc = Offset(12f, e.y)
    val sunBeam = listOf(sun.plus(0f, 12f), apc.plus(0f, -14f))
    chevrons(sunBeam, t, 2, 1.8f, Color(0xFFFFB300), alpha = focusAlpha(t, 0, 0.5f), speed = 2f)
    apple(apc, 7f)

    // eyeball cut open
    discO(e, big, Color.White, 1.4f)
    drawCircle(Color(0xFFEAF7FF), big - 2f, e)
    drawArc(Color(0xFFFF7A59), -58f, 116f, false, Offset(e.x - big + 1.6f, e.y - big + 1.6f), Size((big - 1.6f) * 2, (big - 1.6f) * 2), style = Stroke(3.8f, cap = StrokeCap.Round))
    drawArc(Color(0xFFFFB199), -58f, 116f, false, Offset(e.x - big + 3.6f, e.y - big + 3.6f), Size((big - 3.6f) * 2, (big - 3.6f) * 2), style = Stroke(1.2f, cap = StrokeCap.Round))

    // iris with a pupil gap, cornea and lens
    val irisX = e.x - big + 2.2f
    val irisCol = Color(0xFF2FB5A0)
    roundRectO(Offset(irisX, (e.y - big * 0.74f + e.y - pupil) / 2f), 3.8f, (e.y - pupil) - (e.y - big * 0.74f), 1.4f, irisCol)
    roundRectO(Offset(irisX, (e.y + pupil + e.y + big * 0.74f) / 2f), 3.8f, (e.y + big * 0.74f) - (e.y + pupil), 1.4f, irisCol)
    ovalO(Offset(e.x - big + 0.6f, e.y), 4.4f, 13f, Color(0x55BDEBFF), 0f, 1f)
    val focus = if (st >= 1) smooth(seg(if (st == 1) lt else 1f, 0f, 0.4f)) else 0f
    ovalO(Offset(e.x - 13.5f, e.y), 4f + 1.6f * focus, 10.5f, Color(0xCC8EDCFF).copy(alpha = 0.95f), 0f, 1.1f)
    oval(Offset(e.x - 14.5f, e.y - 4f), 0.9f, 3.6f, Color(0xAAFFFFFF))

    // lashes
    for (k in 0 until 3) line(Offset(e.x - big + 4f + k * 3.5f, e.y - big + 3f - k * 0.5f), Offset(e.x - big + 0f + k * 3.5f, e.y - big - 4f - k * 1.2f), 1.8f, Outline)

    // the nerve to the brain
    val nerve = listOf(Offset(e.x + big - 3f, e.y + 8f), Offset(87f, e.y + 10f), Offset(91f, 50f), Offset(89f, 34f), Offset(85f, 24f))
    val nerveC = curve(nerve, 8)
    tube(nerveC, 4.2f, Code.Nerve, Outline, 0.9f)
    val brain = Offset(80f, 13f)

    // light rays: apple top (green) and bottom (red) cross at the lens and meet on the retina
    val apTop = apc.plus(0f, -8f)
    val apBot = apc.plus(0f, 6f)
    val hitTop = Offset(e.x + big - 3.4f, e.y + 6f)
    val hitBot = Offset(e.x + big - 3.4f, e.y - 6f)
    val lensX = e.x - 13.5f
    fun ray(from: Offset, y: Float, target: Offset) = listOf(from, Offset(e.x - big + 0.4f, y), Offset(lensX, y), target)
    val rays = listOf(
        ray(apTop, e.y - pupil * 0.8f, hitTop) to Leaf, ray(apTop, e.y + pupil * 0.8f, hitTop) to Leaf,
        ray(apBot, e.y - pupil * 0.8f, hitBot) to AppleRed, ray(apBot, e.y + pupil * 0.8f, hitBot) to AppleRed,
    )
    val toLens = 0.62f
    val r = when (st) {
        0 -> toLens * smooth(seg(lt, 0.1f, 0.95f))
        1 -> toLens + (1f - toLens) * smooth(seg(lt, 0.05f, 0.75f))
        else -> 1f
    }
    for ((pts, col) in rays) {
        val part = trim(pts, r)
        polyline(part, 1.9f, col.copy(alpha = 0.95f))
        if (r < 1f) disc(part.last(), 1.7f, Color.White)
    }
    for ((pts, col) in rays.take(2)) chevrons(trim(pts, r), t, 3, 1.5f, col.copy(alpha = 0.9f), speed = 1.5f)

    // upside-down picture lands on the retina
    val img = if (st == 0) 0f else if (st == 1) smooth(seg(lt, 0.7f, 1f)) else 1f
    if (img > 0f) {
        val ic = Offset(e.x + big - 6.5f, e.y)
        rotate(180f, ic) { scale(img, img, ic) { apple(ic, 4.6f) } }
    }

    // the signal travels to the brain, which flips the picture
    val travel = if (st == 2) seg(lt, 0.02f, 0.55f) else 0f
    if (st == 2) {
        signal(nerveC, travel, 2.4f)
        if (travel in 0.01f..0.99f) {
            val p = pointOn(nerveC, travel)
            rotate(180f, p) { apple(p, 2.8f) }
        }
    }
    val arrived = if (st == 2) smooth(seg(lt, 0.5f, 0.6f)) else 0f
    brainIcon(brain, 9f, arrived * (0.6f + 0.4f * sin(t * 40f)), t, mood = arrived)
    if (arrived > 0f) {
        val bub = Offset(58f, 14f)
        discO(bub, 10.5f, Color.White.copy(alpha = arrived))
        disc(Offset(68f, 17f), 1.8f, Color.White); disc(Offset(71f, 16f), 1.1f, Color.White)
        val flip = smooth(seg(lt, 0.62f, 0.9f))
        rotate(180f * (1f - flip), bub) { apple(bub.plus(0f, 1f), 5.4f, arrived) }
        if (flip in 0.02f..0.98f) curvedArrow(List(14) { i -> polar(bub, 14f, deg(200f + i * 12f)) }, 1.3f, Pal.Orange)
    }

    spot(Offset(e.x - big + 2f, e.y), 10f, t, alpha = stepOn(t, 0))
    spot(Offset(lensX, e.y), 12f, t, alpha = stepOn(t, 1))
    spot(Offset(e.x + big - 3f, e.y), 11f, t, alpha = stepOn(t, 1) * 0.7f)
    spot(Offset(90f, 44f), 10f, t, alpha = stepOn(t, 2))
}

// ------------------------------------------------------------------ ears

internal fun DrawScope.earsScene(t: Float) = unit {
    val st = stepIndex(t)
    val lt = stepLocal(t)
    val head = Color(0xFFFFE9D6)
    val soundCol = Color(0xFFA070FF)

    // head slice with a cartoon outline
    roundRectO(Offset(68f, 52f), 58f, 82f, 14f, head, 0f, 1.4f)
    // outer ear
    ovalO(Offset(37f, 50f), 7.5f, 15f, Pal.Skin, -8f, 1.3f)
    ovalO(Offset(38.5f, 51f), 3.6f, 9f, Pal.SkinDark, -8f, 0.8f)

    // sound source: a happy speaker
    val spk = Offset(10f, 50f)
    roundRectO(spk, 12f, 18f, 3f, Color(0xFF7C6CF2))
    discO(spk.plus(0f, 5.5f), 3.4f, Color(0xFFB9B0FF), 0.9f)
    face(spk.plus(0f, -4f), 7.5f, t, open = 0.5f + 0.5f * sin(t * 60f))
    // sound waves marching into the ear canal
    for (i in 0 until 5) {
        val u = frac(i / 5f + t * 3f)
        val x = 18f + u * 30f
        val h = if (x < 34f) 17f - (x - 18f) * 0.35f else 5.5f
        val a = 1f - seg(u, 0.75f, 1f)
        val col = soundCol.copy(alpha = a * focusAlpha(t, 0, 0.55f))
        drawArc(col, -35f, 70f, false, Offset(x - h, 50f - h), Size(h * 2f, h * 2f), style = Stroke(1.9f, cap = StrokeCap.Round))
    }
    // canal and eardrum
    val wig = if (st >= 1) sin(t * 90f) * 1.4f * stepOn(t, 1).coerceAtLeast(0.35f) else 0f
    roundRectO(Offset(44f, 50f), 14f, 8f, 3f, Color(0xFFFFB3C1), 0f, 0.9f)
    ovalO(Offset(51.5f + wig, 50f), 1.6f, 7.5f, Color(0xFFFF8FA3), 0f, 1.1f)

    // tiny bones that pass the wiggle on: hammer, anvil, stirrup
    val rock = if (st >= 1) sin(t * 90f) * 3.5f else 0f
    val pivot = Offset(60f, 44f)
    rotate(rock, pivot) {
        val bone = Color(0xFFFFF7DF)
        line(Offset(53f + wig, 50f), Offset(58f, 46f), 3.2f, Outline); line(Offset(53f + wig, 50f), Offset(58f, 46f), 2f, bone)
        discO(Offset(59f, 45f), 2.4f, bone, 0.9f)
        line(Offset(60f, 46f), Offset(64f, 52f), 3.2f, Outline); line(Offset(60f, 46f), Offset(64f, 52f), 2f, bone)
        line(Offset(64f, 52f), Offset(68f, 56f), 3.2f, Outline); line(Offset(64f, 52f), Offset(68f, 56f), 2f, bone)
        ovalO(Offset(68.5f, 57f), 2.2f, 3.4f, bone, 20f, 0.9f)
    }

    // the snail-shaped cochlea
    val cc = Offset(77f, 68f)
    val spiral = List(60) { i ->
        val u = i / 59f
        polar(cc, 13f * (1f - u * 0.8f), deg(200f + u * 760f))
    }
    tube(spiral, 3.9f, Color(0xFFD7C2FF), Outline, 0.9f)
    val fluid = if (st >= 2) 1f else 0f
    beads(spiral.reversed(), t, 6, 1.1f, 1.2f, alpha = 0.5f + 0.5f * fluid) { Color(0xFF7CCBFF) }
    if (st >= 2) for (i in 0 until 6) {
        val u = i / 6f * 0.9f
        val p = pointOn(spiral, u)
        val ang = angleOn(spiral, u) - PI.toFloat() / 2f
        val s = sin(t * 50f + i * 1.3f)
        line(p, p.plus(cos(ang) * (2.4f + s), sin(ang) * (2.4f + s)), 1.1f, Color(0xFFFF6FA3))
    }

    // nerve and brain
    val nerve = curve(listOf(Offset(86f, 62f), Offset(90f, 52f), Offset(90f, 38f), Offset(84f, 28f)), 8)
    tube(nerve, 3.6f, Code.Nerve, Outline, 0.8f)
    val travel = if (st == 2) seg(lt, 0.25f, 0.7f) else 0f
    signal(nerve, travel, 2.2f)
    val arrived = if (st == 2) smooth(seg(lt, 0.65f, 0.78f)) else 0f
    brainIcon(Offset(77f, 20f), 9.5f, arrived * (0.6f + 0.4f * sin(t * 40f)), t, mood = arrived)
    if (arrived > 0f) {
        val n = Offset(54f, 18f + 1.5f * sin(t * 12f))
        discO(n, 7.5f, Color.White.copy(alpha = arrived))
        disc(n.plus(-2f, 2.5f), 2f, soundCol.copy(alpha = arrived)); disc(n.plus(2.2f, 1.5f), 2f, soundCol.copy(alpha = arrived))
        line(n.plus(-0.2f, 2.5f), n.plus(-0.2f, -4f), 1f, soundCol.copy(alpha = arrived)); line(n.plus(4f, 1.5f), n.plus(4f, -5f), 1f, soundCol.copy(alpha = arrived))
        line(n.plus(-0.2f, -4f), n.plus(4f, -5f), 1.2f, soundCol.copy(alpha = arrived))
    }
    spot(Offset(51.5f, 50f), 9f, t, alpha = stepOn(t, 1))
    spot(Offset(62f, 50f), 9f, t, alpha = stepOn(t, 1) * 0.8f)
    spot(cc, 15f, t, alpha = stepOn(t, 2))
    spot(Offset(44f, 50f), 9f, t, alpha = stepOn(t, 0))
}

// ------------------------------------------------------------------ nose

internal fun DrawScope.noseScene(t: Float) = unit {
    val st = stepIndex(t)
    val lt = stepLocal(t)
    val head = listOf(
        Offset(34f, 8f), Offset(28f, 28f), Offset(26f, 40f), Offset(13f, 57f), Offset(16f, 63f), Offset(28f, 64f),
        Offset(30f, 76f), Offset(36f, 92f), Offset(62f, 96f), Offset(90f, 86f), Offset(98f, 50f), Offset(90f, 14f), Offset(62f, 2f),
    )
    blob(head, SkinLight, Outline, 1.5f)
    // nose cavity
    val cavity = listOf(Offset(22f, 57f), Offset(30f, 46f), Offset(46f, 41f), Offset(64f, 42f), Offset(70f, 52f), Offset(64f, 62f), Offset(44f, 64f), Offset(30f, 64f))
    blob(cavity, Color(0xFFFFA8BC), Color(0xFFE0698A), 1f)
    ovalO(Offset(21f, 62f), 3.4f, 1.8f, Color(0xFFC94A6A), 0f, 0.8f)

    // brain, smell bulb and the smell sensors on the roof
    val brain = Offset(66f, 20f)
    brainIcon(brain, 12f, 0f, t, mood = -1f)
    val roofY = 41f
    val sensors = List(8) { Offset(36f + it * 4.2f, roofY + 0.5f) }
    val bulb = Offset(54f, 33f)
    ovalO(bulb, 7f, 3.6f, Color(0xFFFFC928), 0f, 0.9f)
    val nerve = listOf(Offset(54f, 31f), Offset(56f, 26f), Offset(60f, 22f))
    tube(nerve, 2.6f, Code.Nerve, Outline, 0.7f)
    val stuck = if (st >= 1) smooth(seg(if (st == 1) lt else 1f, 0.5f, 0.9f)) else 0f
    sensors.forEachIndexed { i, p ->
        val sway = sin(t * 14f + i) * 0.6f
        line(p, p.plus(sway, 4.5f), 1.3f, Color(0xFFFFD84D))
        disc(p, 1.1f, Color(0xFFFFC928))
        if (stuck > 0f && i % 2 == 0) glowDot(p.plus(sway, 4.8f), 1.5f, Color(0xFFFF7BAC), stuck)
    }

    // the cookie and its smell
    val cookie = Offset(8f, 50f)
    discO(cookie, 6.5f, Color(0xFFD9A05B))
    for (p in listOf(Offset(-2f, -2f), Offset(2f, 1f), Offset(-1f, 3f), Offset(3f, -3f))) disc(cookie + p, 1.1f, Color(0xFF6B3E1E))
    val path = curve(listOf(Offset(13f, 52f), Offset(18f, 56f), Offset(23f, 61f), Offset(32f, 56f), Offset(44f, 50f), Offset(50f, 44f)), 8)
    val cols = listOf(Color(0xFFFF7BAC), Color(0xFFFFB84D), Color(0xFF8E6BFF), Color(0xFF4CC9A5))
    val into = when (st) { 0 -> 0.55f * smooth(seg(lt, 0f, 0.95f)); 1 -> 0.55f + 0.45f * smooth(seg(lt, 0.05f, 0.7f)); else -> 1f }
    for (i in 0 until 4) {
        val u = (frac(i / 4f + t * 1.5f) * into).coerceIn(0f, 1f)
        if (st == 2) continue
        val p = pointOn(path, u)
        val a = t * 10f + i
        rotate(a * 20f, p) { sparkle(p, 3.6f, cols[i]) }
    }
    // wavy smell lines
    for (k in 0 until 3) {
        val y = 44f + k * 5f
        val wl = Path().apply {
            moveTo(14f, y)
            for (s in 1..6) quadraticTo(14f + s * 2.2f - 1.1f, y + (if (s % 2 == 0) -2.4f else 2.4f) + sin(t * 20f + k) * 1f, 14f + s * 2.2f, y)
        }
        drawPath(wl, Color(0xFFFF9BBB).copy(alpha = if (st == 0) 0.9f else 0.35f), style = Stroke(1.3f, cap = StrokeCap.Round))
    }
    // air is sniffed in
    val air = curve(listOf(Offset(14f, 66f), Offset(22f, 64f), Offset(32f, 60f), Offset(46f, 55f), Offset(60f, 52f)), 8)
    chevrons(air, t, 4, 1.6f, Color(0xFF5CC6FF), alpha = stepOn(t, 1), speed = 1.4f)
    // signal on its way up
    if (st == 2) {
        val way = listOf(Offset(44f, 45f)) + nerve + listOf(brain.plus(-2f, 4f))
        signal(curve(way, 8), seg(lt, 0.05f, 0.6f), 2.1f)
    }
    val arrived = if (st == 2) smooth(seg(lt, 0.55f, 0.7f)) else 0f
    if (arrived > 0f) {
        brainIcon(brain, 12f, arrived * (0.6f + 0.4f * sin(t * 40f)), t, mood = arrived)
        val b = Offset(88f, 28f)
        discO(b, 8f, Color.White.copy(alpha = arrived)); disc(Offset(80f, 24f), 1.5f, Color.White); disc(Offset(77f, 22f), 1f, Color.White)
        discO(b, 5f, Color(0xFFD9A05B).copy(alpha = arrived), 0.8f)
    }
    spot(Offset(22f, 62f), 8f, t, alpha = stepOn(t, 0))
    spot(Offset(46f, 46f), 14f, t, alpha = stepOn(t, 1))
    spot(Offset(55f, 30f), 9f, t, alpha = stepOn(t, 2))
}

// ------------------------------------------------------------------ skin

internal fun DrawScope.skinScene(t: Float) = unit {
    val st = stepIndex(t)
    val lt = stepLocal(t)

    // layers: epidermis, dermis, fat
    val top = 42f
    drawRect(Color(0xFFFFD6B8), Offset(4f, top), Size(92f, 8f))
    drawRect(Color(0xFFFFB7A5), Offset(4f, top + 8f), Size(92f, 26f))
    drawRect(Color(0xFFFFE08A), Offset(4f, top + 34f), Size(92f, 16f))
    drawRect(Outline, Offset(4f, top), Size(92f, 50f), style = Stroke(1.3f))
    for (i in 0 until 12) disc(Offset(8f + i * 7.8f, top + 4f), 3f, Color(0xFFFFC7A0).copy(alpha = 0.8f))
    for (i in 0 until 7) ovalO(Offset(12f + i * 13f, top + 42f), 5f, 3.6f, Color(0xFFFFEFB0), 0f, 0.7f)

    // hair, sweat gland, blood vessel and nerve inside
    line(Offset(24f, top + 22f), Offset(24f, top - 14f), 2.6f, Color(0xFF5A3825))
    ovalO(Offset(24f, top + 22f), 3.2f, 4.2f, Color(0xFFFFE9D6), 0f, 0.9f)
    val duct = curve(listOf(Offset(62f, top + 28f), Offset(66f, top + 18f), Offset(60f, top + 8f), Offset(63f, top - 1f)), 6)
    tube(duct, 2.4f, Color(0xFF7CCBFF), Outline, 0.6f)
    val coil = List(40) { i -> polar(Offset(62f, top + 29f), 4.2f - (i / 40f) * 1.5f, i * 0.9f) }
    tube(coil, 2.2f, Color(0xFF4FA3E8), Outline, 0.6f)
    val vessel = listOf(Offset(4f, top + 24f), Offset(96f, top + 24f))
    tube(vessel, 3.4f, Color(0xFFFF8A95), Outline, 0.8f)
    beads(vessel, t, 6, 1.1f, 0.4f) { Code.BloodRich }
    val nervePath = curve(listOf(Offset(44f, top + 4f), Offset(46f, top + 16f), Offset(74f, top + 15f), Offset(91f, top + 10f), Offset(91f, 30f), Offset(88f, 22f)), 8)
    tube(nervePath, 2.2f, Code.Nerve, Outline, 0.6f)

    // step 1: the skin is a shield against bugs, sun and bumps
    val shield = stepOn(t, 0)
    if (shield > 0.01f) {
        for (i in 0 until 3) {
            val u = frac(lt * 1.2f + i / 3f)
            val bx = 14f + i * 26f
            val by = lerpF(8f, top - 2f, u)
            val bounce = smooth(seg(u, 0.85f, 1f))
            val y = by - bounce * 8f
            val bug = Offset(bx, y)
            val col = Color(0xFF7BC74D)
            for (k in 0 until 6) { val a = k * 1.05f; line(bug, polar(bug, 4.6f, a), 1f, col) }
            discO(bug, 2.7f, col, 0.9f)
            disc(bug.plus(-0.9f, -0.5f), 0.55f, Color.White); disc(bug.plus(0.9f, -0.5f), 0.55f, Color.White)
            if (bounce > 0.2f) sparkle(bug.plus(0f, 6f), 3.5f * bounce, Color(0xFFFFE347))
        }
        val s = Offset(50f, 24f)
        drawArc(Color(0xFF7C6CF2).copy(alpha = 0.55f * shield), 200f, 140f, false, Offset(10f, top - 28f), Size(80f, 50f), style = Stroke(2.4f, cap = StrokeCap.Round))
    }
    // step 2: a touch travels along the nerve to the brain
    val press = if (st == 1) bump(lt, 0.02f, 0.28f) else 0f
    val fy = top - 13f + 10.5f * press
    roundRectO(Offset(44f, fy - 8f), 7f, 18f, 3.4f, Pal.Skin, 0f, 1.2f)
    if (press > 0.2f) sparkle(Offset(44f, top - 1f), 4f * press, Color(0xFFFFE347))
    ovalO(Offset(44f, top + 3f + press * 1.6f), 4.5f, 2.2f, Color(0xFFFFC7A0), 0f, 0.8f)
    val travel = if (st == 1) seg(lt, 0.25f, 0.8f) else 0f
    signal(nervePath, travel, 2.2f)
    val arrived = if (st == 1) smooth(seg(lt, 0.78f, 0.9f)) else 0f
    brainIcon(Offset(82f, 14f), 9f, arrived * (0.6f + 0.4f * sin(t * 40f)), t, mood = arrived)
    // step 3: too hot, so the sweat gland sends water up to cool the skin
    val hot = stepOn(t, 2)
    val sun = Offset(16f, 12f)
    for (i in 0 until 10) { val a = i * tau() / 10f + t * 3f; line(polar(sun, 8.2f, a), polar(sun, 11f, a), 1.6f, Pal.Yellow.copy(alpha = 0.4f + 0.6f * hot)) }
    discO(sun, 6.6f, Pal.Yellow); face(sun, 5.4f, t, surprised = hot)
    if (hot > 0.01f) {
        chevrons(listOf(Offset(24f, 22f), Offset(40f, top - 8f)), t, 3, 1.6f, Color(0xFFFF9A3C), alpha = hot, speed = 1.6f)
        beads(duct.reversed(), t, 4, 1.5f, 0.9f, alpha = hot) { Color(0xFF4FA3E8) }
        val drip = frac(t * 6f)
        disc(Offset(63f, top - 3f - 5f * drip), 1.8f * (1f - drip * 0.5f), Color(0xFF7CCBFF).copy(alpha = hot * (1f - drip)))
        for (i in 0 until 3) {
            val p = Offset(56f + i * 7f, top - 10f - frac(t * 2f + i * 0.3f) * 10f)
            curvedArrow(listOf(p, p.plus(1f, -3f), p.plus(-1f, -6f)), 1f, Color(0xFF5CC6FF), hot * 0.9f)
        }
    }
    spot(Offset(50f, top + 3f), 11f, t, alpha = stepOn(t, 0) * 0.8f)
    spot(Offset(44f, top + 3f), 9f, t, alpha = stepOn(t, 1))
    spot(Offset(62f, top - 1f), 8f, t, alpha = stepOn(t, 2))
}
