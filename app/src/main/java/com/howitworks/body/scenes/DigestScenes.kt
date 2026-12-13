package com.howitworks.body.scenes

import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.sin

private val Mush = Color(0xFFFFC37A)
private val Gut = Color(0xFFFFB0A0)
private val Cracker = Color(0xFFE6B66A)

private fun DrawScope.crumb(c: Offset, r: Float, rot: Float, color: Color = Cracker) {
    rotate(rot, c) { roundRectO(c, r * 2f, r * 1.5f, r * 0.5f, color, 0f, 0.8f) }
}

private fun DrawScope.droplet(c: Offset, r: Float, color: Color = Code.Water, alpha: Float = 1f) {
    val p = Path().apply {
        moveTo(c.x, c.y - r * 1.6f)
        cubicTo(c.x + r * 0.2f, c.y - r * 0.8f, c.x + r, c.y - r * 0.2f, c.x + r, c.y + r * 0.3f)
        cubicTo(c.x + r, c.y + r, c.x - r, c.y + r, c.x - r, c.y + r * 0.3f)
        cubicTo(c.x - r, c.y - r * 0.2f, c.x - r * 0.2f, c.y - r * 0.8f, c.x, c.y - r * 1.6f)
    }
    drawPath(p, color.copy(alpha = alpha)); drawPath(p, Outline.copy(alpha = alpha), style = Stroke(0.7f))
    disc(c.plus(-r * 0.35f, 0f), r * 0.22f, Color.White.copy(alpha = 0.7f * alpha))
}

// ------------------------------------------------------------------ mouth

internal fun DrawScope.mouthScene(t: Float) = unit {
    val st = stepIndex(t)
    val lt = stepLocal(t)
    val head = listOf(
        Offset(42f, 4f), Offset(30f, 18f), Offset(27f, 34f), Offset(12f, 50f), Offset(16f, 55f), Offset(15f, 80f),
        Offset(30f, 96f), Offset(62f, 98f), Offset(90f, 90f), Offset(98f, 50f), Offset(88f, 14f), Offset(64f, 2f),
    )
    blob(head, Color(0xFFFFE3CC), Outline, 1.5f)
    // the mouth room
    roundRectO(Offset(42f, 64f), 50f, 24f, 9f, Color(0xFFFF8A9B), 0f, 1.4f)
    // esophagus (food pipe) behind the tongue
    val pipe = listOf(Offset(62f, 62f), Offset(68f, 70f), Offset(70f, 82f), Offset(70f, 98f))
    tube(pipe, 9f, Color(0xFFFFA8A8), Outline, 1.2f)

    // jaw hinges: the bottom jaw swings open and shut while chewing
    val chew = if (st == 0) wave(lt * 3f, 1f) else if (st == 1) wave(lt * 1.5f, 1f) * 0.5f else 0.15f
    val hinge = Offset(62f, 66f)
    val food = Offset(34f, 63f)

    // upper teeth
    for (i in 0 until 5) roundRectO(Offset(22f + i * 6.4f, 56.2f), 5.2f, 6f, 1.8f, Color.White, 0f, 0.9f)
    ovalO(Offset(17f, 55f), 5f, 3.4f, Color(0xFFE5484D), 0f, 1f)

    // saliva glands squirt drops that wet the food
    val sal = stepOn(t, 1)
    ovalO(Offset(50f, 46f), 7f, 4.6f, Color(0xFF8ED8FF), -20f, 1.1f)
    disc(Offset(48f, 45f), 1.2f, Color.White)
    // lower jaw, tongue and bottom teeth
    rotate(-15f * chew, hinge) {
        blob(listOf(Offset(14f, 74f), Offset(28f, 84f), Offset(50f, 86f), Offset(66f, 80f), Offset(66f, 70f), Offset(40f, 72f)), Color(0xFFFFE3CC), Outline, 1.3f)
        val push = if (st == 2) smooth(seg(lt, 0.15f, 0.55f)) else 0f
        blob(listOf(Offset(26f, 73f), Offset(36f, 66f - 2f * push), Offset(50f, 63f - 8f * push), Offset(62f, 66f), Offset(60f, 74f), Offset(42f, 75f)), Color(0xFFFF6F91), Outline, 1.1f)
        for (i in 0 until 5) roundRectO(Offset(22f + i * 6.4f, 72f), 5.2f, 6f, 1.8f, Color.White, 0f, 0.9f)
        ovalO(Offset(18f, 74f), 5f, 3.4f, Color(0xFFE5484D), 0f, 1f)
    }
    // food: crumbs get smaller, then squash into a wet ball, then slide down the pipe
    val bites = if (st == 0) seg(lt, 0f, 0.9f) else 1f
    val ballR = 4.5f
    val gather = if (st == 0) 0f else if (st == 1) smooth(seg(lt, 0.3f, 0.9f)) else 1f
    val ballPos = when {
        st < 2 -> food.plus(0f, 1f - 3f * chew)
        else -> {
            val way = listOf(food.plus(0f, 1f), Offset(52f, 62f), Offset(64f, 66f), Offset(69f, 74f), Offset(70f, 84f), Offset(70f, 96f))
            pointOn(way, smooth(seg(lt, 0.35f, 0.95f)))
        }
    }
    val seed = listOf(Offset(-4f, -1f), Offset(3f, 1.5f), Offset(0f, -3f), Offset(-3f, 3f), Offset(4f, -2f), Offset(1f, 3f))
    if (gather < 0.99f) {
        val n = (1 + (bites * 5f).toInt()).coerceAtMost(6)
        for (i in 0 until n) {
            val p = food.plus(seed[i].x * (1f - gather) * (1f + 0.4f * chew), seed[i].y * (1f - gather) - 3f * chew)
            val r = 3.1f - 1.6f * bites * (0.5f + 0.5f * (i % 2))
            crumb(p, r.coerceAtLeast(1.2f), i * 37f + 20f * chew)
        }
    }
    if (gather > 0.01f) {
        discO(ballPos, ballR * (0.4f + 0.6f * gather), colorMix(Cracker, Mush, gather), 1f)
        oval(ballPos.plus(-1.2f, -1.4f), 1.2f, 0.8f, Color.White.copy(alpha = 0.7f * gather))
    }
    // saliva drops fall onto the food
    if (sal > 0.01f) {
        for (i in 0 until 4) {
            val u = frac(t * 5f + i / 4f)
            droplet(Offset(46f - u * 8f + i, 50f + u * 11f), 1.6f, alpha = sal * (1f - seg(u, 0.85f, 1f)))
        }
    }
    // throat muscles squeeze and the swallow lump moves down
    if (st == 2) {
        val sw = smooth(seg(lt, 0.35f, 0.95f))
        if (sw > 0.9f) arrow(Offset(80f, 82f), Offset(80f, 94f), 1.6f, Pal.Orange)
        if (sw in 0.05f..0.9f) arrow(Offset(81f, 70f), Offset(81f, 86f), 1.6f, Pal.Orange)
        if (lt in 0.1f..0.5f) curvedArrow(List(8) { i -> polar(Offset(52f, 70f), 7f, deg(200f + i * 22f)) }, 1.3f, Pal.Orange)
    }
    spot(food, 11f, t, alpha = stepOn(t, 0))
    spot(Offset(46f, 48f), 12f, t, alpha = stepOn(t, 1))
    spot(Offset(66f, 72f), 12f, t, alpha = stepOn(t, 2))
}

