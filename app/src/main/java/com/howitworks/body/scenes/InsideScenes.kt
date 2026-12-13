package com.howitworks.body.scenes

import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.drawscope.withTransform
import com.howitworks.body.content.BodyRegion
import com.howitworks.body.content.SystemId
import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.hypot
import kotlin.math.sin

/**
 * The "inside" pictures of a body part: a big, bright, see-through cartoon in which every system (muscles, blood,
 * nerves...) is its own clickable thing. Drawn on the same 100 x 100 canvas as the explanation animations.
 */
class SystemShape(val id: SystemId, val lines: List<List<Offset>>, val radius: Float)

object InsideArt {
    fun shapes(region: BodyRegion): List<SystemShape> = when (region) {
        BodyRegion.ARM -> ArmArt.shapes
        BodyRegion.EYE -> EyeArt.shapes
        BodyRegion.HEART -> HeartArt.shapes
    }

    /** The system under a tap at [p] (100 x 100 canvas units): thin things win over fat ones, then the nearest within reach. */
    fun hit(region: BodyRegion, p: Offset): SystemId? {
        val all = shapes(region)
        for (s in all) if (distanceTo(s, p) <= s.radius) return s.id
        val near = all.minByOrNull { distanceTo(it, p) - it.radius } ?: return null
        return if (distanceTo(near, p) - near.radius <= 6f) near.id else null
    }

    fun centreOf(region: BodyRegion, id: SystemId): Offset? {
        val s = shapes(region).firstOrNull { it.id == id } ?: return null
        val pts = s.lines.flatten()
        return Offset(pts.map { it.x }.average().toFloat(), pts.map { it.y }.average().toFloat())
    }

    private fun distanceTo(s: SystemShape, p: Offset): Float {
        var best = Float.MAX_VALUE
        for (line in s.lines) {
            if (line.size == 1) { best = minOf(best, hypot(line[0].x - p.x, line[0].y - p.y)); continue }
            for (i in 0 until line.size - 1) best = minOf(best, segDist(p, line[i], line[i + 1]))
        }
        return best
    }

    private fun segDist(p: Offset, a: Offset, b: Offset): Float {
        val dx = b.x - a.x; val dy = b.y - a.y
        val l2 = dx * dx + dy * dy
        val t = if (l2 < 1e-6f) 0f else (((p.x - a.x) * dx + (p.y - a.y) * dy) / l2).coerceIn(0f, 1f)
        return hypot(p.x - (a.x + dx * t), p.y - (a.y + dy * t))
    }
}

/**
 * Draws [region]'s inside picture. [active] is the system to light up (the next one to try, or the one just tapped)
 * and [strength] how strongly. [t] loops 0..1 and moves the blood, the nerve signals, the beating heart and so on.
 */
fun DrawScope.insideScene(region: BodyRegion, t: Float, active: SystemId?, strength: Float) = unit {
    when (region) {
        BodyRegion.ARM -> ArmArt.draw(this, t, active, strength)
        BodyRegion.EYE -> EyeArt.draw(this, t, active, strength)
        BodyRegion.HEART -> HeartArt.draw(this, t, active, strength)
    }
}

private val ArteryColor = Color(0xFFEF3E55)
private val VeinColor = Color(0xFF4F83E8)
private val NerveColor = Color(0xFFFFD33D)
private val MuscleColor = Color(0xFFEB5766)
private val SkinPale = Color(0xFFFFE3D1)

private fun DrawScope.halo(lines: List<List<Offset>>, width: Float, color: Color, strength: Float, t: Float) {
    if (strength <= 0.02f) return
    val pulse = 0.75f + 0.25f * sin(t * tau() * 3f)
    for (l in lines) {
        if (l.size == 1) { disc(l[0], width * 0.5f, color.copy(alpha = 0.5f * strength * pulse)); continue }
        polyline(l, width * 1.3f, Color.White.copy(alpha = 0.9f * strength))
        polyline(l, width, color.copy(alpha = 0.8f * strength * pulse))
    }
}

// --------------------------------------------------------------------------------------------------- arm

