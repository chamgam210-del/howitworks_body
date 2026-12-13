package com.howitworks.body.engine

import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.sin
import kotlin.math.sqrt

/**
 * The cartoon child body, generated entirely in code (original work, no third-party 3D assets).
 * Units are arbitrary; the figure is roughly 4.2 units tall, +Y up, +Z towards the viewer.
 */
object BodyModel {
    private fun c(argb: Long) = argb.toInt()

    private val ALL_GHOST = setOf(Layer.INSIDE, Layer.BONES, Layer.MUSCLES)
    private val BODY = setOf(Layer.BODY)

    fun build(): List<Part3D> = Builder().apply {
        skinAndClothes()
        face()
        organs()
        bones()
        muscles()
    }.parts

    private class Builder {
        val parts = ArrayList<Part3D>()

        fun add(
            id: PartId?,
            meshes: List<Mesh>,
            color: Int,
            solidIn: Set<Layer>,
            ghostIn: Set<Layer> = emptySet(),
            anchor: V3? = null,
            isSkin: Boolean = false,
            zBias: Float = 0f,
        ) {
            parts += Part3D(id, Mesh.merge(meshes), color, solidIn, ghostIn, anchor, isSkin, zBias)
        }

        fun add(id: PartId?, mesh: Mesh, color: Int, layer: Layer, anchor: V3? = null, zBias: Float = 0f) =
            add(id, listOf(mesh), color, setOf(layer), emptySet(), anchor, false, zBias)

        fun add(id: PartId?, meshes: List<Mesh>, color: Int, layer: Layer) =
            add(id, meshes, color, setOf(layer), emptySet(), null, false, 0f)

        // ---------------------------------------------------------------- skin & clothes
        fun skinAndClothes() {
            val skin = PartId.SKIN
            val head = Meshes.ellipsoid(V3(0f, 1.45f, 0f), 0.62f, 0.66f, 0.58f, 22, 14)
            val neck = Meshes.capsule(V3(0f, 0.92f, 0f), V3(0f, 0.6f, 0f), 0.17f, 0.17f)
            val torso = torso(-0.74f, 0.76f, 0f)
            add(skin, listOf(head, neck), c(0xFFFFCBA4), BODY, ALL_GHOST, null, isSkin = true)
            add(skin, listOf(torso), c(0xFFFFCBA4), emptySet(), ALL_GHOST, null, isSkin = true)

            for (s in listOf(-1f, 1f)) {
                val sh = V3(s * 0.62f, 0.46f, 0f)
                val el = V3(s * 0.82f, -0.06f, 0f)
                val wr = V3(s * 0.94f, -0.58f, 0.06f)
                val arm = listOf(
                    Meshes.capsule(sh, el, 0.16f, 0.14f),
                    Meshes.capsule(el, wr, 0.13f, 0.11f),
                    Meshes.ellipsoid(V3(s * 0.97f, -0.74f, 0.08f), 0.12f, 0.15f, 0.08f, 12, 8),
                )
                add(skin, arm, c(0xFFFFCBA4), BODY, ALL_GHOST, if (s > 0) V3(s * 0.97f, -0.74f, 0.2f) else null, isSkin = true)

                val hip = V3(s * 0.26f, -0.62f, 0f)
                val knee = V3(s * 0.30f, -1.25f, 0.02f)
                val ank = V3(s * 0.31f, -1.85f, 0f)
                val leg = listOf(
                    Meshes.capsule(hip, knee, 0.2f, 0.17f),
                    Meshes.capsule(knee, ank, 0.16f, 0.12f),
                )
                add(skin, leg, c(0xFFFFCBA4), BODY, ALL_GHOST, null, isSkin = true)
                add(skin, Meshes.ellipsoid(V3(s * 0.31f, -1.95f, 0.14f), 0.15f, 0.1f, 0.28f, 12, 8), c(0xFFE5484D), Layer.BODY)
                // sleeves & shorts legs
                add(skin, Meshes.openTube(sh + (sh - el) * 0.05f, sh.lerp(el, 0.6f), 0.2f, 0.185f), c(0xFFFF7A3D), Layer.BODY, zBias = 0.04f)
                add(skin, Meshes.openTube(hip, hip.lerp(knee, 0.5f), 0.235f, 0.225f), c(0xFF3F7BFF), Layer.BODY, zBias = 0.04f)
            }
            add(skin, torso(-0.30f, 0.74f, 0.035f), c(0xFFFF7A3D), Layer.BODY, V3(0f, 0.25f, 0.42f), zBias = 0.03f)
            add(skin, torso(-0.78f, -0.2f, 0.05f), c(0xFF3F7BFF), Layer.BODY, zBias = 0.05f)
            add(skin, Meshes.ellipsoid(V3(0f, 1.62f, -0.1f), 0.66f, 0.62f, 0.6f, 20, 12), c(0xFF5A3825), Layer.BODY, zBias = 0.02f)
        }