// ------------------------------------------------------------------ stomach

internal fun DrawScope.stomachScene(t: Float) = unit {
    val st = stepIndex(t)
    val lt = stepLocal(t)
    val sc = Offset(52f, 54f)
    val squishPhase = if (st == 1) lt * 5f * tau() else t * 6f

    // the stomach bag, squeezed by a wave that walks around it
    val squish = if (st >= 1) 1f else 0.25f
    val outline = List(36) { i ->
        val th = i / 36f * tau()
        val wob = 1f - 0.16f * squish * (0.5f + 0.5f * cos(th * 2f - squishPhase))
        val x = cos(th) * 25f * wob
        val y = sin(th) * 18f * wob
        // rotate the oval a bit to make a bean
        val rx = x * cos(0.4f) - y * sin(0.4f)
        val ry = x * sin(0.4f) + y * cos(0.4f)
        Offset(sc.x + rx, sc.y + ry + (if (rx < 0f) -3f else 0f))
    }
    // pipes
    val food = curve(listOf(Offset(28f, 2f), Offset(28f, 16f), Offset(34f, 30f), Offset(40f, 42f)), 8)
    tube(food, 8f, Color(0xFFFFA8A8), Outline, 1.2f)
    val gut = curve(listOf(Offset(74f, 68f), Offset(88f, 76f), Offset(92f, 90f)), 8)
    tube(gut, 7f, Gut, Outline, 1.2f)
    blob(outline, Color(0xFFFF9A9A), Outline, 1.6f)
    // inner lining / juice
    val juiceFill = if (st == 0) 0f else smooth(seg(if (st == 1) lt else 1f, 0f, 0.5f))
    blob(outline.map { sc.mix(it, 0.86f) }, colorMix(Color(0xFFFFD1D1), Color(0xFFE8F6A8), juiceFill * 0.8f), null)

    // food chunks tumble down the pipe and land in the stomach
    val chunks = listOf(Color(0xFF67C95A), Color(0xFFD58D4F), Color(0xFFFFD84D), Color(0xFFFF7A59))
    val down = if (st == 0) lt else 1f
    for (i in chunks.indices) {
        val local = seg(down, i * 0.14f, 0.55f + i * 0.14f)
        if (local <= 0f) continue
        val inPipe = pointOn(food, smooth(local))
        val rest = sc.plus(-8f + i * 5.5f, -4f + (i % 2) * 5f)
        val swirlAng = squishPhase * 0.6f + i * 1.6f
        val mixR = (9f + (i % 2) * 4f) * (1f - 0.6f * juiceFill)
        val swirl = if (st == 0) rest else sc.plus(cos(swirlAng) * mixR, sin(swirlAng) * mixR * 0.7f)
        val settled = if (local > 0.99f) 1f else 0f
        val p = if (settled > 0f) swirl else inPipe
        val size = (4.2f * (1f - 0.65f * juiceFill)).coerceAtLeast(1.5f)
        val col = colorMix(chunks[i], Mush, juiceFill)
        crumb(p, size, i * 50f + t * 200f * st, col)
    }
    // acid juice drips from the wall
    val acid = if (st == 1) 1f else if (st == 2) 0f else 0f
    if (acid > 0f) for (i in 0 until 6) {
        val th = i / 6f * tau() + 0.4f
        val base = sc.plus(cos(th) * 20f, sin(th) * 14f)
        val u = frac(t * 6f + i * 0.31f)
        droplet(base.mix(sc, u * 0.5f), 1.5f, Code.Acid, acid * (1f - u))
    }
    // mushy swirl once the food is mixed
    if (st >= 1) {
        val mixed = if (st == 1) smooth(seg(lt, 0.5f, 1f)) else 1f
        for (i in 0 until 7) {
            val a = squishPhase * 0.5f + i * 0.9f
            disc(sc.plus(cos(a) * (6f + i), sin(a) * (4f + i * 0.6f)), 2.2f, Mush.copy(alpha = 0.7f * mixed))
        }
    }
    // squeeze arrows
    if (st == 1) for (i in 0 until 3) {
        val th = squishPhase + i * 2.1f
        val p = sc.plus(cos(th) * 29f, sin(th) * 22f)
        arrow(p, p.mix(sc, 0.3f), 1.5f, Pal.Orange)
    }
    // door at the bottom (pylorus) lets mush out a bit at a time
    val open = if (st == 2) bump(frac(lt * 3f), 0f, 0.7f) else 0f
    val gate = Offset(74f, 68f)
    line(gate.plus(-4f, -4f), gate.plus(2f + 4f * open, -6f - 3f * open), 2.6f, Outline); line(gate.plus(-4f, -4f), gate.plus(2f + 4f * open, -6f - 3f * open), 1.6f, Color(0xFFFFE9A0))
    line(gate.plus(-4f, 6f), gate.plus(2f + 4f * open, 8f + 3f * open), 2.6f, Outline); line(gate.plus(-4f, 6f), gate.plus(2f + 4f * open, 8f + 3f * open), 1.6f, Color(0xFFFFE9A0))
    if (st == 2) {
        beads(gut, t, 4, 2.3f, 0.6f) { Mush }
        for (i in 0 until 3) {
            val u = frac(t * 2f + i / 3f)
            val p = sc.plus(8f, 6f).mix(gate, u)
            discO(p, 2.2f, Mush, 0.8f)
        }
        chevrons(gut, t, 2, 1.7f, Color(0xFFD9662A), speed = 0.8f)
    }
    spot(Offset(34f, 28f), 9f, t, alpha = stepOn(t, 0))
    spot(sc, 28f, t, alpha = stepOn(t, 1))
    spot(gate, 8f, t, alpha = stepOn(t, 2))
}