private object ArmArt {
    private val S = Offset(-8f, 26f)
    private val E = Offset(42f, 64f)
    private val W = Offset(78f, 33f)
    private val c = curve(listOf(S, E, W), 12)

    private fun normalAt(i: Int): Offset {
        val a = c[maxOf(i - 1, 0)]; val b = c[minOf(i + 1, c.lastIndex)]
        val dx = b.x - a.x; val dy = b.y - a.y
        val l = hypot(dx, dy).coerceAtLeast(1e-4f)
        return Offset(dy / l, -dx / l)
    }

    private fun lane(off: Float, from: Float = 0f, to: Float = 1f): List<Offset> {
        val i0 = (from * c.lastIndex).toInt(); val i1 = (to * c.lastIndex).toInt()
        return (i0..i1).map { c[it] + normalAt(it) * off }
    }

    private fun at(u: Float) = pointOn(c, u)
    private fun nAt(u: Float) = normalAt((u * c.lastIndex).toInt().coerceIn(0, c.lastIndex))
    private fun angDeg(u: Float): Float {
        val a = angleOn(c, u)
        return a * 180f / Math.PI.toFloat()
    }

    private val artery = lane(-11.5f, 0.1f, 0.99f)
    private val vein = lane(-15.2f, 0.1f, 0.99f)
    private val nerve = lane(15.8f, 0.1f, 0.99f)
    private val humerus = listOf(at(0.2f), E)
    private val forearm = listOf(E, at(0.92f))

    val shapes = listOf(
        SystemShape(SystemId.NERVES, listOf(nerve), 3.6f),
        SystemShape(SystemId.BLOOD, listOf(artery, vein), 3.2f),
        SystemShape(SystemId.BONES, listOf(humerus, forearm), 3.4f),
        SystemShape(SystemId.MUSCLES, listOf(listOf(at(0.24f), at(0.4f)), listOf(at(0.62f), at(0.78f))), 9.5f),
    )