        private val torsoTable = listOf(
            floatArrayOf(-0.80f, 0.12f, 0.10f), floatArrayOf(-0.70f, 0.28f, 0.22f), floatArrayOf(-0.60f, 0.42f, 0.30f),
            floatArrayOf(-0.35f, 0.50f, 0.34f), floatArrayOf(-0.05f, 0.50f, 0.36f), floatArrayOf(0.25f, 0.50f, 0.33f),
            floatArrayOf(0.50f, 0.52f, 0.28f), floatArrayOf(0.64f, 0.44f, 0.22f), floatArrayOf(0.72f, 0.22f, 0.15f),
            floatArrayOf(0.78f, 0.12f, 0.09f),
        )

        private fun torsoRadii(y: Float): Pair<Float, Float> {
            val t = torsoTable
            if (y <= t.first()[0]) return t.first()[1] to t.first()[2]
            for (i in 0 until t.size - 1) {
                if (y <= t[i + 1][0]) {
                    val f = (y - t[i][0]) / (t[i + 1][0] - t[i][0])
                    return (t[i][1] + (t[i + 1][1] - t[i][1]) * f) to (t[i][2] + (t[i + 1][2] - t[i][2]) * f)
                }
            }
            return t.last()[1] to t.last()[2]
        }

        fun torso(yLo: Float, yHi: Float, inflate: Float): Mesh {
            val secs = ArrayList<Section>()
            secs += Section(yLo, 0f, 0f)
            var y = yLo
            while (y < yHi - 0.001f) {
                val (rx, rz) = torsoRadii(y)
                secs += Section(y, rx + inflate, rz + inflate)
                y += 0.08f
            }
            val (rx, rz) = torsoRadii(yHi)
            secs += Section(yHi, rx + inflate, rz + inflate)
            secs += Section(yHi, 0f, 0f)
            return Meshes.lathe(Frame.of(V3.ZERO), secs, 24)
        }

        // ---------------------------------------------------------------- face (body layer)
        fun face() {
            for (s in listOf(-1f, 1f)) {
                val ex = s * 0.23f
                val ey = 1.52f
                add(PartId.EYES, listOf(Meshes.ellipsoid(V3(ex, ey, 0.50f), 0.14f, 0.15f, 0.1f, 14, 9)), c(0xFFFFFFFF), BODY, emptySet(), V3(ex, ey, 0.66f), zBias = 0.03f)
                add(PartId.EYES, Meshes.ellipsoid(V3(ex, ey, 0.575f), 0.088f, 0.09f, 0.05f, 12, 8), c(0xFF2FA4D9), Layer.BODY, zBias = 0.06f)
                add(PartId.EYES, Meshes.ellipsoid(V3(ex, ey, 0.60f), 0.048f, 0.05f, 0.035f, 10, 6), c(0xFF1B1B2F), Layer.BODY, zBias = 0.08f)
                add(PartId.EYES, Meshes.sphere(V3(ex - 0.03f * s, ey + 0.05f, 0.635f), 0.02f, 6, 4), c(0xFFFFFFFF), Layer.BODY, zBias = 0.1f)
                add(PartId.EARS, listOf(Meshes.ellipsoid(V3(s * 0.63f, 1.45f, -0.02f), 0.1f, 0.17f, 0.13f, 12, 8)), c(0xFFFFCBA4), BODY, emptySet(), V3(s * 0.72f, 1.45f, 0f), isSkin = true)
            }
            add(PartId.NOSE, Meshes.ellipsoid(V3(0f, 1.36f, 0.58f), 0.085f, 0.075f, 0.085f, 10, 7), c(0xFFF08A8A), Layer.BODY, V3(0f, 1.36f, 0.7f), zBias = 0.03f)
            val smile = (0..10).map { i ->
                val x = -0.2f + 0.4f * i / 10f
                val y = 1.10f + 0.08f * (x / 0.2f) * (x / 0.2f)
                val z = 0.58f * sqrt(1f - (x / 0.62f) * (x / 0.62f) - ((y - 1.45f) / 0.66f) * ((y - 1.45f) / 0.66f)) + 0.012f
                V3(x, y, z)
            }
            add(PartId.MOUTH, Meshes.tube(smile, 0.032f, 7), c(0xFFD6334C), Layer.BODY, V3(0f, 1.08f, 0.58f), zBias = 0.04f)
            add(PartId.MOUTH, Meshes.ellipsoid(V3(0f, 1.15f, 0.54f), 0.15f, 0.05f, 0.05f, 10, 6), c(0xFFB02A3E), Layer.BODY, zBias = 0.03f)
        }