// ------------------------------------------------------------------ intestines

internal fun DrawScope.intestinesScene(t: Float) = unit {
    val st = stepIndex(t)
    val lt = stepLocal(t)

    // the big tube around the outside
    val large = curve(listOf(Offset(80f, 82f), Offset(86f, 60f), Offset(86f, 30f), Offset(70f, 20f), Offset(30f, 20f), Offset(14f, 30f), Offset(14f, 60f), Offset(20f, 84f)), 8)
    tube(large, 9f, Color(0xFFF2988A), Outline, 1.3f)
    // the long squiggly small tube
    val rows = 5
    val pts = ArrayList<Offset>()
    for (r in 0 until rows) {
        val y = 34f + r * 11f
        val l = Offset(28f, y); val rr = Offset(72f, y)
        val a = if (r % 2 == 0) l else rr
        val b = if (r % 2 == 0) rr else l
        pts += a; pts += b
    }
    val small = curve(pts, 10)
    tube(small, 6.2f, Gut, Outline, 1.2f)
    // the food mush wiggles along, squeezed by wavy muscles
    val travel = 0.5f * st + (if (st == 0) 0.5f * lt else 0f)
    for (i in 0 until 14) {
        val u = frac(i / 14f + t * 0.18f)
        discO(pointOn(small, u), 2.3f, Color(0xFFFFB02E), 0.8f)
    }
    chevrons(small, t, 6, 1.5f, Color(0xFFD9662A), alpha = stepOn(t, 0), speed = 0.18f)
    // wiggle squeeze marks
    val mark = frac(t * 3f)
    for (i in 0 until 6) {
        val u = frac(i / 6f + t * 0.5f)
        val p = pointOn(small, u)
        val a = angleOn(small, u) + PI.toFloat() / 2f
        val w = 4.8f
        line(p.plus(cos(a) * w, sin(a) * w), p.plus(-cos(a) * w, -sin(a) * w), 1f, Outline.copy(alpha = 0.35f * stepOn(t, 0)))
    }

    // step 2: zoom in on the wall, where fingers (villi) grab the good stuff and pass it to blood
    val z = stepOn(t, 1)
    if (z > 0.01f) {
        val wc = Offset(50f, 52f)
        spot(Offset(50f, 56f), 6f, t, alpha = z)
        magnify(wc, 33f * (0.6f + 0.4f * z), Color(0xFFE0705A), z) {
            drawRect(Color(0xFFFFE9E3), Offset(0f, 0f), Size(100f, 100f))
            // inside of the tube is on top, wall at the bottom
            drawRect(Mush.copy(alpha = 0.5f), Offset(0f, 20f), Size(100f, 38f))
            for (i in 0 until 5) {
                val x = 26f + i * 12f
                val sway = sin(t * 10f + i) * 0.8f
                val finger = curve(listOf(Offset(x, 82f), Offset(x + sway, 66f), Offset(x + sway * 1.5f, 50f)), 5)
                tube(finger, 8f, Color(0xFFFFB0A0), Outline, 1.1f)
                val vein = listOf(Offset(x, 82f), Offset(x + sway, 66f), Offset(x + sway * 1.4f, 56f))
                polyline(vein, 2.4f, Color(0xFFFF6F7D))
                // good stuff hops into the finger
                val u = frac(t * 2.2f + i * 0.21f)
                val from = Offset(x + (if (i % 2 == 0) -5f else 5f), 36f)
                val to = Offset(x + sway * 1.4f, 58f)
                val p = from.mix(to, smooth(u))
                val colr = listOf(Color(0xFF67C95A), Color(0xFFFFD84D), Color(0xFFFF7A59))[i % 3]
                discO(p, 2.1f, colr.copy(alpha = 1f - seg(u, 0.9f, 1f)), 0.8f)
            }
            // blood stream at the bottom carries it off
            val stream = listOf(Offset(14f, 86f), Offset(86f, 86f))
            tube(stream, 7f, Color(0xFFFFA3AE), Outline, 1.1f)
            beads(stream, t, 8, 2f, 0.4f) { Code.BloodRich }
            chevrons(stream, t, 2, 1.8f, Color(0xFFB4172E), speed = 0.5f)
        }
    }
    // step 3: blood takes the good stuff to the whole body
    val body = stepOn(t, 2)
    if (body > 0.01f) {
        val vessel = curve(listOf(Offset(72f, 58f), Offset(88f, 52f), Offset(90f, 34f), Offset(88f, 16f)), 8)
        tube(vessel, 3.8f, Color(0xFFFF8A95), Outline, 0.9f)
        beads(vessel, t, 6, 1.9f, 0.45f) { u -> if (u < 0.15f) Mush else Code.BloodRich }
        val cell = Offset(86f, 10f)
        discO(cell, 7.5f, Color(0xFFFFD2A8), 1.2f)
        face(cell, 7.5f, t, open = 0.6f, surprised = 0.2f)
        for (i in 0 until 4) {
            val a = i * 1.57f + t * 6f
            sparkle(polar(cell, 11f, a), 2.4f, Color(0xFFFFE347))
        }
        spot(Offset(88f, 34f), 10f, t, alpha = body)
        spot(cell, 12f, t, alpha = body * 0.8f)
    }
    spot(Offset(50f, 52f), 30f, t, alpha = stepOn(t, 0) * 0.6f)
}
