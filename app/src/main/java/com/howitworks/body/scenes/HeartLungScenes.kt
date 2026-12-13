package com.howitworks.body.scenes

import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.clipPath
import androidx.compose.ui.graphics.drawscope.scale
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.sin

private fun heartPath(c: Offset, s: Float) = Path().apply {
    moveTo(c.x, c.y + 0.95f * s)
    cubicTo(c.x - 0.4f * s, c.y + 0.6f * s, c.x - 1.2f * s, c.y + 0.2f * s, c.x - 1.2f * s, c.y - 0.35f * s)
    cubicTo(c.x - 1.2f * s, c.y - 0.85f * s, c.x - 0.5f * s, c.y - 1.1f * s, c.x, c.y - 0.55f * s)
    cubicTo(c.x + 0.5f * s, c.y - 1.1f * s, c.x + 1.2f * s, c.y - 0.85f * s, c.x + 1.2f * s, c.y - 0.35f * s)
    cubicTo(c.x + 1.2f * s, c.y + 0.2f * s, c.x + 0.4f * s, c.y + 0.6f * s, c.x, c.y + 0.95f * s)
    close()
}

private val Wall = Color(0xFFFFFFFF)

// ------------------------------------------------------------------ heart

internal fun DrawScope.heartScene(t: Float) = unit {
    val st = stepIndex(t)
    val lt = stepLocal(t)
    val beat = frac(t * 6f)
    val atrial = bump(beat, 0f, 0.22f)
    val ventr = bump(beat, 0.2f, 0.6f)
    val c = Offset(50f, 62f)
    val s = 23f

    val poorTube = Color(0xFF9CB0FF)
    val richTube = Color(0xFFFF9AA6)

    // pipes: body -> right side -> lungs -> left side -> body
    val lungC = Offset(50f, 13f)
    val venaCava = curve(listOf(Offset(88f, 60f), Offset(86f, 82f), Offset(60f, 95f), Offset(22f, 92f), Offset(12f, 68f), Offset(16f, 50f), Offset(29f, 45f)), 8)
    val toLungs = curve(listOf(Offset(29f, 45f), Offset(36f, 58f), Offset(37f, 68f), Offset(44f, 64f), Offset(44f, 40f), Offset(46f, 26f)), 8)
    val fromLungs = curve(listOf(Offset(56f, 26f), Offset(58f, 36f), Offset(66f, 48f), Offset(64f, 60f), Offset(63f, 68f), Offset(70f, 64f)), 8)
    val aorta = curve(listOf(Offset(70f, 64f), Offset(70f, 36f), Offset(78f, 20f), Offset(90f, 24f), Offset(90f, 36f)), 8)
    tube(venaCava, 5f, poorTube, Outline, 0.9f)
    tube(aorta, 5f, richTube, Outline, 0.9f)
    tube(listOf(Offset(44f, 48f), Offset(46f, 28f), Offset(47f, 22f)), 5f, poorTube, Outline, 0.9f)
    tube(listOf(Offset(56f, 22f), Offset(57f, 30f), Offset(60f, 42f)), 5f, richTube, Outline, 0.9f)

    // lungs and body bubbles
    lungsIcon(lungC.plus(0f, -1f), 8.6f, wave(t, 6f), Pal.Pink)
    discO(Offset(90f, 50f), 8.5f, Color(0xFFFFD2A8))
    face(Offset(90f, 50f), 8.5f, t)

    // the heart: a muscle bag with four rooms
    val squeeze = 1f + 0.05f * ventr
    scale(squeeze, squeeze, c) {
        val hp = heartPath(c, s)
        drawPath(hp, Color(0xFFD7344A))
        clipPath(hp) {
            val blueRoom = Color(0xFFBFC9FF).copy(alpha = 1f)
            val redRoom = Color(0xFFFFC2C9)
            val rv = colorMix(Color(0xFF7F95F5), blueRoom, 0.4f)
            drawRect(blueRoom, Offset(10f, 30f), Size(39f, 28f))
            drawRect(redRoom, Offset(51f, 30f), Size(40f, 28f))
            drawRect(colorMix(blueRoom, rv, ventr), Offset(10f, 58.6f), Size(39f, 30f))
            drawRect(colorMix(redRoom, Color(0xFFFF8E9B), ventr), Offset(51f, 58.6f), Size(40f, 30f))
            drawRect(Color(0xFFD7344A), Offset(49f, 30f), Size(2f, 60f))
            drawRect(Color(0xFFD7344A), Offset(10f, 57.6f), Size(81f, 1.6f))
        }
        drawPath(hp, Outline, style = Stroke(1.5f))
        // valves between the rooms: open flaps when blood falls through, shut flaps otherwise
        val open = atrial
        for (vx in listOf(36f, 64f)) {
            val lx = vx - 8f; val rx = vx + 8f
            val tipL = Offset(lx + 8f - 6f * open, 58f + 4.5f * open)
            val tipR = Offset(rx - 8f + 6f * open, 58f + 4.5f * open)
            line(Offset(lx, 58.4f), tipL, 2.6f, Outline); line(Offset(lx, 58.4f), tipL, 1.6f, Color(0xFFFFE9A0))
            line(Offset(rx, 58.4f), tipR, 2.6f, Outline); line(Offset(rx, 58.4f), tipR, 1.6f, Color(0xFFFFE9A0))
        }
    }
    // exit gates (little doors) at the start of the two big pipes
    val gate = ventr
    for ((gx, _) in listOf(44f to 0, 70f to 1)) {
        val a = Offset(gx - 4f, 50f); val b = Offset(gx + 4f, 50f)
        val mid = Offset(gx, 50f - 4.5f * gate)
        line(a, mid, 2.6f, Outline); line(b, mid, 2.6f, Outline)
        line(a, mid, 1.6f, Color(0xFFFFE9A0)); line(b, mid, 1.6f, Color(0xFFFFE9A0))
    }

    // squeeze arrows
    val aa = atrial
    if (aa > 0.05f) for (x in listOf(32f, 68f)) arrow(Offset(x, 36f), Offset(x, 36f + 7f), 1.3f, Color.White, aa)
    if (ventr > 0.05f) for (x in listOf(36f, 64f)) arrow(Offset(x, 80f), Offset(x, 80f - 8f), 1.3f, Color.White, ventr)

    // blood cells: blue = tired blood, red = fresh blood
    val bluePath = venaCava + toLungs
    val redPath = fromLungs + aorta
    val speed = 1f
    beads(bluePath, t, 9, 2.1f, speed * 0.5f) { colorAt -> Code.BloodPoor }
    beads(redPath, t, 8, 2.1f, speed * 0.5f) { Code.BloodRich }
    // bits of air swap in the lungs: oxygen goes in, carbon dioxide out
    val swap = frac(t * 3f)
    val oxy = Offset(lungC.x - 11f, lungC.y - 4f)
    o2(oxy.mix(Offset(47f, 21f), smooth(swap)), 0.9f, 1f - seg(swap, 0.85f, 1f))
    co2(Offset(47f, 21f).mix(oxy.plus(-8f, -6f), smooth(swap)), 0.9f, 1f - seg(swap, 0.8f, 1f))

    // body drinks the oxygen
    if (st == 2) for (i in 0 until 3) o2(polar(Offset(90f, 50f), 14f + 3f * sin(t * 20f + i), i * 2.1f + t * 3f), 0.8f, 0.9f)

    // direction arrows on the pipes
    chevrons(toLungs.takeLast(20), t, 2, 1.7f, Color(0xFF3B4FB8), alpha = stepOn(t, 1), speed = 1f)
    chevrons(aorta, t, 3, 1.7f, Color(0xFFB4172E), alpha = stepOn(t, 2), speed = 1f)

    spot(c.plus(0f, 2f), 24f, t, alpha = stepOn(t, 0))
    spot(Offset(47f, 28f), 8f, t, alpha = stepOn(t, 1))
    spot(lungC, 13f, t, alpha = stepOn(t, 1) * 0.8f)
    spot(Offset(90f, 40f), 9f, t, alpha = stepOn(t, 2))
}

