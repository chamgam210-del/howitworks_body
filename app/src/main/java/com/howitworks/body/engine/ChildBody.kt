package com.howitworks.body.engine

import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.max
import kotlin.math.min
import kotlin.math.sin
import kotlin.math.sqrt

/**
 * The outside of the body: a proportioned, soft-shaded child of about eight, built in code (no third-party assets).
 *
 * The figure is 4.15 units tall with a head that is a little under a fifth of that, a real neck, shoulders, slim arms
 * and legs, small hands and sneakers. The skin, shirt, shorts, shoes and hair are all offsets of one distance field,
 * so the clothes hug the body and cut lines are clean. It is drawn with [ShadeStyle.SOFT] (see the rasteriser).
 *
 * To swap in a downloaded or generated glTF child instead, see [ModelAssets]: the same part ids are used for the
 * parts a child can tap (SKIN, EYES, EARS, NOSE, MOUTH) and the camera points in `Exploration` stay in the same units.
 */
internal object ChildBody {
    private const val HEAD_Y = 1.74f
    private const val HEAD_Z = 0.02f
    private const val HEAD_RX = 0.355f
    private const val HEAD_RY = 0.425f
    private const val HEAD_RZ = 0.385f

    private val torsoY = floatArrayOf(-0.40f, -0.18f, 0.12f, 0.50f, 0.90f, 1.10f, 1.22f, 1.32f, 1.45f)
    private val torsoRx = floatArrayOf(0.25f, 0.32f, 0.285f, 0.295f, 0.34f, 0.355f, 0.28f, 0.17f, 0.135f)
    private val torsoRz = floatArrayOf(0.18f, 0.225f, 0.225f, 0.20f, 0.18f, 0.16f, 0.13f, 0.11f, 0.10f)

    private fun torso(x: Float, y: Float, z: Float): Float {
        val yy = y.coerceIn(torsoY.first(), torsoY.last())
        var i = 0
        while (i < torsoY.size - 2 && yy > torsoY[i + 1]) i++
        val f = (yy - torsoY[i]) / (torsoY[i + 1] - torsoY[i])
        val s = f * f * (3f - 2f * f)
        val rx = torsoRx[i] + (torsoRx[i + 1] - torsoRx[i]) * s
        val rz = torsoRz[i] + (torsoRz[i + 1] - torsoRz[i]) * s
        val q = sqrt((x / rx) * (x / rx) + (z / rz) * (z / rz))
        val dxz = (q - 1f) * min(rx, rz)
        val dy = if (y < torsoY.first()) torsoY.first() - y else if (y > torsoY.last()) y - torsoY.last() else 0f
        return if (dy > 0f) sqrt(max(dxz, 0f) * max(dxz, 0f) + dy * dy) else dxz
    }

    private const val NECK_TOP = 1.58f

    fun trunk(x: Float, y: Float, z: Float): Float {
        val neck = SdfBody.capsule(x, y, z, 0f, NECK_TOP, 0.01f, 0f, 1.2f, 0f, 0.13f, 0.15f)
        return SdfBody.smin(neck, torso(x, y, z), 0.10f)
    }

    fun arms(x: Float, y: Float, z: Float): Float {
        val ax = abs(x)
        return SdfBody.smin(
            SdfBody.capsule(ax, y, z, 0.45f, 1.08f, 0f, 0.53f, 0.44f, 0.02f, 0.122f, 0.10f),
            SdfBody.capsule(ax, y, z, 0.53f, 0.44f, 0.02f, 0.585f, -0.12f, 0.07f, 0.10f, 0.066f), 0.04f,
        )
    }