        // ---------------------------------------------------------------- organs
        fun organs() {
            val inside = Layer.INSIDE
            for (s in listOf(-1f, 1f)) {
                val ctr = V3(s * 0.27f, 0.40f, 0f)
                val lung = Meshes.ellipsoid(ctr, 0.24f, 0.33f, 0.2f, 16, 10, Frame.tiltedZ(ctr, s * 0.1f))
                val bronchus = Meshes.tube(listOf(V3(0f, 0.45f, -0.01f), V3(s * 0.1f, 0.38f, 0f), V3(s * 0.2f, 0.34f, 0f)), 0.035f, 6)
                add(PartId.LUNGS, listOf(lung), c(0xFFFF8CA6), setOf(inside), emptySet(), V3(s * 0.28f, 0.45f, 0.21f))
                add(PartId.LUNGS, bronchus, c(0xFFFFD0DB), inside)
            }
            add(PartId.LUNGS, Meshes.tube(listOf(V3(0f, 0.85f, -0.02f), V3(0f, 0.62f, -0.02f), V3(0f, 0.45f, -0.01f)), 0.055f, 8), c(0xFFFFD0DB), Layer.INSIDE)

            val hc = V3(0.09f, 0.14f, 0.14f)
            add(PartId.HEART, listOf(Meshes.ellipsoid(hc, 0.17f, 0.2f, 0.15f, 16, 10, Frame.tiltedZ(hc, -0.4f)), Meshes.ellipsoid(V3(-0.04f, 0.26f, 0.13f), 0.11f, 0.1f, 0.1f, 10, 7)), c(0xFFEF3E55), setOf(inside), emptySet(), V3(0.08f, 0.14f, 0.3f), zBias = 0.05f)
            add(PartId.HEART, Meshes.tube(listOf(V3(0.0f, 0.3f, 0.1f), V3(0.0f, 0.44f, 0.1f), V3(-0.08f, 0.5f, 0.08f), V3(-0.16f, 0.44f, 0.06f)), 0.05f, 8), c(0xFFD92B3F), Layer.INSIDE, zBias = 0.05f)
            add(PartId.HEART, Meshes.tube(listOf(V3(-0.1f, 0.3f, 0.1f), V3(-0.12f, 0.5f, 0.08f), V3(-0.1f, 0.6f, 0.06f)), 0.042f, 8), c(0xFF4F83E8), Layer.INSIDE, zBias = 0.05f)

            val sc = V3(0.2f, -0.1f, 0.12f)
            add(PartId.STOMACH, listOf(Meshes.ellipsoid(sc, 0.2f, 0.14f, 0.13f, 16, 10, Frame.tiltedZ(sc, 1.1f)), Meshes.tube(listOf(V3(0.04f, 0.4f, 0f), V3(0.07f, 0.15f, 0.04f), V3(0.12f, 0.0f, 0.1f)), 0.04f, 8)), c(0xFFFFA05E), setOf(inside), emptySet(), V3(0.2f, -0.1f, 0.26f), zBias = 0.02f)

            val small = ArrayList<V3>()
            val rows = listOf(-0.30f, -0.42f, -0.54f)
            rows.forEachIndexed { k, y ->
                for (i in 0..8) {
                    val f = i / 8f
                    val x = if (k % 2 == 0) -0.3f + 0.6f * f else 0.3f - 0.6f * f
                    small += V3(x, y + 0.035f * sin(i * PI.toFloat()), 0.1f + 0.03f * cos(i * 2f))
                }
            }
            add(PartId.INTESTINES, Meshes.tube(small, 0.06f, 7), c(0xFFFFB6A3), Layer.INSIDE, V3(0f, -0.42f, 0.2f), zBias = 0.02f)
            val large = listOf(
                V3(-0.36f, -0.64f, 0.08f), V3(-0.42f, -0.45f, 0.08f), V3(-0.42f, -0.25f, 0.08f), V3(-0.3f, -0.17f, 0.08f),
                V3(0f, -0.15f, 0.08f), V3(0.3f, -0.17f, 0.08f), V3(0.42f, -0.25f, 0.08f), V3(0.42f, -0.45f, 0.08f), V3(0.36f, -0.64f, 0.08f),
            )
            add(PartId.INTESTINES, Meshes.tube(large, 0.075f, 8), c(0xFFE0896B), Layer.INSIDE, zBias = 0.01f)

            // brain, brain stem and nerves
            val brain = ArrayList<Mesh>()
            val bc = V3(0f, 1.64f, 0f)
            brain += Meshes.ellipsoid(bc, 0.44f, 0.33f, 0.42f, 18, 12)
            val bumps = 30
            for (i in 0 until bumps) {
                val th = i * 2.39996f
                val ph = acosApprox(1f - 2f * ((i + 0.5f) / bumps))
                val p = V3(bc.x + 0.41f * sin(ph) * cos(th), bc.y + 0.3f * cos(ph), bc.z + 0.39f * sin(ph) * sin(th))
                brain += Meshes.sphere(p, 0.085f, 8, 5)
            }
            add(PartId.BRAIN, brain, c(0xFFFF9DBB), setOf(inside), emptySet(), V3(0f, 1.74f, 0.34f), zBias = 0.02f)
            add(PartId.BRAIN, listOf(Meshes.ellipsoid(V3(0f, 1.38f, -0.25f), 0.2f, 0.12f, 0.14f, 10, 7), Meshes.capsule(V3(0f, 1.4f, -0.1f), V3(0f, 1.2f, -0.2f), 0.06f)), c(0xFFF57FA6), Layer.INSIDE)
            val nerveColor = c(0xFFFFD54F)
            add(PartId.BRAIN, Meshes.tube(listOf(V3(0f, 1.2f, -0.2f), V3(0f, 0.7f, -0.2f), V3(0f, 0.0f, -0.19f), V3(0f, -0.55f, -0.18f)), 0.035f, 6), nerveColor, Layer.INSIDE)
            for (s in listOf(-1f, 1f)) {
                add(PartId.BRAIN, Meshes.tube(listOf(V3(0f, 0.5f, -0.19f), V3(s * 0.3f, 0.52f, -0.1f), V3(s * 0.62f, 0.45f, -0.02f), V3(s * 0.82f, -0.06f, 0f), V3(s * 0.94f, -0.58f, 0.06f), V3(s * 0.97f, -0.7f, 0.08f)), 0.022f, 5), nerveColor, Layer.INSIDE)
                add(PartId.BRAIN, Meshes.tube(listOf(V3(0f, -0.5f, -0.18f), V3(s * 0.26f, -0.62f, -0.05f), V3(s * 0.30f, -1.25f, 0f), V3(s * 0.31f, -1.8f, 0.02f)), 0.025f, 5), nerveColor, Layer.INSIDE)
            }
        }