    fun draw(s: DrawScope, t: Float, active: SystemId?, k: Float) = with(s) {
        fun on(id: SystemId) = if (active == id) k else 0f
        // soft glow behind whichever system is being pointed at
        halo(listOf(artery, vein), 9f, ArteryColor.lighter(0.4f), on(SystemId.BLOOD), t)
        halo(listOf(nerve), 8f, NerveColor, on(SystemId.NERVES), t)
        halo(listOf(humerus, forearm), 9f, Color(0xFFFFE8A8), on(SystemId.BONES), t)
        halo(listOf(listOf(at(0.24f), at(0.4f)), listOf(at(0.62f), at(0.78f))), 24f, Color(0xFFFF8C98), on(SystemId.MUSCLES), t)

        // the arm as a see-through skin tube, upper arm fatter than the forearm
        val iE = (0.5f * c.lastIndex).toInt()
        pipe(c.take(iE + 3), 46f, SkinPale, ow = 1.6f)
        pipe(c.drop(iE - 1), 38f, SkinPale, ow = 1.6f)

        // bones inside, muscles wrap round them
        bone(humerus[0], humerus[1], 5f)
        val n2 = nAt(0.75f)
        bone(E + n2 * 2.8f, at(0.92f) + n2 * 2.8f, 3.4f)
        bone(E - n2 * 2.8f, at(0.92f) - n2 * 2.8f, 3.4f)
        discO(at(0.2f), 4.8f, BoneFill, 1.1f)
        val glint = frac(t * 1.5f)
        sparkle(pointOn(listOf(humerus[0], humerus[1], forearm[1]), glint), 2.2f * (1f - kotlin.math.abs(glint - 0.5f) * 1.2f), Color.White)

        // muscles: the biceps belly squeezes and relaxes, the forearm muscle follows
        val beat = 0.5f - 0.5f * cos(t * tau() * 2f)
        fun belly(u: Float, rx: Float, ry: Float, off: Float, squeeze: Float) {
            val ctr = at(u) + nAt(u) * off
            val a = angDeg(u)
            val ax = at((u - 0.13f).coerceAtLeast(0.02f)); val bx = at((u + 0.13f).coerceAtMost(0.98f))
            val tendon = Color(0xFFFFF3E0)
            line(ax + nAt(u) * (off * 0.6f), ctr + (ax - ctr) * 0.8f, 2.6f, Outline)
            line(ax + nAt(u) * (off * 0.6f), ctr + (ax - ctr) * 0.8f, 1.4f, tendon)
            line(bx + nAt(u) * (off * 0.6f), ctr + (bx - ctr) * 0.8f, 2.6f, Outline)
            line(bx + nAt(u) * (off * 0.6f), ctr + (bx - ctr) * 0.8f, 1.4f, tendon)
            val w = rx * (1f - 0.14f * squeeze)
            val h = ry * (1f + 0.3f * squeeze)
            ovalO(ctr, w, h, colorMix(MuscleColor.lighter(0.25f), MuscleColor.darker(0.1f), squeeze), a, 1.3f)
            rotate(a, ctr) {
                for (i in -1..1) line(Offset(ctr.x - w * 0.7f, ctr.y + i * h * 0.38f), Offset(ctr.x + w * 0.7f, ctr.y + i * h * 0.38f), 0.7f, Color(0x66B3182B))
                oval(Offset(ctr.x - w * 0.15f, ctr.y - h * 0.45f), w * 0.45f, h * 0.17f, Color(0x88FFFFFF))
            }
        }
        belly(0.36f, 14f, 8.5f, 8f, beat)
        belly(0.72f, 10.5f, 6f, 7f, 1f - beat)

        // blood vessels: smiling cells flow out along the red artery and back along the blue vein
        pipe(vein, 3.4f, VeinColor, ow = 0.7f)
        pipe(artery, 3.4f, ArteryColor, ow = 0.7f)
        buddyStream(artery, t, 5, 1.9f, 0.5f, mood = 0.3f) { ArteryColor.lighter(0.2f) }
        buddyStream(vein.reversed(), t, 5, 1.9f, 0.5f, mood = 0f) { VeinColor.lighter(0.25f) }

        // the nerve: a yellow cable that fans out to the fingertips, with signals zipping along
        pipe(nerve, 2.9f, NerveColor, ow = 0.7f)
        val tipA = at(0.99f) + nAt(0.99f) * 15.8f
        val handDir = angleOn(c, 0.99f)
        val handC = W + Offset(cos(handDir), sin(handDir)) * 7.5f
        for (i in -1..1) {
            val to = handC + Offset(cos(handDir + i * 0.5f), sin(handDir + i * 0.5f)) * 9.5f
            polyline(listOf(tipA, tipA + (to - tipA) * 0.5f + Offset(0f, i * 0.8f), to), 1.5f, Outline)
            polyline(listOf(tipA, tipA + (to - tipA) * 0.5f + Offset(0f, i * 0.8f), to), 0.9f, NerveColor)
        }
        val sig = frac(t * 1.0f)
        signal(nerve, sig, 2.6f)
        signal(nerve, frac(sig + 0.5f), 2.6f)

        // the hand sits on top, with a thumb and fingers
        val deg = handDir * 180f / Math.PI.toFloat()
        for (i in -1..1) ovalO(handC + Offset(cos(handDir + i * 0.42f), sin(handDir + i * 0.42f)) * 8.2f, 4.3f, 2.3f, Pal.Skin, deg + i * 24f, 1.1f)
        ovalO(handC + Offset(cos(handDir - 1.25f), sin(handDir - 1.25f)) * 6.2f, 3.8f, 2.1f, Pal.Skin, deg - 70f, 1.1f)
        ovalO(handC, 7.6f, 6.6f, Pal.Skin, deg, 1.3f)
        twinkles(handC, 10f, t, 0.5f, 3, 1.7f)
    }
}

// --------------------------------------------------------------------------------------------------- eye

private object EyeArt {
    private val Ce = Offset(54f, 42f)
    private const val R = 28f
    private val lens = Offset(40f, 42f)
    private val nerve = listOf(Offset(81f, 46f), Offset(90f, 56f), Offset(88f, 70f), Offset(80f, 79f))
    private val brain = Offset(72f, 86f)

    val shapes = listOf(
        SystemShape(SystemId.NERVES, listOf(nerve, listOf(brain)), 7f),
        SystemShape(SystemId.SEEING, listOf(listOf(Offset(22f, 42f), Offset(54f, 42f), Offset(78f, 42f))), 24f),
    )

