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
import androidx.compose.ui.graphics.drawscope.clipPath
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.ui.graphics.drawscope.withTransform
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.sin

private val Mush = Color(0xFFFFB45E)
private val Gut = Color(0xFFFFB0A0)
private val Cracker = Color(0xFFE6B66A)
private val Cookie = Color(0xFFE9B461)
private val Peach = Color(0xFFFFDCC2)

private fun DrawScope.crumb(c: Offset, r: Float, rot: Float, color: Color = Cracker, alpha: Float = 1f) {
    rotate(rot, c) { roundRectO(c, r * 2f, r * 1.6f, r * 0.55f, color.copy(alpha = alpha), 0f, 0.8f) }
}

private fun DrawScope.droplet(c: Offset, r: Float, color: Color = Code.Water, alpha: Float = 1f, stretch: Float = 1f) {
    val p = Path().apply {
        moveTo(c.x, c.y - r * 1.7f * stretch)
        cubicTo(c.x + r * 0.2f, c.y - r * 0.8f, c.x + r, c.y - r * 0.2f, c.x + r, c.y + r * 0.35f)
        cubicTo(c.x + r, c.y + r * 1.05f, c.x - r, c.y + r * 1.05f, c.x - r, c.y + r * 0.35f)
        cubicTo(c.x - r, c.y - r * 0.2f, c.x - r * 0.2f, c.y - r * 0.8f, c.x, c.y - r * 1.7f * stretch)
    }
    drawPath(p, color.copy(alpha = alpha)); drawPath(p, Outline.copy(alpha = alpha), style = Stroke(0.7f, join = StrokeJoin.Round))
    disc(c.plus(-r * 0.35f, 0f), r * 0.24f, Color.White.copy(alpha = 0.8f * alpha))
}

private fun DrawScope.tooth(c: Offset, w: Float, h: Float) = roundRectO(c, w, h, w * 0.32f, Color(0xFFFFFFFF), 0f, 0.9f)

private fun DrawScope.chocoCookie(c: Offset, r: Float, t: Float, alpha: Float = 1f) {
    discO(c, r, Cookie.copy(alpha = alpha), 1.1f)
    for ((dx, dy) in listOf(-0.5f to -0.55f, 0.55f to -0.4f, 0.1f to 0.62f, -0.62f to 0.3f, 0.6f to 0.35f)) disc(c.plus(dx * r, dy * r), r * 0.13f, Color(0xFF6B4226).copy(alpha = alpha))
    val m = r * 0.9f
    for (s in listOf(-1f, 1f)) { disc(c.plus(s * m * 0.28f, -m * 0.08f), m * 0.12f, Pal.Ink.copy(alpha = alpha)) }
    drawPath(Path().apply { moveTo(c.x - m * 0.22f, c.y + m * 0.16f); quadraticTo(c.x, c.y + m * 0.45f, c.x + m * 0.22f, c.y + m * 0.16f) }, Pal.Ink.copy(alpha = alpha), style = Stroke(r * 0.07f, cap = StrokeCap.Round))
}

// ------------------------------------------------------------------ mouth