        private fun acosApprox(x: Float) = kotlin.math.acos(x.coerceIn(-1f, 1f))

        // ---------------------------------------------------------------- bones
        fun bones() {
            val bone = c(0xFFF6EDD6)
            val dark = c(0xFF3B3B4F)
            val b = Layer.BONES
            add(PartId.SKULL, listOf(Meshes.ellipsoid(V3(0f, 1.5f, -0.02f), 0.5f, 0.52f, 0.48f, 18, 12), Meshes.ellipsoid(V3(0f, 1.05f, 0.2f), 0.27f, 0.13f, 0.22f, 12, 8)), bone, setOf(b), emptySet(), V3(0f, 1.8f, 0.32f))
            add(PartId.SKULL, listOf(Meshes.ellipsoid(V3(-0.2f, 1.5f, 0.38f), 0.12f, 0.13f, 0.1f, 10, 7), Meshes.ellipsoid(V3(0.2f, 1.5f, 0.38f), 0.12f, 0.13f, 0.1f, 10, 7), Meshes.ellipsoid(V3(0f, 1.3f, 0.45f), 0.045f, 0.065f, 0.04f, 8, 5)), dark, setOf(b), zBias = 0.06f)
            add(PartId.SKULL, Meshes.ellipsoid(V3(0f, 1.13f, 0.36f), 0.2f, 0.04f, 0.06f, 10, 5), c(0xFFFFFFFF), b, zBias = 0.05f)

            val vert = ArrayList<Mesh>()
            val disc = ArrayList<Mesh>()
            val n = 17
            for (i in 0 until n) {
                val y = 0.95f - 0.085f * i
                val z = -0.17f - 0.05f * sin(i / (n - 1f) * 2f * PI.toFloat())
                val grow = 0.07f + 0.05f * (i / (n - 1f))
                vert += Meshes.ellipsoid(V3(0f, y, z), grow + 0.03f, 0.03f, grow, 10, 5)
                disc += Meshes.ellipsoid(V3(0f, y - 0.0425f, z), grow, 0.016f, grow - 0.01f, 8, 4)
            }
            val lumbarY = 0.95f - 0.085f * 12
            add(PartId.SPINE, vert, bone, setOf(b), emptySet(), V3(0f, lumbarY, -0.17f - 0.05f * sin(12f / (n - 1f) * 2f * PI.toFloat()) + 0.1f))
            add(PartId.SPINE, disc, c(0xFFE7B86B), b)
            val pelvis = listOf(-1f, 1f).map { s ->
                val ctr = V3(s * 0.2f, -0.52f, -0.02f)
                Meshes.ellipsoid(ctr, 0.22f, 0.17f, 0.18f, 12, 8, Frame.tiltedZ(ctr, s * -0.3f))
            }
            add(PartId.SPINE, pelvis, c(0xFFEBDDB8), b)

            val ribs = ArrayList<Mesh>()
            for (k in 0 until 6) {
                val y0 = 0.56f - 0.1f * k
                val rx = 0.27f + 0.025f * minOf(k, 4)
                for (s in listOf(-1f, 1f)) {
                    val pts = (0..12).map { j ->
                        val a = PI.toFloat() * j / 12f
                        V3(s * (0.05f + (rx - 0.05f) * sin(a)), y0 - 0.08f * (a / PI.toFloat()), -0.18f + 0.4f * (1f - cos(a)) / 2f)
                    }
                    ribs += Meshes.tube(pts, 0.03f, 6)
                }
            }
            ribs += Meshes.ellipsoid(V3(0f, 0.32f, 0.23f), 0.05f, 0.3f, 0.025f, 8, 8)
            add(PartId.RIBS, ribs, bone, setOf(b), emptySet(), V3(0f, 0.32f, 0.255f))

            for (s in listOf(-1f, 1f)) {
                val sh = V3(s * 0.6f, 0.44f, 0f)
                val el = V3(s * 0.82f, -0.06f, 0f)
                val arm = listOf(
                    Meshes.capsule(sh, el, 0.05f),
                    Meshes.sphere(sh, 0.085f),
                    Meshes.sphere(el, 0.075f),
                    Meshes.capsule(V3(s * 0.83f, -0.08f, 0.03f), V3(s * 0.93f, -0.56f, 0.09f), 0.036f),
                    Meshes.capsule(V3(s * 0.79f, -0.08f, -0.02f), V3(s * 0.9f, -0.56f, 0.03f), 0.03f),
                    Meshes.ellipsoid(V3(s * 0.96f, -0.7f, 0.08f), 0.09f, 0.1f, 0.04f, 10, 6),
                    Meshes.capsule(V3(0f, 0.62f, 0.18f), V3(s * 0.55f, 0.58f, 0.06f), 0.03f),
                ) + (0..2).map { f -> Meshes.capsule(V3(s * (0.9f + 0.05f * f), -0.76f, 0.08f), V3(s * (0.88f + 0.065f * f), -0.92f, 0.08f), 0.02f) }
                add(PartId.ARM_BONES, arm, bone, setOf(b), emptySet(), if (s > 0) V3(s * 0.82f, -0.3f, 0.12f) else null)

                val hip = V3(s * 0.26f, -0.62f, 0f)
                val knee = V3(s * 0.30f, -1.25f, 0.02f)
                val leg = listOf(
                    Meshes.capsule(hip, knee, 0.065f),
                    Meshes.sphere(V3(s * 0.2f, -0.56f, 0f), 0.1f),
                    Meshes.sphere(knee, 0.1f),
                    Meshes.sphere(V3(s * 0.3f, -1.25f, 0.12f), 0.06f),
                    Meshes.capsule(V3(s * 0.3f, -1.27f, 0.02f), V3(s * 0.31f, -1.83f, 0f), 0.05f),
                    Meshes.capsule(V3(s * 0.36f, -1.3f, 0f), V3(s * 0.35f, -1.83f, 0f), 0.025f),
                    Meshes.ellipsoid(V3(s * 0.31f, -1.93f, 0.12f), 0.09f, 0.05f, 0.2f, 10, 6),
                )
                add(PartId.LEG_BONES, leg, bone, setOf(b), emptySet(), if (s > 0) V3(s * 0.31f, -1.55f, 0.1f) else null)
            }
        }

