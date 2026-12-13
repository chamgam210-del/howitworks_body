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

private fun lengthTo(pts: List<Offset>, index: Int): Float {
    var l = 0f
    for (i in 0 until index.coerceAtMost(pts.size - 1)) l += dist(pts[i], pts[i + 1])
    return l
}

private val AirPipe = Color(0xFFD9ECF7)
private val MuscleRed = Color(0xFFE0485E)
private val PoorBlood = Color(0xFF5E78F0)
private val RichBlood = Color(0xFFFF4B63)
private val PoorTube = Color(0xFFA9B9FF)
private val RichTube = Color(0xFFFFA9B3)

// ------------------------------------------------------------------ heart

internal fun DrawScope.heartScene(t: Float) = unit {
    val beat = frac(t * 6f)
    val atrial = bump(beat, 0f, 0.24f)
    val ventr = bump(beat, 0.22f, 0.62f)
    val c = Offset(50f, 60f)
    val s = 24f

    // the whole blood loop as one closed road: body -> right side -> lungs -> left side -> body
    val roadA = curve(listOf(Offset(92f, 46f), Offset(94f, 62f), Offset(86f, 86f), Offset(58f, 94f), Offset(22f, 92f), Offset(9f, 70f), Offset(13f, 52f), Offset(29f, 44f)), 8)
    val roadB = curve(listOf(Offset(29f, 44f), Offset(36f, 52f), Offset(36f, 62f), Offset(38f, 69f), Offset(43f, 62f), Offset(44f, 48f), Offset(44f, 34f), Offset(46f, 25f)), 8)
    val roadC = curve(listOf(Offset(46f, 25f), Offset(43f, 15f), Offset(48f, 9f), Offset(54f, 11f), Offset(57f, 18f), Offset(56f, 25f)), 8)
    val roadD = curve(listOf(Offset(56f, 25f), Offset(58f, 35f), Offset(62f, 44f), Offset(64f, 54f), Offset(64f, 62f), Offset(63f, 69f), Offset(70f, 65f), Offset(78f, 58f), Offset(84f, 50f), Offset(88f, 42f)), 8)
    val road = roadA + roadB + roadC + roadD
    val total = lengthTo(road, road.size)
    val lungStart = lengthTo(road, roadA.size + roadB.size) / total
    val lungEnd = lengthTo(road, roadA.size + roadB.size + roadC.size) / total
    val bodyStart = lengthTo(road, roadA.size + roadB.size + roadC.size + roadD.size - 4) / total

    stage(t, Focus(Offset(50f, 58f), 1.4f), Focus(Offset(48f, 38f), 1.3f), Focus(Offset(70f, 52f), 1.25f)) {
        // outside pipes
        pipe(roadA, 5.2f, PoorTube)
        val lungsPulse = inStep(t, 1, 0.1f, 0.5f)
        val lungC = Offset(51f, 14f)
        lungsIcon(lungC, 10.5f, wave(t, 6f) * 0.8f + lungsPulse * 0.2f, Pal.Pink)
        pipe(listOf(Offset(56f, 25f), Offset(58f, 35f), Offset(62f, 46f)), 5.2f, RichTube)

        // the body: a happy kid bubble that cheers when it gets oxygen
        val cheer = during(t, 2, 0.35f, 1f)
        val bodyC = Offset(90f, 36f)
        val hop = -2.2f * thump(frac(t * 6f), 1f).let { it - 1f } * 10f * cheer
        pipe(listOf(Offset(84f, 50f), Offset(88f, 42f)), 5.2f, RichTube)
        discO(bodyC.plus(0f, hop), 10f, Color(0xFFFFD2A8), 1.3f)
        face(bodyC.plus(0f, hop), 10f, t, open = cheer)

        // the heart: a muscle bag with four rooms
        val sq = 1f + 0.055f * ventr - 0.0f
        scale(sq, 1f / (0.6f * sq + 0.4f), c.plus(0f, 12f)) {
            val hp = heartPath(c, s)
            shadowUnder(Offset(50f, 85f), 20f, 2.4f)
            drawPath(hp, Brush.linearGradient(0f to MuscleRed.lighter(0.25f), 1f to MuscleRed.darker(0.2f), start = Offset(25f, 38f), end = Offset(75f, 84f)))
            val inner = heartPath(c.plus(0f, -0.6f), s * 0.8f)
            clipPath(inner) {
                val roomPoor = Brush.linearGradient(listOf(Color(0xFFD7DEFF), Color(0xFFA9B6FF)), Offset(10f, 36f), Offset(46f, 86f))
                val roomRich = Brush.linearGradient(listOf(Color(0xFFFFE1E5), Color(0xFFFFB0BA)), Offset(54f, 36f), Offset(90f, 86f))
                drawRect(roomPoor, Offset(8f, 30f), Size(41.4f, 29f))
                drawRect(roomRich, Offset(50.6f, 30f), Size(42f, 29f))
                // ventricles squeeze: their rooms get a little smaller and darker
                drawRect(roomPoor, Offset(8f, 59.5f), Size(41.4f, 32f))
                drawRect(roomRich, Offset(50.6f, 59.5f), Size(42f, 32f))
                drawRect(Color(0x33B8002A).copy(alpha = 0.28f * ventr), Offset(8f, 59.5f), Size(86f, 32f))
                // walls between the rooms
                drawRect(MuscleRed, Offset(49.4f, 30f), Size(1.2f, 62f))
                drawRect(MuscleRed, Offset(8f, 58.2f), Size(86f, 1.4f))
            }
            drawPath(inner, Outline.copy(alpha = 0.55f), style = Stroke(0.7f))
            drawPath(hp, Outline, style = Stroke(1.5f, join = StrokeJoin.Round))
            // shiny highlight on the muscle
            drawPath(Path().apply { moveTo(27f, 49f); quadraticTo(25f, 42f, 31f, 40f) }, Color.White.copy(alpha = 0.7f), style = Stroke(1.6f, cap = StrokeCap.Round))
            // valves: little doors that swing open when blood needs to go through
            for (vx in listOf(37f, 63f)) {
                val open = if (vx < 50f) atrial else atrial
                for (side in listOf(-1f, 1f)) {
                    val hinge = Offset(vx + side * 7.5f, 58.9f)
                    val tip = Offset(vx + side * (7.5f - 7f * (1f - open * 0.85f)), 58.9f + 5f * open + 1f)
                    line(hinge, tip, 3f, Outline); line(hinge, tip, 1.8f, Color(0xFFFFE9A0))
                }
            }
        }
        // the pipes that leave the heart, drawn over its top
        pipe(listOf(Offset(44f, 52f), Offset(44f, 36f), Offset(46f, 25f)), 5.2f, PoorTube)
        pipe(listOf(Offset(67f, 66f), Offset(78f, 58f), Offset(84f, 50f)), 5.2f, RichTube)
        // exit doors
        for (gx in listOf(44f)) {
            val a = Offset(gx - 3.4f, 50f); val b = Offset(gx + 3.4f, 50f); val m = Offset(gx, 50f - 4f * ventr)
            line(a, m, 2.4f, Outline); line(b, m, 2.4f, Outline); line(a, m, 1.4f, Color(0xFFFFE9A0)); line(b, m, 1.4f, Color(0xFFFFE9A0))
        }

        // blood buddies travel the whole loop; they change colour in the lungs and in the body
        fun cellColor(u: Float): Color {
            val toRed = smooth(seg(u, lungStart + 0.2f * (lungEnd - lungStart), lungEnd - 0.1f * (lungEnd - lungStart)))
            val toBlue = smooth(seg(u, bodyStart, 1f))
            return if (u < lungEnd) colorMix(PoorBlood, RichBlood, toRed) else colorMix(RichBlood, PoorBlood, toBlue)
        }
        val n = 14
        for (i in 0 until n) {
            val u = frac(i / n.toFloat() + t)
            val edge = minOf(seg(u, 0f, 0.015f), 1f - seg(u, 0.985f, 1f))
            val p = pointOn(road, u)
            val a = angleOn(road, u)
            val inLung = u in lungStart..lungEnd
            val inBody = u > bodyStart
            buddy(p, 3f, cellColor(u), t + i * 0.31f, mood = if (inLung || inBody) 1f else 0f, look = Offset(cos(a), sin(a)), alpha = edge)
        }

        // lungs: fresh oxygen hops onto the blue cells, carbon dioxide hops off
        val swap = frac(t * 3f)
        val lungFocus = stepOn(t, 1)
        o2(Offset(34f, 6f).mix(Offset(45f, 14f), ease(swap)), 1.1f, lungFocus * (1f - seg(swap, 0.85f, 1f)))
        co2(Offset(49f, 11f).mix(Offset(62f, 4f), ease(swap)), 1.1f, lungFocus * (1f - seg(swap, 0.7f, 1f)))
        // body: oxygen drops out of the red cells into the bubble
        val bodyFocus = stepOn(t, 2)
        for (i in 0 until 3) {
            val u = frac(t * 2f + i / 3f)
            o2(Offset(84f, 49f).mix(Offset(88f, 38f), ease(u)), 1f, bodyFocus * (1f - seg(u, 0.8f, 1f)))
        }

        // squeeze arrows and a "lub-dub" pair of little hearts on the beat
        if (atrial > 0.05f) for (x in listOf(33f, 67f)) arrow(Offset(x, 40f), Offset(x, 46f), 1.3f, Color.White, atrial * stepOn(t, 0))
        if (ventr > 0.05f) {
            arrow(Offset(36f, 79f), Offset(42f, 72f), 1.3f, Color.White, ventr * stepOn(t, 0))
            arrow(Offset(64f, 79f), Offset(58f, 72f), 1.3f, Color.White, ventr * stepOn(t, 0))
        }
        val pop = bump(beat, 0.1f, 0.75f) * stepOn(t, 0)
        if (pop > 0.02f) heart(Offset(50f, 56f - 20f * seg(beat, 0.1f, 0.75f)), 3.6f * pop, Color(0xFFFFF3F6).copy(alpha = pop))

        // flow arrows on the pipes tell which way it goes
        chevrons(roadB.takeLast(14), t, 2, 1.7f, Color(0xFF3B4FB8), alpha = stepOn(t, 1), speed = 1.2f)
        chevrons(roadD.take(14), t, 2, 1.7f, Color(0xFFB4172E), alpha = stepOn(t, 1), speed = 1.2f)
        chevrons(roadD.takeLast(12), t, 2, 1.7f, Color(0xFFB4172E), alpha = stepOn(t, 2), speed = 1.2f)
        chevrons(roadA.takeLast(16), t, 2, 1.7f, Color(0xFF3B4FB8), alpha = stepOn(t, 2), speed = 1.2f)
    }
}