    fun draw(s: DrawScope, t: Float, active: SystemId?, k: Float) = with(s) {
        fun on(id: SystemId) = if (active == id) k else 0f
        halo(listOf(listOf(Offset(24f, 42f), Offset(76f, 42f))), 48f, Color(0xFFBFE6FF), on(SystemId.SEEING), t)
        halo(listOf(nerve, listOf(brain)), 11f, NerveColor, on(SystemId.NERVES), t)

        // the nerve to the brain
        pipe(nerve, 4.6f, NerveColor, ow = 0.9f)
        val act = 0.5f + 0.5f * sin(t * tau() * 2f)
        brainIcon(brain, 8.5f, act * 0.8f, t, mood = 0.3f)
        signal(nerve, frac(t * 1.0f), 3.1f)

        // the eyeball: white outside, pale jelly inside
        discO(Ce, R, Color.White, 1.8f)
        disc(Ce, R - 3.2f, Color(0xFFE9F6FF))
        // retina with a little upside-down picture on it
        val retina = Path().apply {
            arcTo(androidx.compose.ui.geometry.Rect(Ce.x - R + 2.6f, Ce.y - R + 2.6f, Ce.x + R - 2.6f, Ce.y + R - 2.6f), -58f, 116f, true)
        }
        drawPath(retina, Outline, style = Stroke(6.2f, cap = StrokeCap.Round))
        drawPath(retina, Color(0xFFFF9C7A), style = Stroke(4.4f, cap = StrokeCap.Round))
        withTransform({ rotate(180f, Ce + Offset(R - 6f, 0f)) }) { apple(Ce + Offset(R - 6f, 0f), 3.4f) }

        // light: a smiling sun on the left sends beads of light through the lens onto the retina
        val sunC = Offset(9f, 15f)
        val sunPulse = 1f + 0.06f * sin(t * tau() * 3f)
        for (i in 0 until 8) {
            val a = i * Math.PI.toFloat() / 4f + t * 0.8f
            line(polar(sunC, 6.5f * sunPulse, a), polar(sunC, 9.5f * sunPulse, a), 1.5f, Color(0xFFFFB02E))
        }
        buddy(sunC, 5.6f, Color(0xFFFFD84D), t, mood = 0.8f)
        val rays = listOf(
            listOf(Offset(14f, 28f), Offset(lens.x - 3f, 37f), Offset(Ce.x + R - 7f, 47f)),
            listOf(Offset(14f, 50f), Offset(lens.x - 3f, 47f), Offset(Ce.x + R - 7f, 47f)),
        )
        for ((i, r) in rays.withIndex()) {
            polyline(r, 1.0f, Color(0xFFFFC928).copy(alpha = 0.55f))
            for (j in 0 until 3) {
                val u = frac(t * 0.9f + j / 3f + i * 0.17f)
                glowDot(pointOn(r, u), 1.8f, Color(0xFFFFB400), 1f)
            }
        }

        // cornea dome, coloured iris and the lens
        val pup = 7.5f + 3.2f * sin(t * tau() * 1.5f)
        roundRectO(Offset(Ce.x - 17f, Ce.y - 20f + (22f - pup) / 2f - 1.5f), 5.6f, 22f - pup + 3f, 2.6f, Color(0xFF2FB5A0), 0f, 1.2f)
        roundRectO(Offset(Ce.x - 17f, Ce.y + 20f - (22f - pup) / 2f + 1.5f), 5.6f, 22f - pup + 3f, 2.6f, Color(0xFF2FB5A0), 0f, 1.2f)
        ovalO(Offset(Ce.x - R + 1f, Ce.y), 10.5f, 17f, Color(0xFFCDEBFF).copy(alpha = 0.55f), 0f, 1.5f)
        oval(Offset(Ce.x - R - 2f, Ce.y - 7f), 2.1f, 6.2f, Color.White.copy(alpha = 0.9f))
        ovalO(lens, 5.4f, 11f, Color(0xFFB6E1FF), 0f, 1.4f)
        oval(lens.plus(-1.6f, -3f), 1.4f, 4f, Color.White.copy(alpha = 0.85f))
    }
}