    fun skin(x: Float, y: Float, z: Float): Float {
        val ax = abs(x)
        val head = SdfBody.ellipsoid(x, y, z, 0f, HEAD_Y, HEAD_Z, HEAD_RX, HEAD_RY, HEAD_RZ)
        val jaw = SdfBody.ellipsoid(x, y, z, 0f, 1.52f, 0.06f, 0.28f, 0.21f, 0.28f)
        var d = SdfBody.smin(head, jaw, 0.12f)
        d = SdfBody.smin(d, trunk(x, y, z), 0.10f)

        var arm = arms(x, y, z)
        val palm = SdfBody.ellipsoid(ax, y, z, 0.60f, -0.26f, 0.075f, 0.072f, 0.125f, 0.045f)
        arm = SdfBody.smin(arm, palm, 0.05f)
        val thumb = SdfBody.capsule(ax, y, z, 0.575f, -0.20f, 0.09f, 0.545f, -0.33f, 0.135f, 0.024f, 0.019f)
        arm = SdfBody.smin(arm, thumb, 0.03f)
        for (k in 0..3) {
            val fx = 0.572f + 0.0165f * k
            val len = 0.13f - 0.012f * abs(k - 1.2f)
            val finger = SdfBody.capsule(ax, y, z, fx + 0.004f, -0.31f, 0.075f, fx + 0.012f, -0.31f - len, 0.095f, 0.0185f, 0.0155f)
            arm = SdfBody.smin(arm, finger, 0.012f)
        }
        d = SdfBody.smin(d, arm, 0.07f)

        var leg = SdfBody.smin(
            SdfBody.capsule(ax, y, z, 0.155f, -0.02f, 0f, 0.195f, -0.90f, 0.035f, 0.19f, 0.13f),
            SdfBody.capsule(ax, y, z, 0.195f, -0.90f, 0.035f, 0.205f, -1.83f, 0f, 0.13f, 0.068f), 0.07f,
        )
        leg = SdfBody.smin(leg, SdfBody.ellipsoid(ax, y, z, 0.205f, -1.93f, 0.105f, 0.082f, 0.072f, 0.2f), 0.05f)
        d = SdfBody.smin(d, leg, 0.09f)
        return d
    }

    private fun headZ(x: Float, y: Float): Float {
        val t = 1f - (x / HEAD_RX) * (x / HEAD_RX) - ((y - HEAD_Y) / HEAD_RY) * ((y - HEAD_Y) / HEAD_RY)
        return HEAD_Z + HEAD_RZ * sqrt(max(t, 0f))
    }

    private fun c(argb: Long) = argb.toInt()