// ------------------------------------------------------------------ lungs

private fun lungShape(cx: Float, cy: Float, side: Float, k: Float = 1f): List<Offset> =
    listOf(Offset(-8f, -26f), Offset(-14f, -20f), Offset(-20f, -5f), Offset(-24f, 14f), Offset(-18f, 26f), Offset(-6f, 26f), Offset(2f, 16f), Offset(4f, -8f))
        .map { Offset(cx + it.x * -side * k, cy + it.y * k) }

internal fun DrawScope.lungsScene(t: Float) = unit {
    val st = stepIndex(t)
    val lt = stepLocal(t)
    // 0..1 lungs full of air: fills in step 1, empties in step 2, then breathes gently while we zoom in
    val inflate = when (st) {
        0 -> ease(seg(lt, 0.05f, 0.9f))
        1 -> 1f - ease(seg(lt, 0.05f, 0.9f))
        else -> 0.5f + 0.5f * sin(lt * 2f * tau() * 0.5f - 1.57f)
    }
    val inhaling = st == 0
    val exhaling = st == 1
    val pinkL = Color(0xFFFF9DB5)

    // the diaphragm: a strong muscle floor that drops to pull air in
    val domeY = lerpF(76f, 90f, inflate)
    val dia = Path().apply {
        moveTo(2f, 100f); lineTo(2f, 94f); cubicTo(22f, domeY - 8f, 78f, domeY - 8f, 98f, 94f); lineTo(98f, 100f); close()
    }
    drawPath(dia, Brush.verticalGradient(listOf(Color(0xFFFF7A86), Color(0xFFD3394F)), domeY - 6f, 100f))
    drawPath(dia, Outline, style = Stroke(1.3f))

    // the lungs balloon up, with a pale blue air room inside
    for (side in listOf(-1f, 1f)) {
        val cx = 50f + side * 22f
        val cy = 58f
        val k = 1f + 0.15f * inflate
        scale(k, k, Offset(cx, cy + 14f)) {
            val shape = lungShape(cx, cy, side)
            blob(shape, pinkL, Outline, 1.6f)
            val airC = Offset(cx - side * 4f, cy)
            val air = lungShape(airC.x + side * 3f, airC.y + 1f, side, 0.8f)
            blob(air, Color(0xFFDDF3FF).copy(alpha = 0.18f + 0.82f * inflate), null)
            // shiny highlight along the outer edge
            drawPath(Path().apply { moveTo(cx + side * 17f, cy - 10f); quadraticTo(cx + side * 21f, cy + 2f, cx + side * 18f, cy + 12f) }, Color.White.copy(alpha = 0.75f), style = Stroke(1.8f, cap = StrokeCap.Round))
            // tiny air-sac grapes at the end of each little branch
            val clusters = listOf(Offset(-8f, 8f), Offset(-12f, 20f), Offset(-3f, 21f), Offset(-12f, -4f))
            for ((j, cl) in clusters.withIndex()) {
                val base = Offset(cx + cl.x * -side - side * 2f, cy + cl.y - 6f)
                for (g in 0 until 5) {
                    val o = Offset((g % 3 - 1) * 2.7f, (g / 3) * 2.6f - 1f)
                    discO(base.plus(o.x, o.y), 1.8f + 0.5f * inflate, Color(0xFFFFEAF0), 0.6f)
                }
            }
        }
    }
    // windpipe with its rings and the two branches
    val trachea = listOf(Offset(50f, 16f), Offset(50f, 40f))
    val bL = curve(listOf(Offset(50f, 38f), Offset(42f, 45f), Offset(33f, 54f)), 6)
    val bR = curve(listOf(Offset(50f, 38f), Offset(58f, 45f), Offset(67f, 54f)), 6)
    pipe(bL, 3.6f, AirPipe, Outline, 0.8f); pipe(bR, 3.6f, AirPipe, Outline, 0.8f)
    pipe(trachea, 6.4f, AirPipe, Outline, 1f)
    for (i in 0 until 5) line(Offset(47.3f, 20f + i * 4f), Offset(52.7f, 20f + i * 4f), 0.7f, Color(0xFF9DB8C8))

    // kid's head: breathes air in through the nose and out again
    val faceC = Offset(50f, 8f)
    val breathe = if (inhaling) lt else if (exhaling) 1f - lt else 0.5f
    discO(faceC, 8.4f, Pal.Skin, 1.3f)
    face(faceC, 8.4f, t, open = if (st < 2) 0.25f + 0.5f * wave(lt, 2f) else 0f)
    val inPath = listOf(Offset(26f, 5f), Offset(38f, 9f), Offset(47f, 15f), Offset(50f, 36f))
    chevrons(inPath, t, 4, 1.9f, Color(0xFF2FA9D6), alpha = if (inhaling) 1f else 0f, speed = 0.7f)
    chevrons(inPath.reversed(), t, 4, 1.9f, Color(0xFF7A62A8), alpha = if (exhaling) 1f else 0f, speed = 0.7f)
    for (i in 0 until 3) {
        val u = frac(t * 2.4f + i / 3f)
        if (inhaling) o2(pointOn(inPath, u), 1.1f, 1f - seg(u, 0.9f, 1f))
        if (exhaling) co2(pointOn(inPath.reversed(), u), 1.1f, 1f - seg(u, 0.9f, 1f))
    }
    if (inhaling) { arrow(Offset(50f, 74f), Offset(50f, 85f), 1.9f, Color.White); arrow(Offset(24f, 56f), Offset(14f, 56f), 1.7f, Pal.Orange); arrow(Offset(76f, 56f), Offset(86f, 56f), 1.7f, Pal.Orange) }
    if (exhaling) { arrow(Offset(50f, 86f), Offset(50f, 76f), 1.9f, Color.White); arrow(Offset(12f, 56f), Offset(22f, 56f), 1.7f, Pal.Orange); arrow(Offset(88f, 56f), Offset(78f, 56f), 1.7f, Pal.Orange) }

    // step 3: a magnifying window zooms into one tiny air sac and its blood vessel
    val zoom = if (st == 2) ease(seg(lt, 0f, 0.22f)) else if (st == 1) ease(seg(lt, 0.92f, 1f)) * 0f else 0f
    val zoomOut = if (st == 2) 1f - ease(seg(lt, 0.9f, 1f)) else 1f
    val z = zoom * zoomOut
    if (z > 0.01f) {
        val from = Offset(70f, 70f)
        val to = Offset(50f, 54f)
        val wc = from.mix(to, z)
        val r = lerpF(5f, 44f, z)
        magnify(wc, r, Pal.Pink, 1f) {
            backdrop(Color(0xFFFFF1F5), Color(0xFFFFD9E4), 0f, 0f, 100f, 100f, 0f)
            val breath = 1f + 0.06f * sin(t * 6f * tau() / 3f)
            val ac = Offset(50f, 46f)
            val sacR = 17f * breath
            // the bronchiole breathing tube on top
            pipe(listOf(Offset(50f, 6f), ac.plus(0f, -sacR + 1f)), 7f, AirPipe, Outline, 1.2f)
            // the capillary hugging the sac
            val around = List(41) { i -> polar(ac, sacR + 8.5f, deg(165f - i * 4.6f)) }.reversed()
            pipe(around, 8f, Color(0xFFFFC6CF), Outline, 1.2f)
            discO(ac, sacR, Color(0xFFE6F8FF), 1.7f)
            oval(ac.plus(-sacR * 0.4f, -sacR * 0.4f), sacR * 0.18f, sacR * 0.3f, Color.White.copy(alpha = 0.8f), 40f)
            buddyStream(around, t, 6, 3.3f, 0.3f, mood = 0.2f) { u -> colorMix(Code.BloodPoor, Code.BloodRich, ease(seg(u, 0.3f, 0.7f))) }
            // oxygen buddies hop from the sac into the blood
            for (i in 0 until 4) {
                val u = frac(t * 3f + i / 4f)
                val ang = deg(60f + i * 22f)
                val a = polar(ac, sacR * 0.55f, ang)
                val b = polar(ac, sacR + 8.5f, ang)
                val hopY = -6f * sin(u * PI.toFloat())
                val p = a.mix(b, ease(u)).plus(0f, hopY)
                o2(p, 1.5f, 1f - seg(u, 0.85f, 1f))
            }
            // carbon dioxide goes the other way, then up and out
            for (i in 0 until 3) {
                val u = frac(t * 2.4f + i / 3f + 0.3f)
                val ang = deg(150f + i * 18f)
                val from2 = polar(ac, sacR + 8.5f, ang)
                val mid = ac.plus((i - 1) * 4f, -2f)
                val out = Offset(50f, 8f)
                val p = if (u < 0.45f) from2.mix(mid, ease(u / 0.45f)) else mid.mix(out, ease((u - 0.45f) / 0.55f))
                co2(p, 1.5f, 1f - seg(u, 0.9f, 1f))
            }
            arrow(Offset(76f, 62f), Offset(66f, 62f), 1.8f, Color(0xFF1B8FB8))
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
    val hand = Offset(lerpF(17f, 33f, pull), lerpF(80f, 64f, pull))
    val elbow = Offset(lerpF(31f, 33f, pull), lerpF(70f, 74f, pull))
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
            curvedArrow(listOf(Offset(16f, 76f), Offset(18f, 66f), Offset(24f, 58f)), 1.4f, Pal.Orange)
        }
    }
    spot(hand, 10f, t, alpha = stepOn(t, 0))
    spot(Offset(52f, 54f), 12f, t, alpha = stepOn(t, 1) * 0.9f)
    spot(Offset(55f, 22f), 15f, t, alpha = stepOn(t, 2))
}