// ------------------------------------------------------------------ lungs

internal fun DrawScope.lungsScene(t: Float) = unit {
    val st = stepIndex(t)
    val lt = stepLocal(t)
    // 0..1 inflate: in during step 1, out during step 2, then gentle breathing while the zoom shows swapping
    val inflate = when (st) {
        0 -> smooth(seg(lt, 0.05f, 0.9f))
        1 -> 1f - smooth(seg(lt, 0.05f, 0.9f))
        else -> wave(lt, 2f) * 0.6f
    }
    val inhaling = st == 0
    val exhaling = st == 1
    val pinkL = Color(0xFFFF9DB5)

    // the diaphragm muscle moves down to pull air in
    val topY = lerpF(80f, 90f, 1f - inflate)
    val dia = Path().apply {
        moveTo(8f, 100f); cubicTo(22f, topY + 10f - 14f * inflate, 78f, topY + 10f - 14f * inflate, 92f, 100f); close()
    }
    drawPath(dia, Color(0xFFE8505B)); drawPath(dia, Outline, style = Stroke(1.2f))

    // windpipe and branches
    val trachea = listOf(Offset(50f, 17f), Offset(50f, 38f))
    tube(trachea, 6f, Color(0xFFD3E8F2), Outline, 1f)
    for (i in 0 until 5) line(Offset(47.4f, 21f + i * 3.8f), Offset(52.6f, 21f + i * 3.8f), 0.7f, Color(0xFF9DB8C8))
    val bL = curve(listOf(Offset(50f, 38f), Offset(42f, 44f), Offset(34f, 52f)), 6)
    val bR = curve(listOf(Offset(50f, 38f), Offset(58f, 44f), Offset(66f, 52f)), 6)

    // lungs balloon up
    for (side in listOf(-1f, 1f)) {
        val cx = 50f + side * 22f
        val cy = 60f
        val k = 1f + 0.16f * inflate
        scale(k, k, Offset(cx, cy + 12f)) {
            val shape = listOf(Offset(-8f, -26f), Offset(-14f, -20f), Offset(-20f, -5f), Offset(-24f, 14f), Offset(-18f, 26f), Offset(-6f, 26f), Offset(2f, 16f), Offset(4f, -8f))
                .map { Offset(cx + it.x * -side, cy + it.y) }
            blob(shape, pinkL, Outline, 1.5f)
            // airy bubbles that fill up as the lung inflates
            for (i in 0 until 9) {
                val bx = cx - side * (2f + (i % 3) * 7f) + (if (i % 2 == 0) 0f else 2f)
                val by = cy - 12f + (i / 3) * 12f + sin(t * 12f + i) * 0.5f
                disc(Offset(bx, by), 2f + 3.4f * inflate, Color(0xFFD9F4FF).copy(alpha = 0.35f + 0.55f * inflate))
            }
            oval(Offset(cx - side * 14f, cy - 6f), 1.8f, 7f, Color(0x88FFFFFF), -side * 8f)
        }
    }
    tube(bL, 3.2f, Color(0xFFD3E8F2), Outline, 0.8f)
    tube(bR, 3.2f, Color(0xFFD3E8F2), Outline, 0.8f)
    // little branches ending in grape-like air sacs
    for (side in listOf(-1f, 1f)) {
        val base = Offset(50f + side * 16f, 47f)
        for (j in 0 until 4) {
            val tip = Offset(base.x + side * (6f + j * 3.6f), 52f + j * 7f)
            line(base.mix(tip, 0.1f), tip, 1.5f, Color(0xFFD3E8F2))
            val sac = tip.plus(side * 1.2f, 1.6f)
            for (g in 0 until 3) discO(sac.plus((g - 1) * 2.2f, (g % 2) * 1.8f), 1.7f, Color(0xFFFFE9F0), 0.6f)
        }
    }

    // kid's face at the top: air goes in the mouth and out again
    val face = Offset(50f, 8f)
    discO(face, 8.2f, Pal.Skin)
    face(face, 8.2f, t, open = 0.4f + 0.5f * (if (inhaling || exhaling) 1f else 0f) * wave(lt, 1f))
    val inPath = listOf(Offset(30f, 4f), Offset(40f, 8f), Offset(49f, 11f), Offset(50f, 36f))
    chevrons(inPath, t, 4, 1.8f, Color(0xFF3FC1E8), alpha = if (inhaling) 1f else 0f, speed = 0.9f)
    chevrons(inPath.reversed(), t, 4, 1.8f, Code.Carbon, alpha = if (exhaling) 1f else 0f, speed = 0.9f)
    if (inhaling) arrow(Offset(50f, 66f), Offset(50f, 80f), 1.8f, Color(0xFF3B4FB8), 0.9f)
    if (exhaling) arrow(Offset(50f, 80f), Offset(50f, 66f), 1.8f, Color(0xFF3B4FB8), 0.9f)
    for (i in 0 until 3) {
        val u = frac(t * 3f + i / 3f)
        if (inhaling) o2(pointOn(inPath, u), 0.9f, 1f)
        if (exhaling) co2(pointOn(inPath.reversed(), u), 0.9f, 1f)
    }
    // big arrows that show the ribcage-free lungs growing
    if (inhaling) { arrow(Offset(22f, 54f), Offset(14f, 54f), 1.5f, Pal.Orange); arrow(Offset(78f, 54f), Offset(86f, 54f), 1.5f, Pal.Orange) }
    if (exhaling) { arrow(Offset(12f, 54f), Offset(20f, 54f), 1.5f, Pal.Orange); arrow(Offset(88f, 54f), Offset(80f, 54f), 1.5f, Pal.Orange) }

    // step 3: zoom into a tiny air sac and watch the swap with the blood
    val zoom = stepOn(t, 2)
    if (zoom > 0.01f) {
        val wc = Offset(50f, 58f)
        spot(Offset(72f, 62f), 6f, t, alpha = zoom)
        line(Offset(72f, 62f), wc.plus(18f, 0f), 1.2f, Outline.copy(alpha = 0.5f * zoom))
        magnify(wc, 32f * (0.6f + 0.4f * zoom), Pal.Pink, zoom) {
            drawRect(Color(0xFFFFEFF4), Offset(0f, 0f), Size(100f, 100f))
            val ac = wc.plus(0f, -4f)
            val sacR = 14f + 2.4f * inflate
            discO(ac, sacR, Color(0xFFE6F8FF), 1.8f)
            // blood vessel hugging the sac
            val around = List(40) { i -> polar(ac, sacR + 5.4f, deg(170f - i * 5.0f)) }.reversed()
            tube(around, 6f, Color(0xFFFFB3BD), Outline, 1.2f)
            beads(around, t, 7, 1.7f, 0.35f, shine = true) { u -> colorMix(Code.BloodPoor, Code.BloodRich, smooth(seg(u, 0.35f, 0.65f))) }
            // oxygen: sac -> blood
            for (i in 0 until 4) {
                val u = frac(t * 2.4f + i / 4f)
                val from = ac.plus(-8f + i * 5.2f, -3f)
                val to = ac.plus(-4f + i * 3.4f, sacR + 5f)
                o2(from.mix(to, smooth(u)), 0.95f, 1f - seg(u, 0.8f, 1f))
            }
            // carbon dioxide: blood -> sac -> out of the top
            for (i in 0 until 3) {
                val u = frac(t * 2f + i / 3f + 0.3f)
                val from = ac.plus(-2f + i * 5f, sacR + 5f)
                val mid = ac.plus(-1f + i * 3f, -4f)
                val out = Offset(50f, 14f)
                val p = if (u < 0.5f) from.mix(mid, smooth(u * 2f)) else mid.mix(out, smooth((u - 0.5f) * 2f))
                co2(p, 0.95f, 1f - seg(u, 0.88f, 1f))
            }
            tube(listOf(ac.plus(0f, -sacR - 1f), Offset(50f, 14f)), 5f, Color(0xFFD3E8F2), Outline, 1f)
            // small arrows
            arrow(ac.plus(-3f, -2f), ac.plus(-3f, 8f), 1.1f, Color(0xFF1B8FB8), 0.8f)
        }
    }
}

