package com.howitworks.body.scenes

import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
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

internal fun DrawScope.eyesScene(t: Float) = unit { stage(t, Focus(Offset(44f, 50f), 1.06f), Focus(Offset(52f, 52f), 1.12f), Focus(Offset(62f, 38f), 1.1f)) {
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
    val bob = 1.2f * sin(t * tau() * 3f)
    shadowUnder(apc.plus(0f, 11f), 7f, 1.6f)
    apple(apc.plus(0f, bob), 8f)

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
    pipe(nerveC, 4.6f, Code.Nerve, Outline, 0.9f)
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
    for ((pts, col) in rays) if (r > 0.05f) beads(trim(pts, r), t, 5, 1.15f, 1.6f, shine = false) { Color.White }

    // upside-down picture lands on the retina
    val img = if (st == 0) 0f else if (st == 1) smooth(seg(lt, 0.7f, 1f)) else 1f
    if (img > 0f) {
        val ic = Offset(e.x + big - 6.5f, e.y)
        rotate(180f, ic) { scale(img, img, ic) { apple(ic, 5.6f) } }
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
} }

// ------------------------------------------------------------------ ears

internal fun DrawScope.earsScene(t: Float) = unit { stage(t, Focus(Offset(36f, 50f), 1.12f), Focus(Offset(58f, 52f), 1.25f), Focus(Offset(70f, 46f), 1.12f)) {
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
    val boom = 1f + 0.06f * sin(t * 60f)
    scale(boom, boom, spk) {
        roundRectO(spk, 15f, 26f, 4f, Color(0xFF7C6CF2), 0f, 1.3f)
        discO(spk.plus(0f, 7.5f), 4.6f * (1f + 0.12f * sin(t * 60f)), Color(0xFFB9B0FF), 1f)
        face(spk.plus(0f, -5f), 8.6f, t, open = 0.5f + 0.5f * sin(t * 60f))
    }
    // happy music notes float out
    for (i in 0 until 2) {
        val u = frac(t * 2f + i * 0.5f)
        val n = Offset(8f + i * 6f, 34f - u * 16f)
        val col = Color(0xFFA070FF).copy(alpha = 1f - seg(u, 0.7f, 1f))
        disc(n, 1.6f, col); line(n.plus(1.4f, 0f), n.plus(1.4f, -5f), 0.8f, col); line(n.plus(1.4f, -5f), n.plus(3.6f, -4f), 1f, col)
    }
    // sound waves marching into the ear canal
    for (i in 0 until 5) {
        val u = frac(i / 5f + t * 3f)
        val x = 18f + u * 30f
        val h = if (x < 34f) 17f - (x - 18f) * 0.35f else 5.5f
        val a = 1f - seg(u, 0.75f, 1f)
        val col = colorMix(soundCol, Color(0xFFFF6FA3), (i % 2).toFloat()).copy(alpha = a * focusAlpha(t, 0, 0.55f))
        drawArc(col, -35f, 70f, false, Offset(x - h, 50f - h), Size(h * 2f, h * 2f), style = Stroke(2.8f, cap = StrokeCap.Round))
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
        line(Offset(53f + wig, 50f), Offset(58f, 46f), 4.4f, Outline); line(Offset(53f + wig, 50f), Offset(58f, 46f), 3.0f, bone)
        discO(Offset(59f, 45f), 2.4f, bone, 0.9f)
        line(Offset(60f, 46f), Offset(64f, 52f), 4.4f, Outline); line(Offset(60f, 46f), Offset(64f, 52f), 3.0f, bone)
        line(Offset(64f, 52f), Offset(68f, 56f), 4.4f, Outline); line(Offset(64f, 52f), Offset(68f, 56f), 3.0f, bone)
        ovalO(Offset(68.5f, 57f), 2.2f, 3.4f, bone, 20f, 0.9f)
    }

    // the snail-shaped cochlea
    val cc = Offset(77f, 68f)
    val spiral = List(60) { i ->
        val u = i / 59f
        polar(cc, 13f * (1f - u * 0.8f), deg(200f + u * 760f))
    }
    tube(spiral, 5.4f, Color(0xFFD7C2FF), Outline, 1f)
    face(cc.plus(1f, 1f), 3.6f, t, open = if (st >= 2) 0.6f else 0f)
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
    pipe(nerve, 4.2f, Code.Nerve, Outline, 0.8f)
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
} }

// ------------------------------------------------------------------ nose

private fun DrawScope.molecule(c: Offset, r: Float, kind: Int, color: Color, t: Float, alpha: Float = 1f) {
    if (alpha <= 0.02f) return
    when (kind) {
        0 -> { // star
            val p = Path()
            for (i in 0 until 10) { val a = i * tau() / 10f - 1.57f; val rr = if (i % 2 == 0) r else r * 0.5f; val q = polar(c, rr, a); if (i == 0) p.moveTo(q.x, q.y) else p.lineTo(q.x, q.y) }
            p.close(); drawPath(p, color.copy(alpha = alpha)); drawPath(p, Outline.copy(alpha = alpha), style = Stroke(0.7f, join = StrokeJoin.Round))
        }
        else -> discO(c, r * 0.8f, color.copy(alpha = alpha), 0.7f)
    }
    for (sx in listOf(-1f, 1f)) { disc(c.plus(sx * r * 0.2f, -r * 0.05f), r * 0.14f, Color.White.copy(alpha = alpha)); disc(c.plus(sx * r * 0.2f, -r * 0.03f), r * 0.07f, Pal.Ink.copy(alpha = alpha)) }
    drawPath(Path().apply { moveTo(c.x - r * 0.18f, c.y + r * 0.2f); quadraticTo(c.x, c.y + r * 0.36f, c.x + r * 0.18f, c.y + r * 0.2f) }, Pal.Ink.copy(alpha = alpha), style = Stroke(0.4f, cap = StrokeCap.Round))
}

internal fun DrawScope.noseScene(t: Float) = unit {
    val st = stepIndex(t)
    val lt = stepLocal(t)
    val starCol = Color(0xFFFF9D3C)
    val dotCol = Color(0xFF8E6BFF)

    stage(t, Focus(Offset(40f, 50f), 1.06f), Focus(Offset(52f, 50f), 1.12f), Focus(Offset(56f, 38f), 1.08f)) {
        // the face
        blob(listOf(Offset(50f, -6f), Offset(42f, 18f), Offset(38f, 34f), Offset(14f, 52f), Offset(15f, 62f), Offset(36f, 66f), Offset(38f, 78f), Offset(32f, 90f), Offset(44f, 104f), Offset(110f, 104f), Offset(110f, -6f)), Color(0xFFFFDDC4), Outline, 1.6f)
        // the nose room: a big air tunnel from the nostril to the back of the throat
        val cavity = listOf(Offset(24f, 58f), Offset(32f, 46f), Offset(52f, 40f), Offset(76f, 42f), Offset(88f, 54f), Offset(86f, 74f), Offset(70f, 70f), Offset(50f, 68f), Offset(32f, 68f))
        blob(cavity, Color(0xFFFF9FB6), Outline, 1.3f)
        // the nostril flares a little with each sniff
        val sniff = if (st == 1) bump(frac(lt * 3f), 0f, 0.7f) else 0f
        ovalO(Offset(22f, 64f), 4.2f + 1.2f * sniff, 2.2f + 0.8f * sniff, Color(0xFFB23A5A), 0f, 1f)

        // the brain, the smell bulb and the nerve
        val brain = Offset(68f, 14f)
        val bulb = Offset(58f, 34f)
        val nerve = curve(listOf(Offset(58f, 36f), Offset(58f, 28f), Offset(62f, 22f), Offset(66f, 18f)), 6)
        pipe(nerve, 3.2f, Code.Nerve, Outline, 0.8f)
        ovalO(bulb, 8f, 3.8f, Color(0xFFFFC928), 0f, 1f)

        // smell sensors on the roof: each has a cup shaped like one smell. Stars fit the star cups, like a key in a lock!
        val roofY = 42f
        val seats = List(6) { Offset(42f + it * 6.4f, roofY) }
        val dock = if (st == 1) ease(seg(lt, 0.35f, 0.8f)) else if (st == 2) 1f else 0f
        seats.forEachIndexed { i, p ->
            val star = i % 2 == 0
            val sway = sin(t * 14f + i) * 0.5f
            line(p, p.plus(sway, 5f), 2.2f, Outline); line(p, p.plus(sway, 5f), 1.2f, Color(0xFFFFD84D))
            val glowing = if (star) dock * (if (st == 2) 0.5f + 0.5f * sin(t * 50f) else 1f) else 0f
            if (star) { molecule(p.plus(sway, 6f), 2.8f, 0, starCol, t, dock) ; if (dock < 0.3f) { disc(p.plus(sway, 6f), 2f, Color(0xFFFFF1A8)); } }
            else discO(p.plus(sway, 6f), 1.9f, Color(0xFFFFF1A8), 0.7f)
            if (glowing > 0.05f) glow(p.plus(sway, 6f), 4f, Color(0xFFFFE347), glowing)
        }

        // the cookie and its smell
        val cookie = Offset(4f, 56f)
        discO(cookie, 8f, Color(0xFFD9A05B), 1.2f)
        for (p in listOf(Offset(-2.5f, -2.5f), Offset(2.5f, 1f), Offset(-1f, 3.5f), Offset(3.5f, -3.5f))) disc(cookie + p, 1.2f, Color(0xFF6B3E1E))
        for (sx in listOf(-1f, 1f)) { disc(cookie.plus(sx * 2.3f, -1f), 0.9f, Color.White); disc(cookie.plus(sx * 2.3f, -0.9f), 0.5f, Pal.Ink) }
        drawPath(Path().apply { moveTo(cookie.x - 2f, cookie.y + 2f); quadraticTo(cookie.x, cookie.y + 3.6f, cookie.x + 2f, cookie.y + 2f) }, Pal.Ink, style = Stroke(0.6f, cap = StrokeCap.Round))
        // smelly molecules drift to the nose, then are sniffed up to the roof
        val path1 = curve(listOf(Offset(10f, 50f), Offset(15f, 56f), Offset(20f, 62f), Offset(30f, 62f), Offset(44f, 55f), Offset(50f, 46f)), 8)
        val n = 5
        for (i in 0 until n) {
            val u0 = frac(i / n.toFloat() + t * (if (st == 0) 1.1f else 1.5f))
            val reach = when (st) { 0 -> 0.5f + 0.1f * lt; 1 -> 0.5f + 0.5f * ease(seg(lt, 0.1f, 0.75f)); else -> 1f }
            val u = (u0 * reach).coerceIn(0f, 1f)
            val p = pointOn(path1, u)
            val wob = Offset(sin(t * 12f + i) * 1.2f, cos(t * 9f + i) * 1.2f)
            val star = i % 2 == 0
            if (st == 2 && star) continue
            val fade = if (u > 0.97f) 0f else 1f
            molecule(p + wob, 2.9f, if (star) 0 else 1, if (star) starCol else dotCol, t + i, alpha = fade * (if (st == 2) 0.3f else 1f))
        }
        // wavy smell lines rising from the cookie
        for (k in 0 until 3) {
            val x = 1f + k * 4f
            val wl = Path().apply {
                moveTo(x, 44f)
                for (s in 1..4) quadraticTo(x + (if (s % 2 == 0) -2.2f else 2.2f) + sin(t * 18f + k) * 0.8f, 44f - s * 2.4f + 1.2f, x, 44f - s * 2.4f)
            }
            drawPath(wl, Color(0xFFFF8FB5).copy(alpha = if (st == 0) 0.95f else 0.4f), style = Stroke(1.5f, cap = StrokeCap.Round))
        }
        // sniffed air
        val air = curve(listOf(Offset(18f, 66f), Offset(28f, 64f), Offset(42f, 61f), Offset(58f, 58f), Offset(74f, 58f), Offset(84f, 68f)), 8)
        chevrons(air, t, 4, 1.8f, Color(0xFF3FB0F0), alpha = stepOn(t, 1), speed = 1.2f)

        // step 3: sensors fire, the message climbs the nerve, the brain says COOKIE
        val way = curve(listOf(Offset(52f, 48f), Offset(56f, 40f)) + nerve, 6)
        if (st == 2) {
            signal(way, seg(lt, 0.05f, 0.55f), 2.3f)
            signal(way, seg(lt, 0.22f, 0.72f), 2.0f)
        }
        val arrived = if (st == 2) ease(seg(lt, 0.5f, 0.65f)) else 0f
        brainIcon(brain, 11f, arrived * (0.6f + 0.4f * sin(t * 40f)), t, mood = if (arrived > 0f) arrived else -1f)
        if (arrived > 0.01f) {
            val b = Offset(90f, 18f)
            scale(arrived, arrived, b) {
                discO(b, 11f, Color.White, 1.3f)
                disc(Offset(80f, 21f), 1.8f, Color.White); disc(Offset(76f, 22f), 1.1f, Color.White)
                discO(b, 7f, Color(0xFFD9A05B), 0.9f)
                for (p in listOf(Offset(-2f, -2f), Offset(2f, 1f), Offset(-1f, 3f))) disc(b + p, 0.9f, Color(0xFF6B3E1E))
            }
            twinkles(brain, 14f, t, arrived, 4, 2.4f)
        }
    }
}

// ------------------------------------------------------------------ skin

internal fun DrawScope.skinScene(t: Float) = unit {
    val st = stepIndex(t)
    val lt = stepLocal(t)
    val top = 44f
    val finger = Offset(46f, top)
    val press = if (st == 1) keys(lt, 0f to 0f, 0.1f to 0f, 0.28f to 1f, 0.46f to 1f, 0.6f to 0f) else 0f

    stage(t, Focus(Offset(50f, 48f), 1f), Focus(Offset(54f, 46f), 1.04f), Focus(Offset(54f, 48f), 1.04f)) {
        // sky tint turns warm when it is hot
        val hot = stepOn(t, 2)
        // the layers
        fun surf(x: Float): Float = top + 1.3f * sin(x * 0.45f) - 4.5f * press * kotlin.math.exp(-((x - finger.x) / 7f) * ((x - finger.x) / 7f))
        val surface = List(48) { i -> val x = 2f + i * 2.05f; Offset(x, surf(x)) }
        val epi = surface + listOf(Offset(98f, top + 9f), Offset(2f, top + 9f))
        drawRect(Brush.verticalGradient(listOf(Color(0xFFFF9FA2), Color(0xFFFF7E88)), top + 8f, top + 40f), Offset(2f, top + 8f), Size(96f, 32f))
        drawRect(Brush.verticalGradient(listOf(Color(0xFFFFE08A), Color(0xFFFFC859)), top + 40f, top + 56f), Offset(2f, top + 40f), Size(96f, 16f))
        drawRect(Outline, Offset(2f, top + 8f), Size(96f, 48f), style = Stroke(1.5f))
        fillPath(epi, Color(0xFFFFD2B0), Outline, 1.4f)
        for (i in 0 until 13) discO(Offset(7f + i * 7f, top + 5.5f), 3f, Color(0xFFFFE4CC), 0.6f)
        for (i in 0 until 6) ovalO(Offset(12f + i * 14.5f, top + 48f), 6f, 4.2f, Color(0xFFFFF0B8), 0f, 0.8f)

        // a hair growing out of a little pocket, with an oil gland
        val hairBase = Offset(20f, top + 30f)
        ovalO(hairBase.plus(0f, 2f), 4f, 5f, Color(0xFFFFE9D6), 0f, 1f)
        pipe(listOf(hairBase, Offset(20f, top), Offset(21f, top - 17f)), 3f, Color(0xFF7A4B2A), Outline, 0.8f)
        ovalO(Offset(28f, top + 22f), 3f, 4.4f, Color(0xFFFFEE9A), 0f, 0.9f)

        // sweat gland coil with a duct up to a pore
        val gl = Offset(72f, top + 30f)
        val duct = curve(listOf(gl.plus(0f, -4f), Offset(75f, top + 20f), Offset(69f, top + 12f), Offset(72f, top + 1f)), 6)
        pipe(duct, 3.4f, Color(0xFF9AD6FF), Outline, 0.7f)
        pipe(List(44) { i -> polar(gl, 5.4f - (i / 44f) * 2f, i * 0.8f) }, 3f, Color(0xFF4FA3E8), Outline, 0.7f)

        // blood vessel with happy cells
        val vessel = listOf(Offset(2f, top + 20f), Offset(98f, top + 20f))
        pipe(vessel, 6f, Color(0xFFFFA2AD), Outline, 0.9f)
        buddyStream(vessel, t, 5, 2.4f, 0.12f, mood = 0f) { Code.BloodRich }

        // touch sensors (little yellow buttons) wired to the nerve
        val sensor = Offset(46f, top + 13f)
        val nervePath = curve(listOf(sensor, Offset(48f, top + 24f), Offset(70f, top + 25f), Offset(92f, top + 14f), Offset(93f, 26f), Offset(88f, 18f)), 8)
        pipe(nervePath, 2.6f, Code.Nerve, Outline, 0.6f)
        discO(sensor, 3.4f, if (st == 1 && press > 0.5f) Color(0xFFFFF176) else Color(0xFFFFD03B), 1f)
        discO(Offset(34f, top + 14f), 2.2f, Color(0xFFFFD03B), 0.8f); discO(Offset(60f, top + 13f), 2.2f, Color(0xFFFFD03B), 0.8f)

        // step 1: protection from bugs and the sun
        val shield = stepOn(t, 0)
        if (shield > 0.01f) {
            val dome = Path().apply { addArc(androidx.compose.ui.geometry.Rect(6f, top - 34f, 94f, top + 22f), 180f, 180f) }
            drawPath(dome, Color(0xFFB59BFF).copy(alpha = 0.7f * shield), style = Stroke(2.4f, cap = StrokeCap.Round))
            drawPath(dome, Color(0xFFB59BFF).copy(alpha = 0.12f * shield))
            for (i in 0 until 3) {
                val u = frac(lt * 1.3f + i / 3f)
                val bx = 18f + i * 28f
                val fall = seg(u, 0f, 0.6f)
                val rebound = seg(u, 0.6f, 1f)
                val y = if (u < 0.6f) lerpF(4f, top - 4f, ease(fall) * ease(fall) * 0.0f + fall * fall) else (top - 4f) - 16f * sin(rebound * PI.toFloat() * 0.9f)
                val bug = Offset(bx + (if (u > 0.6f) 8f * rebound * (if (i % 2 == 0) 1f else -1f) else 0f), y)
                val col = Color(0xFF7BC74D)
                for (k in 0 until 6) { val a = k * 1.05f + 0.3f; line(bug, polar(bug, 5.4f, a), 1.1f, Outline); }
                buddy(bug, 3.2f, col, t + i, mood = if (u > 0.6f) 1f else 0f)
                crunch(Offset(bx, top - 6f), 6f, seg(u, 0.58f, 0.85f), Color(0xFFFFE066))
            }
        }
        // the sun with rays that bounce off
        val sun = Offset(14f, 14f)
        val happy = 1f - hot
        for (i in 0 until 10) { val a = i * tau() / 10f + t * 3f; line(polar(sun, 9f, a), polar(sun, 12.5f, a), 1.8f, Pal.Yellow) }
        discO(sun, 7.6f, Pal.Yellow, 1.2f)
        face(sun, 6.2f, t, surprised = hot * (if (st == 2) 1f - ease(seg(lt, 0.7f, 0.95f)) else 1f))
        if (shield > 0.05f) for (k in 0 until 2) arrow(sun.plus(10f + k * 3f, 8f + k * 6f), Offset(40f + k * 12f, top - 14f + k * 4f), 1.2f, Color(0xFFFFB300), shield * 0.9f)

        // step 2: touch! a finger pokes the skin and the nerve tells the brain
        val fy = top - 24f + 24f * press - (if (st == 1) 0f else 12f)
        if (st == 1) {
            roundRectO(Offset(46f, fy - 6f), 8f, 22f, 4f, Pal.Skin, 0f, 1.3f)
            roundRectO(Offset(46f, fy + 3.4f), 5f, 3.4f, 1.6f, Color(0xFFFFE3D3), 0f, 0.6f)
            crunch(Offset(46f, top - 3f), 8f, seg(lt, 0.26f, 0.44f), Color(0xFFFFF176))
        }
        val travel = if (st == 1) seg(lt, 0.3f, 0.82f) else 0f
        signal(nervePath, travel, 2.2f)
        val arrived = if (st == 1) ease(seg(lt, 0.78f, 0.9f)) else 0f
        brainIcon(Offset(84f, 14f), 9.5f, arrived * (0.6f + 0.4f * sin(t * 40f)), t, mood = arrived)

        // step 3: sweating cools you down
        if (hot > 0.01f) {
            val sweat = ease(seg(if (st == 2) lt else 1f, 0.1f, 0.5f))
            beads(duct.reversed(), t, 4, 1.8f, 0.7f, alpha = hot * sweat) { Color(0xFF4FA3E8) }
            for (i in 0 until 3) {
                val u = frac(t * 3f + i / 3f)
                val d = Offset(72f + (i - 1) * 5f, top - 2f - 5f * u)
                val a = hot * sweat * (1f - u)
                disc(d, 1.9f * (1f - u * 0.4f), Color(0xFF7CCBFF).copy(alpha = a))
            }
            // steam wiggles rise: heat leaves with the water
            for (i in 0 until 3) {
                val x = 62f + i * 10f
                val u = frac(t * 2f + i * 0.3f)
                val wl = Path().apply { moveTo(x, top - 8f - u * 12f); quadraticTo(x + 3f, top - 11f - u * 12f, x, top - 14f - u * 12f); quadraticTo(x - 3f, top - 17f - u * 12f, x, top - 20f - u * 12f) }
                drawPath(wl, Color(0xFF5CC6FF).copy(alpha = hot * sweat * (1f - u)), style = Stroke(1.5f, cap = StrokeCap.Round))
            }
            // cooling sparkle on the sun's face
            if (sweat > 0.6f) twinkles(sun.plus(14f, 6f), 5f, t, hot * sweat, 3, 2f)
        }
    }
}