internal fun DrawScope.mouthScene(t: Float) = unit {
    val st = stepIndex(t)
    val lt = stepLocal(t)
    val hinge = Offset(82f, 58f)

    // how wide the mouth is open (0 shut .. 1 wide)
    val open = when (st) {
        0 -> keys(lt, 0f to 0.2f, 0.16f to 1f, 0.3f to 1f, 0.38f to 0f, 0.52f to 0.7f, 0.64f to 0f, 0.78f to 0.55f, 0.9f to 0f, 1f to 0.2f)
        1 -> 0.14f + 0.2f * wave(lt, 3f)
        else -> keys(lt, 0f to 0.2f, 0.25f to 0.5f, 0.55f to 0.2f, 1f to 0.1f)
    }
    val jawAngle = -17f * open
    fun jaw(p: Offset): Offset {
        val a = deg(jawAngle)
        val d = p - hinge
        return Offset(hinge.x + d.x * cos(a) - d.y * sin(a), hinge.y + d.x * sin(a) + d.y * cos(a))
    }

    stage(t, Focus(Offset(42f, 52f), 1.3f), Focus(Offset(50f, 46f), 1.35f), Focus(Offset(66f, 68f), 1.2f)) {
        // the face (a cutaway), with a friendly eye and nose
        blob(listOf(Offset(8f, 20f), Offset(30f, 10f), Offset(70f, 8f), Offset(94f, 26f), Offset(99f, 60f), Offset(92f, 92f), Offset(60f, 100f), Offset(20f, 94f), Offset(4f, 70f), Offset(2f, 40f)), Peach, Outline, 1.6f)
        ovalO(Offset(5f, 30f), 7f, 5.5f, Color(0xFFFFC9A8), 0f, 1.2f)
        ovalO(Offset(38f, 19f), 6.2f, 5f, Color.White, 0f, 1.1f)
        disc(Offset(38f + 1f, 19.5f), 2.6f, Pal.Ink); disc(Offset(38.8f, 18.6f), 0.8f, Color.White)
        drawPath(Path().apply { moveTo(31f, 13f); quadraticTo(38f, 9f, 45f, 13f) }, Outline, style = Stroke(1.2f, cap = StrokeCap.Round))

        // the inside of the mouth
        blob(listOf(Offset(13f, 46f), Offset(30f, 40f), Offset(60f, 38f), Offset(80f, 42f), Offset(88f, 56f), Offset(86f, 74f), Offset(60f, 84f), Offset(28f, 80f), Offset(12f, 66f)), Color(0xFFCB3D5C), Outline, 1.4f)
        // the food pipe (throat)
        val throat = listOf(Offset(78f, 56f), Offset(85f, 64f), Offset(88f, 78f), Offset(88f, 106f))
        pipe(throat, 10f, Color(0xFFFFA0A8), Outline, 1.2f)

        // lower jaw, tongue and bottom teeth swing open and shut
        val push = if (st == 2) inStep(t, 2, 0.12f, 0.45f) * (1f - inStep(t, 2, 0.75f, 1f)) else 0f
        rotate(jawAngle, hinge) {
            blob(listOf(Offset(8f, 62f), Offset(30f, 66f), Offset(60f, 66f), Offset(88f, 62f), Offset(90f, 82f), Offset(60f, 96f), Offset(26f, 92f), Offset(6f, 80f)), Peach, Outline, 1.4f)
            // tongue: its back rises and pushes when swallowing
            val tongue = listOf(Offset(18f, 63f), Offset(34f, 56f - 1f * push), Offset(54f, 53f - 7f * push), Offset(72f, 55f - 11f * push), Offset(80f, 64f), Offset(56f, 68f), Offset(30f, 68f))
            blob(tongue, Color(0xFFFF6F91), Outline, 1.2f)
            drawPath(Path().apply { moveTo(26f, 62f); quadraticTo(48f, 58f - 5f * push, 66f, 60f - 7f * push) }, Color(0xFFE0507A), style = Stroke(0.9f, cap = StrokeCap.Round))
            for (i in 0 until 6) tooth(Offset(24f + i * 8.6f, 55.5f), 7.4f, 8.6f)
            ovalO(Offset(10f, 66f), 6.5f, 4f, Color(0xFFE23E4C), 0f, 1.1f)
        }
        // upper gum, teeth and lip stay still
        roundRectO(Offset(46f, 39.5f), 60f, 7f, 3.4f, Color(0xFFFF8FA3), 0f, 1.1f)
        for (i in 0 until 6) tooth(Offset(24f + i * 8.6f, 44.5f), 7.4f, 8.6f)
        ovalO(Offset(10f, 44f), 6.5f, 4f, Color(0xFFE23E4C), 0f, 1.1f)

        // salivary gland: a happy blue bean that squirts when food needs to get wet
        val squirt = during(t, 1, 0.05f, 0.95f)
        val gl = Offset(64f, 27f)
        scale(thump(frac(t * 9f) * squirt, 0.12f), gl) { ovalO(gl, 8.5f, 5.6f, Color(0xFF6FC8FF), -12f, 1.1f); buddy(gl, 4.2f, Color(0xFF8ED8FF), t, mood = squirt, outline = false) }

        // ---- the food ----
        val foodHome = Offset(42f, 50f)
        val chewShift = jaw(Offset(42f, 53f)).y - 53f
        val gather = if (st == 0) 0f else if (st == 1) ease(seg(lt, 0.3f, 0.92f)) else 1f
        val wet = if (st == 0) 0f else if (st == 1) ease(seg(lt, 0.1f, 0.8f)) else 1f
        val seeds = listOf(Offset(-8f, 1f), Offset(7f, -1f), Offset(0f, -3f), Offset(-4f, 3f), Offset(5f, 3f), Offset(-10f, -2f), Offset(10f, 2f), Offset(2f, 4f))
        if (st == 0) {
            val cx = keys(lt, 0f to -8f, 0.16f to 40f, 0.34f to 40f)
            val r = keys(lt, 0.34f to 8.6f, 0.4f to 5.6f, 0.64f to 5.6f, 0.72f to 0f)
            if (lt < 0.38f) chocoCookie(Offset(cx, 50f + chewShift * 0.3f), 8.6f, t)
            else if (r > 0.3f) chocoCookie(foodHome.plus(0f, chewShift * 0.6f), r, t)
            val nCrumbs = when { lt < 0.38f -> 0; lt < 0.66f -> 4; else -> 8 }
            val cr = if (lt < 0.66f) 2.8f else 1.9f
            for (i in 0 until nCrumbs) crumb(foodHome.plus(seeds[i].x * 0.9f, seeds[i].y + chewShift * 0.8f - 1f), cr, i * 41f)
            crunch(Offset(40f, 46f), 11f, seg(lt, 0.34f, 0.5f)); crunch(Offset(44f, 46f), 11f, seg(lt, 0.62f, 0.78f)); crunch(Offset(38f, 47f), 10f, seg(lt, 0.86f, 1f))
        } else if (st == 1) {
            for (i in 0 until 8) {
                val p = foodHome.plus(seeds[i].x * (1f - gather), seeds[i].y * (1f - gather) + chewShift * 0.7f - 1f)
                if (gather < 0.97f) crumb(p, 1.9f * (1f - 0.4f * gather), i * 41f, colorMix(Cracker, Mush, wet))
            }
            if (gather > 0.05f) discO(foodHome.plus(0f, chewShift * 0.7f - 1f), 2f + 3.6f * gather, colorMix(Cracker, Mush, wet), 1f)
            // a few drops tumble down onto the food
            for (i in 0 until 5) {
                val u = frac(t * 7f + i / 5f)
                val d = Offset(49f - 5f * (i % 3) + u * 2f, 46f + u * 5f)
                droplet(d, 1.6f, alpha = squirt * (1f - seg(u, 0.8f, 1f)), stretch = 1.3f)
            }
        } else {
            val way = listOf(foodHome.plus(0f, 2f), Offset(56f, 52f), Offset(72f, 54f), Offset(82f, 62f), Offset(87f, 76f), Offset(88f, 100f))
            val u = ease(seg(lt, 0.2f, 0.95f))
            val p = pointOn(way, u)
            val inPipe = seg(u, 0.55f, 0.7f)
            val sx = 1f - 0.18f * inPipe; val sy = 1f + 0.3f * inPipe
            scale(sx, sy, p) { discO(p, 5.6f, Mush, 1f) }
            oval(p.plus(-1.8f, -2f), 1.5f, 1f, Color.White.copy(alpha = 0.7f))
            // squeezing pads of the throat muscle
            if (u > 0.55f && u < 0.97f) {
                arrow(p.plus(-10f, -2f), p.plus(-6f, -2f), 1.5f, Pal.Orange); arrow(p.plus(10f, -2f), p.plus(6f, -2f), 1.5f, Pal.Orange)
            }
            if (u in 0.02f..0.5f) curvedArrow(List(8) { i -> polar(Offset(52f, 56f), 12f, deg(210f + i * 14f)) }, 1.5f, Pal.Orange)
        }
        // spotlight on what is happening in each step
    }
}