    fun build(skinTone: Int = c(0xFFF2B896)): List<Part3D> {
        val out = ArrayList<Part3D>()
        val body = setOf(Layer.BODY)
        fun add(id: PartId?, meshes: List<Mesh>, color: Int, anchor: V3? = null, isSkin: Boolean = false, zBias: Float = 0f, gloss: Float = 0.12f) {
            out += Part3D(id, Mesh.merge(meshes), color, body, emptySet(), anchor, isSkin, zBias, gloss)
        }

        val grid = FieldGrid(ScalarField { x, y, z -> skin(x, y, z) }, -0.90f, -2.20f, -0.55f, 0.90f, 2.40f, 0.65f, 0.04f)
        val hairBrown = c(0xFF5A3720)

        add(PartId.SKIN, listOf(SdfBody.clip(SdfBody.surface(grid, 0f, 1, 2.4f)) { _, _, _ -> 1f }), skinTone, isSkin = true, gloss = 0.1f)

        // shorts: blue, ending above the knee, leaving the hands outside
        val shorts = SdfBody.clip(SdfBody.surface(grid, 0.03f, 1, 1.8f)) { x, y, _ ->
            min(min(y + 0.66f, 0.10f - y), 0.45f - abs(x))
        }
        add(PartId.SKIN, listOf(shorts), c(0xFF3E78E6), gloss = 0.06f)
        // a lighter waistband and hems so the shorts read as clothes, not paint
        val band = SdfBody.clip(SdfBody.surface(grid, 0.036f, 1, 1.8f)) { x, y, _ -> min(min(y - 0.035f, 0.10f - y), 0.45f - abs(x)) }
        add(PartId.SKIN, listOf(band), c(0xFFF5C84C), zBias = 0.004f, gloss = 0.06f)

        // t-shirt: orange with a contrasting stripe and collar
        val shirtClip = { x: Float, y: Float, z: Float ->
            val ax = abs(x)
            val closerToTrunk = arms(x, y, z) - trunk(x, y, z)
            val torsoKeep = min(min(y + 0.20f, 1.30f - y), closerToTrunk * 2f)
            val sx = ax - 0.45f; val sy = y - 1.08f
            val dx = 0.08f; val dy = -0.64f; val len = sqrt(dx * dx + dy * dy)
            val t = (sx * dx + sy * dy) / len
            val radial = sqrt(max(sx * sx + sy * sy + z * z - t * t, 0f))
            val sleeve = min(min(0.29f - t, t + 0.20f), 0.20f - radial)
            val collar = if (y > 1.18f) sqrt(x * x + z * z) - 0.20f else 1f
            min(max(torsoKeep, sleeve), collar)
        }
        val shirtSurface = SdfBody.surface(grid, 0.045f, 1, 1.8f)
        add(PartId.SKIN, listOf(SdfBody.clip(shirtSurface, shirtClip)), c(0xFFFF8040), V3(0.1f, 0.62f, 0.26f), gloss = 0.05f)
        val stripe = SdfBody.clip(SdfBody.surface(grid, 0.05f, 1, 1.8f)) { x, y, z -> min(shirtClip(x, y, z), min(y - 0.62f, 0.78f - y)) }
        add(PartId.SKIN, listOf(stripe), c(0xFFFFD23F), zBias = 0.004f, gloss = 0.05f)
        val sleeveHem = SdfBody.clip(SdfBody.surface(grid, 0.05f, 1, 1.8f)) { x, y, z ->
            val t = ((abs(x) - 0.45f) * 0.08f + (y - 1.08f) * -0.64f) / 0.645f
            min(min(shirtClip(x, y, z), t - 0.215f), min(abs(x) - 0.40f, y - 0.62f))
        }
        add(PartId.SKIN, listOf(sleeveHem), c(0xFF3FB6E8), zBias = 0.005f, gloss = 0.05f)
        val collarBand = SdfBody.clip(SdfBody.surface(grid, 0.052f, 1, 1.8f)) { x, y, z -> min(shirtClip(x, y, z), y - 1.245f) }
        add(PartId.SKIN, listOf(collarBand), c(0xFF3FB6E8), zBias = 0.006f, gloss = 0.05f)

        // sneakers: red with a white sole
        val shoes = SdfBody.clip(SdfBody.surface(grid, 0.04f, 1, 1.6f)) { _, y, _ -> -1.80f - y }
        add(PartId.SKIN, listOf(shoes), c(0xFFE8484D), gloss = 0.2f)
        val soles = SdfBody.clip(SdfBody.surface(grid, 0.06f, 1, 1.6f)) { _, y, _ -> -1.94f - y }
        add(PartId.SKIN, listOf(soles), c(0xFFFFFFFF), gloss = 0.08f)
        val socks = SdfBody.clip(SdfBody.surface(grid, 0.022f, 1, 1.6f)) { _, y, _ -> min(-1.62f - y, y + 1.82f) }
        add(PartId.SKIN, listOf(socks), c(0xFFFFFFFF), gloss = 0.05f)

        // hair: the head pushed out, trimmed along a soft side-swept fringe, plus a few curls on top
        val hairSurface = SdfBody.surface(grid, 0.04f, 1, 1.6f)
        val hair = SdfBody.clip(hairSurface) { x, y, z ->
            val ax = abs(x)
            val u = ((0.20f - z) / 0.50f).coerceIn(0f, 1f)
            val t = u * u * (3f - 2f * u)
            val front = 1.97f - 0.05f * (0.5f + 0.5f * sin(x * 9f + 0.8f)) - 0.05f * (x / HEAD_RX)
            val back = 1.54f
            val side = 0.20f * (ax / HEAD_RX) * (ax / HEAD_RX) * (ax / HEAD_RX)
            min(y - (front + (back - front) * t - side), min(y - 1.42f, 0.40f - ax))
        }
        val curls = ArrayList<Mesh>()
        for (k in 0 until 0) {
            val a = 2f * PI.toFloat() * k / 9f + 0.4f
            val r = if (k % 3 == 0) 0.17f else 0.27f
            val cx = r * cos(a); val cz = HEAD_Z - 0.03f + r * sin(a) * 1.05f
            curls += Meshes.ellipsoid(V3(cx, 2.0f + 0.1f * (1f - r / 0.3f) - 0.015f * (k % 2), cz), 0.085f, 0.06f, 0.085f, 12, 8)
        }
        add(PartId.SKIN, listOf(hair) + curls, hairBrown, gloss = 0.14f)

        // ---------------------------------------------------------------- face
        for (s in listOf(-1f, 1f)) {
            val ex = s * 0.125f
            val ey = 1.765f
            val ez = headZ(ex, ey) - 0.022f
            add(PartId.EYES, listOf(Meshes.ellipsoid(V3(ex, ey, ez), 0.080f, 0.066f, 0.047f, 22, 14)), c(0xFFFFFFFF), V3(ex, ey, ez + 0.14f), zBias = 0.02f, gloss = 0.1f)
            add(PartId.EYES, listOf(Meshes.ellipsoid(V3(ex + s * 0.004f, ey - 0.002f, ez + 0.020f), 0.053f, 0.056f, 0.03f, 20, 12)), c(0xFF8A5A2E), zBias = 0.04f, gloss = 0.1f)
            add(PartId.EYES, listOf(Meshes.ellipsoid(V3(ex + s * 0.004f, ey - 0.002f, ez + 0.034f), 0.028f, 0.029f, 0.016f, 16, 10)), c(0xFF1B1620), zBias = 0.06f, gloss = 0f)
            add(PartId.EYES, listOf(Meshes.sphere(V3(ex - 0.012f * s, ey + 0.016f, ez + 0.05f), 0.0095f, 10, 6)), c(0xFFFFFFFF), zBias = 0.08f, gloss = 0f)
            // lashes along the top of the eye
            val lash = (0..8).map { i ->
                val f = i / 8f
                val x = ex + s * (0.075f - 0.15f * f)
                val y = ey + 0.046f + 0.013f * sin(f * PI.toFloat()) - 0.004f * f * s * -1f
                V3(x, y, headZ(x, y) - 0.006f)
            }
            add(PartId.EYES, listOf(Meshes.tube(lash, 0.0075f, 6)), c(0xFF3A2416), zBias = 0.09f, gloss = 0f)
            val brow = (0..8).map { i ->
                val f = i / 8f
                val x = ex + s * (0.075f - 0.155f * f)
                val y = 1.895f + 0.018f * sin(f * PI.toFloat()) - 0.012f * f
                V3(x, y, headZ(x, y) - 0.004f)
            }
            add(PartId.EYES, listOf(Meshes.tube(brow, 0.0095f, 6)), hairBrown, zBias = 0.06f, gloss = 0f)
            add(PartId.EARS, listOf(Meshes.ellipsoid(V3(s * 0.358f, 1.72f, -0.02f), 0.045f, 0.078f, 0.056f, 16, 10), Meshes.ellipsoid(V3(s * 0.372f, 1.72f, 0f), 0.02f, 0.05f, 0.035f, 10, 6)), skinTone, V3(s * 0.47f, 1.72f, 0f), isSkin = true, gloss = 0.05f)
            add(null, listOf(Meshes.ellipsoid(V3(s * 0.225f, 1.625f, headZ(s * 0.225f, 1.625f) - 0.009f), 0.046f, 0.03f, 0.010f, 14, 8)), c(0xFFF4A592), zBias = 0.01f, gloss = 0f)
        }
        add(PartId.NOSE, listOf(Meshes.ellipsoid(V3(0f, 1.665f, headZ(0f, 1.67f) - 0.016f), 0.026f, 0.044f, 0.03f, 14, 8), Meshes.ellipsoid(V3(0f, 1.628f, headZ(0f, 1.63f) + 0.002f), 0.036f, 0.026f, 0.032f, 16, 10)), skinTone, V3(0f, 1.63f, 0.44f), isSkin = true, zBias = 0.03f, gloss = 0.2f)
        for (s in listOf(-1f, 1f)) add(PartId.NOSE, listOf(Meshes.ellipsoid(V3(s * 0.014f, 1.612f, headZ(0f, 1.61f) + 0.014f), 0.008f, 0.006f, 0.006f, 8, 5)), c(0xFFB5766A), zBias = 0.05f, gloss = 0f)

        val lipY = 1.495f
        val smile = (0..14).map { i ->
            val x = -0.075f + 0.15f * i / 14f
            val y = lipY + 0.022f * (x / 0.075f) * (x / 0.075f)
            V3(x, y, headZ(x, y) - 0.004f)
        }
        add(PartId.MOUTH, listOf(Meshes.ellipsoid(V3(0f, lipY - 0.002f, headZ(0f, lipY) - 0.022f), 0.078f, 0.034f, 0.026f, 18, 10)), c(0xFF8A2F45), V3(0f, lipY, 0.40f), zBias = 0.03f, gloss = 0f)
        add(PartId.MOUTH, listOf(Meshes.ellipsoid(V3(0f, lipY + 0.012f, headZ(0f, lipY + 0.012f) - 0.014f), 0.058f, 0.0125f, 0.022f, 14, 6)), c(0xFFFFFFFF), zBias = 0.05f, gloss = 0f)
        add(PartId.MOUTH, listOf(Meshes.ellipsoid(V3(0f, lipY - 0.028f, headZ(0f, lipY - 0.028f) - 0.012f), 0.052f, 0.017f, 0.02f, 14, 6)), c(0xFFE0707F), zBias = 0.05f, gloss = 0.2f)
        add(PartId.MOUTH, listOf(Meshes.tube(smile, 0.0105f, 6)), c(0xFFB5475E), zBias = 0.07f, gloss = 0.1f)
        return out
    }
}