        // ---------------------------------------------------------------- muscles
        fun muscles() {
            val m = Layer.MUSCLES
            val red = c(0xFFE8505B)
            val light = c(0xFFF4838C)
            for (s in listOf(-1f, 1f)) {
                val sh = V3(s * 0.62f, 0.46f, 0f)
                val el = V3(s * 0.82f, -0.06f, 0f)
                val wr = V3(s * 0.94f, -0.58f, 0.06f)
                val mid = sh.lerp(el, 0.5f)
                val arm = listOf(
                    Meshes.sphere(V3(s * 0.68f, 0.42f, 0f), 0.17f, 12, 8),
                    Meshes.ellipsoidAlong(mid + V3(0f, 0f, 0.06f), el - sh, 0.27f, 0.1f, 0.1f),
                    Meshes.ellipsoidAlong(mid + V3(0f, 0f, -0.07f), el - sh, 0.25f, 0.085f, 0.085f),
                    Meshes.ellipsoidAlong(el.lerp(wr, 0.35f), wr - el, 0.27f, 0.09f, 0.085f),
                )
                add(PartId.ARM_MUSCLES, arm, red, setOf(m), emptySet(), if (s > 0) V3(s * 0.75f, 0.12f, 0.17f) else null)

                val hip = V3(s * 0.26f, -0.62f, 0f)
                val knee = V3(s * 0.30f, -1.25f, 0.02f)
                val ank = V3(s * 0.31f, -1.85f, 0f)
                val leg = listOf(
                    Meshes.ellipsoidAlong(hip.lerp(knee, 0.5f) + V3(0f, 0f, 0.03f), knee - hip, 0.36f, 0.18f, 0.17f),
                    Meshes.ellipsoidAlong(knee.lerp(ank, 0.32f) + V3(0f, 0f, -0.03f), ank - knee, 0.3f, 0.13f, 0.12f),
                )
                add(PartId.LEG_MUSCLES, leg, red, setOf(m), emptySet(), if (s > 0) V3(s * 0.3f, -0.95f, 0.2f) else null)

                val tilt = Frame.tiltedZ(V3(s * 0.22f, 0.38f, 0.24f), s * -0.35f)
                add(PartId.CORE_MUSCLES, listOf(Meshes.ellipsoid(V3(s * 0.22f, 0.38f, 0.24f), 0.22f, 0.13f, 0.07f, 12, 8, tilt)), red, setOf(m), emptySet(), if (s > 0) V3(0.22f, 0.4f, 0.34f) else null)
                val abs = (0..2).map { r -> Meshes.ellipsoid(V3(s * 0.1f, 0.12f - 0.15f * r, 0.3f), 0.095f, 0.068f, 0.05f, 10, 6) }
                add(PartId.CORE_MUSCLES, abs, light, setOf(m), emptySet(), if (s > 0) V3(0.1f, -0.03f, 0.37f) else null)
                add(PartId.CORE_MUSCLES, Meshes.ellipsoid(V3(s * 0.41f, -0.08f, 0.1f), 0.1f, 0.3f, 0.2f, 10, 8), red, Layer.MUSCLES)
            }
        }
    }
}