// ------------------------------------------------------------------ stomach

private fun closedRing(pts: List<Offset>, per: Int = 8): List<Offset> {
    val c = curve(pts + pts.first() + pts[1], per)
    return c.subList(per, c.size - per)
}

internal fun DrawScope.stomachScene(t: Float) = unit {
    val st = stepIndex(t)
    val lt = stepLocal(t)
    val base = closedRing(listOf(Offset(30f, 28f), Offset(48f, 22f), Offset(68f, 30f), Offset(82f, 50f), Offset(80f, 72f), Offset(62f, 82f), Offset(42f, 78f), Offset(26f, 62f), Offset(22f, 42f)))
    val centre = Offset(52f, 54f)

    // how much the walls are squeezing: a ripple walks around the stomach
    val churning = if (st == 1) ease(seg(lt, 0.04f, 0.2f)) * (1f - ease(seg(lt, 0.92f, 1f))) else if (st == 2) 0.5f * (1f - ease(seg(lt, 0.7f, 1f))) else 0f
    val ripplePos = frac(t * 9f)
    val stretch = when (st) { 0 -> 1f + 0.06f * ease(seg(lt, 0.2f, 1f)); 1 -> 1.06f; else -> 1.06f - 0.12f * ease(seg(lt, 0.2f, 0.95f)) }
    val ring = squeezeWave(base.map { centre.mix(it, stretch) }, centre, ripplePos, 0.13f * churning, 0.1f)

    // how much of the food has been broken down
    val broken = when (st) { 0 -> 0f; 1 -> ease(seg(lt, 0.12f, 0.88f)); else -> 1f }

    stage(t, Focus(Offset(48f, 48f), 1.05f), Focus(Offset(52f, 54f), 1.05f), Focus(Offset(56f, 58f), 1.02f)) {
        // pipes: food pipe in, gut out
        val food = curve(listOf(Offset(22f, -6f), Offset(26f, 8f), Offset(31f, 22f), Offset(36f, 32f)), 8)
        val gut = curve(listOf(Offset(76f, 74f), Offset(88f, 78f), Offset(94f, 90f), Offset(94f, 108f)), 8)
        pipe(food, 9.5f, Color(0xFFFFA0A8), Outline, 1.2f)
        pipe(gut, 7.5f, Gut, Outline, 1.2f)

        // wall of the stomach, then the soft inside (turns from pink to yellowy acid soup to orange mush)
        shadowUnder(Offset(52f, 86f), 26f, 3f)
        fillPath(ring, Color(0xFFFF8E9E), Outline, 1.7f)
        val inside = ring.map { centre.mix(it, 0.84f) }
        val soup = colorMix(colorMix(Color(0xFFFFE3E6), Color(0xFFEAF5A0), ease(seg(broken, 0f, 0.35f))), Color(0xFFFFC47A), ease(seg(broken, 0.5f, 1f)))
        fillPath(inside, soup, null)
        // wrinkles of the stomach lining
        val wr = Color(0xFFFF8E9E).copy(alpha = 0.55f)
        for (k in 0 until 4) {
            val y = 38f + k * 10f
            drawPath(Path().apply { moveTo(34f + k * 2f, y); quadraticTo(52f, y - 6f + 3f * sin(t * 9f + k.toFloat()), 70f - k * 2f, y + 2f) }, wr, style = Stroke(0.9f, cap = StrokeCap.Round))
        }
        // glossy highlight
        drawPath(Path().apply { moveTo(34f, 36f); quadraticTo(26f, 46f, 31f, 60f) }, Color.White.copy(alpha = 0.7f), style = Stroke(1.8f, cap = StrokeCap.Round))

        // squeeze arrows follow the ripple
        if (churning > 0.05f) {
            val idx = (ripplePos * ring.size).toInt().coerceIn(0, ring.size - 1)
            val p = ring[idx]
            val out = (p - centre); val len = out.getDistance().coerceAtLeast(1f)
            val n = Offset(out.x / len, out.y / len)
            arrow(p + n * 9f, p + n * 2.5f, 1.6f, Pal.Orange, churning)
        }

        // food bits slide down the pipe and plop in, one after another
        val bits = listOf(
            Triple(Color(0xFFE8A85B), Offset(42f, 50f), 0f),   // bread
            Triple(Color(0xFFFF8A3D), Offset(57f, 46f), 0f),   // carrot
            Triple(Color(0xFFEF4B4B), Offset(52f, 62f), 0f),   // apple
            Triple(Color(0xFF5BC76B), Offset(64f, 58f), 0f),   // broccoli
        )
        val sizes = listOf(Offset(12f, 9.5f), Offset(13f, 7.5f), Offset(10f, 10f), Offset(10.5f, 9.5f))
        val pathIn = food + listOf(Offset(40f, 40f))
        for ((i, b) in bits.withIndex()) {
            val enter = 0.03f + i * 0.21f
            val u = if (st == 0) ease(seg(lt, enter, enter + 0.2f)) else 1f
            if (st == 0 && lt < enter) continue
            val travel = pointOn(pathIn, u * 0.999f)
            val landed = seg(u, 0.55f, 1f)
            val pos = if (u < 1f) travel.mix(b.second, ease(landed)) else b.second
            val squash = if (u in 0.9f..1f) 1f + 0.2f * sin((u - 0.9f) * 10f * PI.toFloat()) else 1f
            val shrink = 1f - 0.92f * broken
            if (shrink < 0.08f) continue
            val wob = if (st == 1) sin(t * 30f + i) * 1.2f * churning else 0f
            val tumble = if (u < 1f) u * 200f else 0f
            scale(squash, 1f / squash, pos) {
                foodBit(pos.plus(wob, 0f), sizes[i].x * shrink, sizes[i].y * shrink, b.first, t, rot = tumble + wob * 4f, mood = if (st == 0) 1f else 0f)
            }
        }
        // the door at the top opens as food drops in
        val door = if (st == 0) bump(lt, 0.02f, 0.9f) * 0.5f + 0.2f else 0f
        line(Offset(31f, 31f), Offset(31f + 4f * (1f - door), 31f + 4f * door), 2.4f, Outline); line(Offset(31f, 31f), Offset(31f + 4f * (1f - door), 31f + 4f * door), 1.4f, Color(0xFFFFE9A0))

        // acid helpers: grumpy-cute green drops squirt out of the wall and fizz the food away
        if (st == 1) {
            val show = during(t, 1, 0.02f, 0.98f)
            for (i in 0 until 9) {
                val u = frac(lt * 3.2f + i / 9f)
                val ang = deg(i * 40f + 15f)
                val from = centre.mix(polar(centre, 26f, ang), 0.95f)
                val to = bits[i % 4].second
                val p = from.mix(to, ease(u))
                buddy(p, 2.3f, Code.Acid, t + i, mood = 0f, alpha = show * (1f - seg(u, 0.88f, 1f)))
                if (u > 0.75f) sparkle(to.plus((i % 3 - 1) * 2f, -3f), 2.4f * (1f - u) * 4f, Color.White.copy(alpha = show))
            }
            // bubbles of fizz
            for (i in 0 until 6) {
                val u = frac(t * 6f + i * 0.37f)
                val p = Offset(40f + (i * 7f) % 26f + 4f, 70f - u * 28f)
                ovalStroke(p, 1.3f + u, 1.3f + u, Color.White.copy(alpha = (1f - u) * show), 0.6f)
            }
        }

        // mush swirls and the exit gate (pylorus) that opens a little at a time
        val gateOpen = if (st == 2) bump(frac(lt * 3f), 0.1f, 0.8f) else 0f
        val g = Offset(79f, 74f)
        line(g.plus(0f, -4.5f), g.plus(-3f + 7f * gateOpen, -4.5f - 3f * gateOpen), 2.6f, Outline); line(g.plus(0f, -4.5f), g.plus(-3f + 7f * gateOpen, -4.5f - 3f * gateOpen), 1.5f, Color(0xFFFFE9A0))
        line(g.plus(0f, 4.5f), g.plus(-3f + 7f * gateOpen, 4.5f + 3f * gateOpen), 2.6f, Outline); line(g.plus(0f, 4.5f), g.plus(-3f + 7f * gateOpen, 4.5f + 3f * gateOpen), 1.5f, Color(0xFFFFE9A0))
        if (st == 2) {
            for (pulse in 0 until 3) {
                val u = seg(frac(lt * 3f + 0f) + (if (pulse == 0) 0f else 0f), 0f, 1f)
                val phase = (lt * 3f - pulse)
                if (phase in 0f..1f) for (k in 0 until 3) {
                    val uu = ease(seg(phase, 0.1f + k * 0.05f, 0.95f))
                    val p = pointOn(listOf(Offset(66f, 72f)) + gut, uu * 0.9f)
                    buddy(p, 2.5f, Mush, t + k, mood = 1f, alpha = 1f - seg(uu, 0.92f, 1f))
                }
            }
            arrow(Offset(58f, 58f), Offset(70f, 70f), 1.8f, Pal.Orange, stepOn(t, 2))
        }
        // bubbles of mush drift in the soup once it is mixed
        if (broken > 0.5f) for (i in 0 until 7) {
            val u = frac(t * 3f + i * 0.31f)
            discO(Offset(40f + (i * 9f) % 36f, 68f - u * 26f), 1.2f + 1.4f * (i % 3) * 0.4f, Color(0xFFFFE0A8).copy(alpha = 0.9f * (1f - u)), 0.5f)
        }
    }
}