// ------------------------------------------------------------------ brain

internal fun DrawScope.brainScene(t: Float) = unit {
    val st = stepIndex(t)
    val lt = stepLocal(t)
    val pull = if (st == 2) smooth(seg(lt, 0.45f, 0.8f)) else if (st == 0) 0f else 0f
    val shirt = Color(0xFF6AA7FF)

    // the kid
    ovalO(Offset(55f, 22f), 15f, 15.5f, Pal.Skin, 0f, 1.4f)
    roundRectO(Offset(55f, 66f), 28f, 42f, 8f, shirt, 0f, 1.4f)
    roundRectO(Offset(50f, 92f), 9f, 14f, 3f, Color(0xFF7E6BD6), 0f, 1.2f)
    roundRectO(Offset(61f, 92f), 9f, 14f, 3f, Color(0xFF7E6BD6), 0f, 1.2f)
    tube(listOf(Offset(66f, 52f), Offset(74f, 64f), Offset(74f, 78f)), 8f, Pal.Skin, Outline, 1.2f)

    // the hurt arm moves away on step 3
    val hand = Offset(lerpF(17f, 24f, pull), lerpF(80f, 56f, pull))
    val elbow = Offset(lerpF(31f, 34f, pull), lerpF(70f, 74f, pull))
    val shoulder = Offset(45f, 52f)
    val arm = curve(listOf(shoulder, elbow, hand), 8)
    tube(arm, 8.5f, Pal.Skin, Outline, 1.2f)
    discO(hand, 5.4f, Pal.Skin, 1.2f)

    // the hot thing
    val flame = Offset(8f, 86f)
    val wob = sin(t * 40f) * 1.2f
    val fp = Path().apply {
        moveTo(flame.x, flame.y - 14f - wob)
        cubicTo(flame.x + 9f, flame.y - 5f, flame.x + 8f, flame.y + 6f, flame.x, flame.y + 7f)
        cubicTo(flame.x - 8f, flame.y + 6f, flame.x - 9f, flame.y - 5f, flame.x, flame.y - 14f - wob)
    }
    drawPath(fp, Color(0xFFFF7A30)); drawPath(fp, Outline, style = Stroke(1.3f))
    oval(flame.plus(0f, 1.5f), 3.8f, 5.2f, Color(0xFFFFD84D))
    face(flame.plus(0f, 1.5f), 4.2f, t, surprised = 0f)
    roundRectO(Offset(8f, 95f), 16f, 5f, 2f, Color(0xFF7A5230), 0f, 1f)

    // the brain, seen through the head
    val brainAct = if (st == 2) smooth(seg(lt, 0.1f, 0.3f)) else if (st == 1) smooth(seg(lt, 0.8f, 1f)) else 0f
    brainIcon(Offset(55f, 22f), 11.5f, brainAct * (0.7f + 0.3f * sin(t * 40f)), t, mood = if (st >= 1) 0.5f * brainAct else 0f)

    // the nerve highway (hand -> arm -> spine -> brain)
    val spine = listOf(Offset(52f, 62f), Offset(54f, 46f), Offset(55f, 34f))
    val nerve = (arm.reversed() + curve(listOf(shoulder, Offset(52f, 52f)) + spine, 6))
    val nerveC = nerve
    polyline(nerveC, 3.6f, Outline)
    polyline(nerveC, 2.2f, Code.Nerve)

    // step 1: ouch!
    val ouch = stepOn(t, 0)
    if (ouch > 0.01f) {
        val k = 1f + 0.25f * sin(t * 60f)
        sparkle(hand.plus(-6f, -8f), 6f * k, Color(0xFFFF4D4D).copy(alpha = ouch))
        for (i in 0 until 3) {
            val p = Offset(14f + i * 4f, 70f - frac(t * 3f + i * 0.3f) * 10f)
            curvedArrow(listOf(p, p.plus(1.5f, -3f), p.plus(-1f, -6f)), 1f, Color(0xFFFF7A30), ouch)
        }
    }
    // step 2: message goes up
    if (st == 1) signal(nerveC, seg(lt, 0.05f, 0.85f), 2.6f)
    // step 3: brain shouts MOVE and a message goes back down
    if (st == 2) {
        val down = nerveC.reversed()
        signal(down, seg(lt, 0.15f, 0.6f), 2.6f, color = Color(0xFFFF9A3C))
        val bub = Offset(86f, 18f)
        val a = smooth(seg(lt, 0.1f, 0.25f))
        discO(bub, 9f, Color.White.copy(alpha = a), 1.2f)
        disc(Offset(76f, 21f), 1.8f, Color.White.copy(alpha = a)); disc(Offset(72f, 22f), 1.1f, Color.White.copy(alpha = a))
        line(bub.plus(0f, -5f), bub.plus(0f, 1.5f), 2.4f, Color(0xFFEF3E55).copy(alpha = a))
        disc(bub.plus(0f, 5f), 1.5f, Color(0xFFEF3E55).copy(alpha = a))
        if (pull in 0.1f..0.95f) {
            curvedArrow(listOf(Offset(18f, 70f), Offset(22f, 62f), Offset(28f, 58f)), 1.4f, Pal.Orange)
        }
    }
    spot(hand, 10f, t, alpha = stepOn(t, 0))
    spot(Offset(52f, 54f), 12f, t, alpha = stepOn(t, 1) * 0.9f)
    spot(Offset(55f, 22f), 15f, t, alpha = stepOn(t, 2))
}