// --------------------------------------------------------------------------------------------------- heart

private object HeartArt {
    private val leftLung = Offset(15f, 52f)
    private val rightLung = Offset(85f, 52f)
    private val centre = Offset(50f, 54f)

    val shapes = listOf(
        SystemShape(SystemId.PUMP, listOf(listOf(Offset(50f, 46f), Offset(50f, 60f))), 17f),
        SystemShape(SystemId.LUNGS, listOf(listOf(Offset(15f, 42f), Offset(15f, 64f)), listOf(Offset(85f, 42f), Offset(85f, 64f))), 13f),
    )

    fun draw(s: DrawScope, t: Float, active: SystemId?, k: Float) = with(s) {
        fun on(id: SystemId) = if (active == id) k else 0f
        halo(listOf(listOf(Offset(50f, 46f), Offset(50f, 60f))), 50f, Color(0xFFFF8C98), on(SystemId.PUMP), t)
        halo(shapes[1].lines, 36f, Color(0xFF7FDDE6), on(SystemId.LUNGS), t)

        // a windpipe from the top splits into two lungs that breathe slowly
        val breath = 1f + 0.07f * sin(t * tau())
        pipe(listOf(Offset(50f, -2f), Offset(50f, 18f)), 6f, Pal.PinkLight, ow = 1f)
        for (side in listOf(-1f, 1f)) {
            val c = if (side < 0) leftLung else rightLung
            pipe(listOf(Offset(50f, 18f), Offset(50f + side * 20f, 22f), Offset(c.x - side * 2f, 32f)), 4f, Pal.PinkLight, ow = 0.9f)
            ovalO(c, 12.5f * breath, 23f * breath, Pal.Pink, -side * 5f, 1.6f)
            oval(c.plus(-side * 5f, -10f), 2.6f, 8.5f, Color(0x88FFFFFF), -side * 5f)
            for (i in 0 until 3) {
                val u = frac(t + i / 3f)
                disc(c.plus(sin((u + i) * 6f) * 4f, 16f - u * 30f), 1.5f, Color.White.copy(alpha = 0.75f * (1f - u)))
            }
        }

        // blood roads: blue cells walk out to the lungs, red cells come back with oxygen
        val toL = curve(listOf(Offset(36f, 42f), Offset(28f, 33f), Offset(19f, 34f)), 8)
        val fromL = curve(listOf(Offset(19f, 70f), Offset(28f, 74f), Offset(36f, 66f)), 8)
        val toR = curve(listOf(Offset(64f, 42f), Offset(72f, 33f), Offset(81f, 34f)), 8)
        val fromR = curve(listOf(Offset(81f, 70f), Offset(72f, 74f), Offset(64f, 66f)), 8)
        for (r in listOf(toL, toR)) { pipe(r, 4.2f, VeinColor, ow = 0.8f); buddyStream(r, t, 3, 1.8f, 0.4f) { VeinColor.lighter(0.25f) } }
        for (r in listOf(fromL, fromR)) { pipe(r, 4.2f, ArteryColor, ow = 0.8f); buddyStream(r, t, 3, 1.8f, 0.4f, mood = 0.6f) { ArteryColor.lighter(0.2f) } }

        // the heart: two beats per loop, with a face
        val beat = (t * 2f) % 1f
        val bump = 1f + 0.11f * sin(seg(beat, 0f, 0.45f) * Math.PI.toFloat()).coerceAtLeast(0f)
        withTransform({ scale(bump, bump, centre) }) {
            heart(centre.plus(0f, 1.2f), 19.6f, Outline)
            heart(centre, 18.4f, Color(0xFFEF3E55))
            heart(centre.plus(-1f, -2f), 14f, Color(0xFFFF6B7D).copy(alpha = 0.55f))
            oval(Offset(37f, 44f), 3.6f, 6.5f, Color(0x99FFFFFF), 35f)
            face(centre.plus(0f, 3f), 9.5f, t, open = 0f)
        }
        twinkles(centre, 25f, t, 0.35f + 0.5f * on(SystemId.PUMP), 4, 2.2f)
    }
}