// ------------------------------------------------------------------ intestines

private fun DrawScope.waveTube(pts: List<Offset>, w: Float, fill: Color, wave: Float, amp: Float, outlineW: Float = 1.1f) {
    val n = pts.size
    for (pass in 0..1) {
        for (i in 0 until n - 1) {
            val u = i / (n - 1).toFloat()
            var d = kotlin.math.abs(frac(u * 6f - wave) - 0.5f) * 2f
            val squeeze = 1f - amp * (1f - ease(d))
            val ww = w * squeeze
            if (pass == 0) line(pts[i], pts[i + 1], ww + outlineW * 2f, Outline) else line(pts[i], pts[i + 1], ww, fill)
        }
    }
}

internal fun DrawScope.intestinesScene(t: Float) = unit {
    val st = stepIndex(t)
    val lt = stepLocal(t)

    // large intestine: a thick frame around the belly
    val large = curve(listOf(Offset(78f, 90f), Offset(90f, 72f), Offset(90f, 34f), Offset(76f, 14f), Offset(50f, 11f), Offset(24f, 14f), Offset(10f, 34f), Offset(10f, 72f), Offset(22f, 92f), Offset(40f, 102f)), 8)
    // small intestine: a long tube folded back and forth
    val small = curve(listOf(
        Offset(20f, -6f), Offset(24f, 14f), Offset(30f, 28f), Offset(70f, 28f), Offset(74f, 36f), Offset(66f, 42f), Offset(28f, 42f), Offset(24f, 50f), Offset(30f, 56f),
        Offset(70f, 56f), Offset(75f, 64f), Offset(68f, 70f), Offset(28f, 70f), Offset(24f, 78f), Offset(30f, 84f), Offset(68f, 84f), Offset(76f, 88f),
    ), 8)

    val farView = 1f - (if (st == 1) ease(seg(lt, 0f, 0.25f)) else if (st == 2) 1f - ease(seg(lt, 0.8f, 1f)) else 0f)

    // the whole belly view
    run {
        val pulse = t * 10f
        waveTube(large, 11f, Color(0xFFF2A092), pulse * 0.2f, 0.06f, 1.2f)
        // soft highlight on the big tube
        polyline(large.map { it.plus(-2.5f, -2.5f) }, 1.8f, Color.White.copy(alpha = 0.35f))
        waveTube(small, 7.6f, Color(0xFFFFB9A8), t * 12f, 0.28f)
        polyline(small.map { it.plus(-1.2f, -1.4f) }, 1.4f, Color.White.copy(alpha = 0.55f))
        // mush buddies travel the whole way, turning brown in the large intestine
        val full = small + large
        val total = lengthOfPath(full)
        val sSmall = lengthOfPath(small) / total
        val n = 14
        for (i in 0 until n) {
            val u = frac(i / n.toFloat() + t * 0.9f)
            val p = pointOn(full, u)
            val a = angleOn(full, u)
            val brown = ease(seg(u, sSmall, sSmall + 0.08f))
            val col = colorMix(Mush, Color(0xFF9B6B43), brown)
            val r = if (u < sSmall) 3.1f else 3.6f
            val edge = minOf(seg(u, 0f, 0.03f), 1f - seg(u, 0.97f, 1f))
            if (u < sSmall && u > 0f) buddy(p, r, col, t + i * 0.3f, mood = 1f, look = Offset(cos(a), sin(a)), alpha = edge * farView)
            else discO(p, r, col.copy(alpha = farView), 0.9f)
        }
        // squeezing arrows (muscle waves) pointing along the pipe
        val wv = frac(t * 2f)
        val pa = pointOn(small, wv)
        if (st == 0) chevrons(small.take(small.size / 2), t, 5, 2f, Color(0xFFFFFFFF), alpha = 0.9f, speed = 0.6f)
    }

    // steps 2 and 3 live in a big window: tiny fingers (villi) grab the good stuff, then blood carries it away
    val win = if (st == 1) ease(seg(lt, 0f, 0.22f)) else if (st == 2) 1f - ease(seg(lt, 0.92f, 1f)) else 0f
    if (win > 0.01f) {
        val from = Offset(50f, 56f)
        val c = from.mix(Offset(50f, 52f), win)
        val r = lerpF(6f, 47f, win)
        magnify(c, r, Color(0xFFEA7C6B), 1f) {
            backdrop(Color(0xFFFFF3E3), Color(0xFFFFE0D0), 0f, 0f, 100f, 100f, 0f)
            val pan = if (st == 2) ease(seg(lt, 0.05f, 0.35f)) * 46f else 0f
            withTranslate(0f, -pan) {
                // the inside of the tube: warm mush
                drawRect(Brush.verticalGradient(listOf(Color(0xFFFFD79A), Color(0xFFFFBE70)), 0f, 48f), Offset(0f, 0f), Size(100f, 48f))
                // swirly mush bubbles
                for (i in 0 until 6) discO(Offset(12f + i * 15f, 16f + 5f * sin(t * 12f + i)), 3.2f, Color(0xFFFFE5B4), 0.7f)
                // wall under the fingers, and a blood vessel running through it
                roundRectO(Offset(50f, 72f), 120f, 40f, 8f, Color(0xFFFFB0A6), 0f, 1.3f)
                val vessel = listOf(Offset(-10f, 78f), Offset(70f, 78f), Offset(88f, 84f), Offset(88f, 100f), Offset(80f, 120f))
                pipe(vessel, 8.5f, Color(0xFFFF8E9C), Outline, 1.2f)
                // the villi: wiggly fingers with a little blood loop inside each
                for (i in 0 until 5) {
                    val x = 18f + i * 16f
                    val sway = 1.6f * sin(t * 10f + i * 1.3f)
                    val finger = listOf(Offset(x - 5.5f, 54f), Offset(x - 5.5f + sway * 0.4f, 44f), Offset(x - 4f + sway, 34f), Offset(x + sway * 1.2f, 31f), Offset(x + 4f + sway, 34f), Offset(x + 5.5f + sway * 0.4f, 44f), Offset(x + 5.5f, 54f))
                    fillPath(finger.let { f -> curve(f, 6) }, Color(0xFFFFA39A), Outline, 1.1f)
                    val loop = listOf(Offset(x - 2f, 70f), Offset(x - 2f + sway * 0.3f, 48f), Offset(x + sway * 0.9f, 37f), Offset(x + 2f + sway * 0.3f, 48f), Offset(x + 2f, 70f))
                    pipe(curve(loop, 6), 2.6f, Color(0xFFFF6F82), Outline, 0.5f)
                    // yellow nutrient buddies float in, ride down the finger and join the blood
                    for (k in 0 until 2) {
                        val u = frac(t * 1.4f + i * 0.21f + k * 0.5f)
                        val path = listOf(Offset(x + 9f * (if (k == 0) -1 else 1), 14f), Offset(x + sway, 32f), Offset(x + sway * 0.6f, 44f), Offset(x, 60f), Offset(x, 78f), Offset(62f, 78f))
                        val p = pointOn(path, ease(u))
                        buddy(p, 2.6f, Color(0xFFFFD03B), t + i + k, mood = 1f, alpha = 1f - seg(u, 0.9f, 1f))
                    }
                }
                // blood carries the goodies: red cells with golden cargo flow to a happy body cell
                val flow = pointsOfVessel(vessel)
                buddyStream(flow, t, 6, 3.4f, 0.28f, mood = 1f) { Code.BloodRich }
                val bodyC = Offset(80f, 122f)
                val happy = during(t, 2, 0.25f, 1f)
                val hop = -3f * sin(frac(t * 5f) * PI.toFloat()) * happy
                buddy(bodyC.plus(0f, hop), 10f, Color(0xFFFFD2A8), t, mood = happy)
                twinkles(bodyC.plus(0f, hop), 14f, t, happy, 5, 2.8f)
                // energy: little gold stars fly out
                for (k in 0 until 3) {
                    val u = frac(t * 2f + k / 3f)
                    val q = Offset(88f, 100f).mix(bodyC.plus(0f, -8f), ease(u))
                    sparkle(q, 2.6f * (1f - seg(u, 0.85f, 1f)), Color(0xFFFFD03B).copy(alpha = happy))
                }
            }
        }
    }
}

private fun pointsOfVessel(v: List<Offset>) = curve(v, 8)

private fun lengthOfPath(p: List<Offset>): Float { var l = 0f; for (i in 0 until p.size - 1) l += dist(p[i], p[i + 1]); return l }

private inline fun DrawScope.withTranslate(dx: Float, dy: Float, crossinline block: DrawScope.() -> Unit) =
    withTransform({ translate(dx, dy) }) { block() }
