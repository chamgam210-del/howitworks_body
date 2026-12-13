package com.howitworks.body.engine

import kotlin.math.PI
import kotlin.math.abs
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

    fun build(): List<Part3D> = ChildBody.build() + Builder().apply {
        ghostSkin()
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
            gloss: Float = 0.25f,
        ) {
            parts += Part3D(id, Mesh.merge(meshes), color, solidIn, ghostIn, anchor, isSkin, zBias, gloss)
        }

        fun add(id: PartId?, mesh: Mesh, color: Int, layer: Layer, anchor: V3? = null, zBias: Float = 0f, gloss: Float = 0.25f) =
            add(id, listOf(mesh), color, setOf(layer), emptySet(), anchor, false, zBias, gloss)

        fun add(id: PartId?, meshes: List<Mesh>, color: Int, layer: Layer, anchor: V3? = null, zBias: Float = 0f, gloss: Float = 0.25f) =
            add(id, meshes, color, setOf(layer), emptySet(), anchor, false, zBias, gloss)

        // ---------------------------------------------------------------- skin & clothes
        private fun headZ(x: Float, y: Float): Float {
            val t = 1f - (x / 0.64f) * (x / 0.64f) - ((y - 1.46f) / 0.68f) * ((y - 1.46f) / 0.68f)
            return 0.02f + 0.61f * sqrt(maxOf(t, 0f))
        }

        fun ghostSkin() {
            val skinTone = c(0xFFFFCBA4)
            val grid = SdfBody.grid(0.05f)
            add(null, listOf(SdfBody.clip(SdfBody.surface(grid, 0f, 2)) { _, _, _ -> 1f }), skinTone, emptySet(), ALL_GHOST, null, isSkin = true)
        }

        @Suppress("unused")
        fun skinAndClothes() {
            val skin = PartId.SKIN
            val skinTone = c(0xFFFFCBA4)
            val grid = SdfBody.grid(0.05f)

            add(skin, listOf(SdfBody.clip(SdfBody.surface(grid, 0f)) { _, _, _ -> 1f }), skinTone, setOf(Layer.BODY), emptySet(), null, isSkin = true, gloss = 0.05f)
            add(null, listOf(SdfBody.clip(SdfBody.surface(grid, 0f, 2)) { _, _, _ -> 1f }), skinTone, emptySet(), ALL_GHOST, null, isSkin = true)

            // shorts: a slab of the body pushed out a little
            val shorts = SdfBody.clip(SdfBody.surface(grid, 0.034f)) { x, y, _ -> minOf(y + 1.0f, -0.22f - y, 0.62f - abs(x)) }
            add(skin, listOf(shorts), c(0xFF3F7BFF), setOf(Layer.BODY), emptySet(), null, gloss = 0.05f)

            // shirt: torso plus short sleeves, with a round neck
            val shirt = SdfBody.clip(SdfBody.surface(grid, 0.055f)) { x, y, z ->
                val ax = abs(x)
                val closerToTrunk = SdfBody.arms(x, y, z) - SdfBody.trunk(x, y, z)
                val torso = minOf(y + 0.30f, 0.80f - y, closerToTrunk * 2f)
                val wx = ax - 0.62f; val wy = y - 0.46f
                val t = wx * 0.359f + wy * -0.933f
                val radial = sqrt(maxOf(wx * wx + wy * wy + z * z - t * t, 0f))
                val sleeve = minOf(0.27f - t, t + 0.34f, 0.30f - radial)
                val neck = if (y > 0.4f) sqrt(x * x + z * z) - 0.30f else 1f
                minOf(maxOf(torso, sleeve), neck, 0.80f - y)
            }
            add(skin, listOf(shirt), c(0xFFFF7A3D), setOf(Layer.BODY), emptySet(), V3(0f, 0.25f, 0.46f), gloss = 0.05f)

            // shoes with a white sole
            val shoes = SdfBody.clip(SdfBody.surface(grid, 0.05f)) { _, y, _ -> -1.80f - y }
            add(skin, listOf(shoes), c(0xFFE5484D), setOf(Layer.BODY), emptySet(), null, gloss = 0.35f)
            val soles = SdfBody.clip(SdfBody.surface(grid, 0.075f)) { _, y, _ -> -2.0f - y }
            add(skin, listOf(soles), c(0xFFFFFFFF), setOf(Layer.BODY), emptySet(), null, gloss = 0.1f)

            // hair: the head pushed out and trimmed along a wavy fringe
            val hair = SdfBody.clip(SdfBody.surface(grid, 0.05f)) { x, y, z ->
                val ax = abs(x)
                val u = ((0.22f - z) / 0.75f).coerceIn(0f, 1f)
                val t = u * u * (3f - 2f * u)
                val front = 1.80f - 0.07f * (0.5f + 0.5f * sin(x * 15f))
                val back = 1.12f
                val side = 0.26f * (ax / 0.64f) * (ax / 0.64f) * (ax / 0.64f)
                (y - (front + (back - front) * t - side)).coerceAtMost(y - 0.95f)
            }
            add(skin, listOf(hair), c(0xFF6B4226), setOf(Layer.BODY), emptySet(), null, gloss = 0.12f)
            val tuft = Meshes.tube(
                listOf(V3(0.0f, 2.06f, 0.05f), V3(0.03f, 2.2f, 0.08f), V3(0.11f, 2.29f, 0.1f), V3(0.2f, 2.28f, 0.1f)),
                10,
            ) { 0.075f * (1f - 0.8f * it) + 0.012f }
            add(skin, listOf(tuft), c(0xFF6B4226), setOf(Layer.BODY), emptySet(), null, gloss = 0.12f)
        }

        // ---------------------------------------------------------------- face (body layer)
        fun face() {
            val tone = c(0xFFFFCBA4)
            for (s in listOf(-1f, 1f)) {
                val ex = s * 0.235f
                val ey = 1.55f
                val ez = headZ(ex, ey) - 0.10f
                add(PartId.EYES, listOf(Meshes.ellipsoid(V3(ex, ey, ez), 0.135f, 0.155f, 0.115f, 28, 18)), c(0xFFFFFFFF), BODY, emptySet(), V3(ex, ey, ez + 0.22f), zBias = 0.02f, gloss = 0.1f)
                add(PartId.EYES, Meshes.ellipsoid(V3(ex + s * 0.008f, ey - 0.005f, ez + 0.075f), 0.108f, 0.122f, 0.06f, 24, 14), c(0xFF2F9BE0), Layer.BODY, zBias = 0.04f, gloss = 0.1f)
                add(PartId.EYES, Meshes.ellipsoid(V3(ex + s * 0.008f, ey - 0.005f, ez + 0.11f), 0.068f, 0.078f, 0.04f, 20, 12), c(0xFF1B1B3A), Layer.BODY, zBias = 0.06f, gloss = 0f)
                add(PartId.EYES, Meshes.sphere(V3(ex - 0.035f * s, ey + 0.055f, ez + 0.165f), 0.03f, 12, 8), c(0xFFFFFFFF), Layer.BODY, zBias = 0.08f, gloss = 0f)
                add(PartId.EYES, Meshes.sphere(V3(ex + 0.04f * s, ey - 0.05f, ez + 0.155f), 0.015f, 10, 6), c(0xFFFFFFFF), Layer.BODY, zBias = 0.08f, gloss = 0f)
                val brow = (0..8).map { i ->
                    val f = i / 8f
                    val x = ex + s * (0.13f - 0.26f * f)
                    val y = 1.80f + 0.045f * sin(f * PI.toFloat()) - 0.02f * f
                    V3(x, y, headZ(x, y) - 0.005f)
                }
                add(PartId.EYES, Meshes.tube(brow, 0.026f, 8), c(0xFF6B4226), Layer.BODY, zBias = 0.03f, gloss = 0f)
                add(PartId.EARS, listOf(Meshes.ellipsoid(V3(s * 0.64f, 1.45f, -0.02f), 0.1f, 0.17f, 0.14f, 20, 12), Meshes.ellipsoid(V3(s * 0.69f, 1.45f, 0f), 0.04f, 0.1f, 0.08f, 12, 8)), tone, BODY, emptySet(), V3(s * 0.76f, 1.45f, 0f), isSkin = true, gloss = 0.05f)
                add(null, Meshes.ellipsoid(V3(s * 0.40f, 1.27f, headZ(s * 0.40f, 1.27f) - 0.075f), 0.085f, 0.055f, 0.075f, 16, 10), c(0xFFFFA3AE), Layer.BODY, zBias = 0.01f)
            }
            add(PartId.NOSE, Meshes.ellipsoid(V3(0f, 1.37f, headZ(0f, 1.36f) - 0.02f), 0.078f, 0.068f, 0.082f, 20, 14), c(0xFFF58C8C), Layer.BODY, V3(0f, 1.37f, 0.78f), zBias = 0.03f, gloss = 0.35f)
            val smile = (0..14).map { i ->
                val x = -0.2f + 0.40f * i / 14f
                val y = 1.115f + 0.09f * (x / 0.2f) * (x / 0.2f)
                V3(x, y, headZ(x, y) - 0.004f)
            }
            add(PartId.MOUTH, Meshes.ellipsoid(V3(0f, 1.165f, headZ(0f, 1.165f) - 0.045f), 0.17f, 0.085f, 0.05f, 24, 12, Frame.tiltedZ(V3(0f, 1.165f, headZ(0f, 1.165f) - 0.045f), 0f)), c(0xFF7C1B33), Layer.BODY, V3(0f, 1.10f, 0.66f), zBias = 0.03f, gloss = 0f)
            add(PartId.MOUTH, Meshes.ellipsoid(V3(0f, 1.20f, headZ(0f, 1.20f) - 0.035f), 0.11f, 0.022f, 0.04f, 16, 8), c(0xFFFFFFFF), Layer.BODY, zBias = 0.05f, gloss = 0f)
            add(PartId.MOUTH, Meshes.ellipsoid(V3(0f, 1.115f, headZ(0f, 1.115f) - 0.05f), 0.075f, 0.032f, 0.04f, 14, 8), c(0xFFFF7C93), Layer.BODY, zBias = 0.05f, gloss = 0.2f)
            add(PartId.MOUTH, Meshes.tube(smile, 0.024f, 8), c(0xFFB02A44), Layer.BODY, zBias = 0.07f, gloss = 0.1f)
        }

        // ---------------------------------------------------------------- organs
        fun organs() {
            val inside = Layer.INSIDE
            val pink = c(0xFFFFD0DB)

            for (s in listOf(-1f, 1f)) {
                add(PartId.LUNGS, listOf(Shapes.lung(s, withNotch = s > 0f)), c(0xFFFF8CA6), setOf(inside), emptySet(), V3(s * 0.28f, 0.45f, 0.21f), gloss = 0.3f)
                val bronchus = Meshes.tube(listOf(V3(s * 0.02f, 0.47f, -0.02f), V3(s * 0.09f, 0.42f, -0.01f), V3(s * 0.19f, 0.37f, 0f)), 0.034f, 7)
                add(PartId.LUNGS, bronchus, pink, inside, gloss = 0.2f)
            }
            add(PartId.LUNGS, Meshes.tube(listOf(V3(0f, 0.9f, -0.02f), V3(0f, 0.68f, -0.02f), V3(0f, 0.47f, -0.02f)), 0.052f, 8), pink, Layer.INSIDE, gloss = 0.2f)

            add(PartId.HEART, listOf(Shapes.heart(V3(0.085f, 0.145f, 0.13f), 0.44f, 0.3f)), c(0xFFEF3E55), setOf(inside), emptySet(), V3(0.08f, 0.14f, 0.30f), zBias = 0.05f, gloss = 0.5f)
            add(PartId.HEART, Meshes.tube(listOf(V3(0.0f, 0.28f, 0.08f), V3(0.0f, 0.44f, 0.08f), V3(-0.08f, 0.52f, 0.06f), V3(-0.17f, 0.45f, 0.04f)), 0.05f, 8), c(0xFFD92B3F), Layer.INSIDE, zBias = 0.05f, gloss = 0.4f)
            add(PartId.HEART, Meshes.tube(listOf(V3(-0.1f, 0.26f, 0.08f), V3(-0.12f, 0.5f, 0.07f), V3(-0.1f, 0.64f, 0.05f)), 0.042f, 8), c(0xFF4F83E8), Layer.INSIDE, zBias = 0.05f, gloss = 0.4f)

            add(PartId.STOMACH, listOf(Shapes.stomach()), c(0xFFFFA05E), setOf(inside), emptySet(), V3(0.2f, -0.1f, 0.27f), zBias = 0.02f, gloss = 0.4f)
            add(PartId.STOMACH, Meshes.tube(listOf(V3(0.0f, 0.45f, -0.01f), V3(0.04f, 0.22f, 0.04f), V3(0.13f, 0.06f, 0.1f), V3(0.2f, 0.0f, 0.12f)), 0.032f, 8), c(0xFFFFC08E), Layer.INSIDE, zBias = 0.02f, gloss = 0.3f)

            val small = ArrayList<V3>()
            val rows = 5
            for (k in 0 until rows) {
                val y = -0.27f - 0.072f * k
                for (i in 0..11) {
                    val f = i / 11f
                    val x = if (k % 2 == 0) -0.27f + 0.54f * f else 0.27f - 0.54f * f
                    small += V3(x, y + 0.03f * sin(f * 3f * PI.toFloat() + k), 0.1f + 0.035f * cos(f * 5f + k))
                }
            }
            add(PartId.INTESTINES, Meshes.tube(small, 0.04f, 8), c(0xFFFFB6A3), Layer.INSIDE, V3(0f, -0.42f, 0.2f), zBias = 0.02f, gloss = 0.4f)
            val large = listOf(
                V3(-0.36f, -0.66f, 0.08f), V3(-0.43f, -0.48f, 0.08f), V3(-0.43f, -0.27f, 0.08f), V3(-0.33f, -0.16f, 0.08f),
                V3(-0.15f, -0.13f, 0.09f), V3(0.15f, -0.13f, 0.09f), V3(0.33f, -0.16f, 0.08f), V3(0.43f, -0.27f, 0.08f), V3(0.43f, -0.48f, 0.08f), V3(0.36f, -0.66f, 0.08f),
            )
            add(PartId.INTESTINES, Shapes.segmentedTube(large, 0.07f, 15), c(0xFFE0896B), Layer.INSIDE, zBias = 0.01f, gloss = 0.3f)

            // brain, brain stem and nerves
            val (brain, stem) = Shapes.brain(V3(0f, 1.64f, 0f))
            add(PartId.BRAIN, listOf(brain), c(0xFFFF9DBB), setOf(inside), emptySet(), V3(0f, 1.76f, 0.34f), zBias = 0.02f, gloss = 0.4f)
            add(PartId.BRAIN, listOf(stem), c(0xFFF57FA6), Layer.INSIDE, gloss = 0.3f)
            val nerveColor = c(0xFFFFD54F)
            add(PartId.BRAIN, Meshes.tube(listOf(V3(0f, 1.24f, -0.2f), V3(0f, 0.7f, -0.2f), V3(0f, 0.0f, -0.19f), V3(0f, -0.55f, -0.18f)), 0.04f, 7), nerveColor, Layer.INSIDE, gloss = 0.4f)
            for (s in listOf(-1f, 1f)) {
                add(PartId.BRAIN, Meshes.tube(listOf(V3(0f, 0.5f, -0.19f), V3(s * 0.3f, 0.52f, -0.1f), V3(s * 0.62f, 0.45f, -0.02f), V3(s * 0.82f, -0.06f, 0f), V3(s * 0.94f, -0.58f, 0.06f), V3(s * 0.97f, -0.7f, 0.08f)), 0.024f, 6), nerveColor, Layer.INSIDE, gloss = 0.4f)
                add(PartId.BRAIN, Meshes.tube(listOf(V3(0f, -0.5f, -0.18f), V3(s * 0.26f, -0.62f, -0.05f), V3(s * 0.30f, -1.25f, 0f), V3(s * 0.31f, -1.8f, 0.02f)), 0.027f, 6), nerveColor, Layer.INSIDE, gloss = 0.4f)
            }
        }

        // ---------------------------------------------------------------- bones
        fun bones() {
            val bone = c(0xFFF6EDD6)
            val dark = c(0xFF3B3B4F)
            val b = Layer.BONES
            add(PartId.SKULL, listOf(Meshes.ellipsoid(V3(0f, 1.53f, -0.02f), 0.53f, 0.54f, 0.5f, 20, 14), Meshes.ellipsoid(V3(0f, 1.22f, 0.19f), 0.32f, 0.19f, 0.26f, 16, 10), Meshes.ellipsoid(V3(0f, 1.03f, 0.18f), 0.27f, 0.11f, 0.22f, 14, 8)), bone, setOf(b), emptySet(), V3(0f, 1.82f, 0.32f), gloss = 0.3f)
            add(PartId.SKULL, listOf(Meshes.ellipsoid(V3(-0.2f, 1.5f, 0.38f), 0.13f, 0.14f, 0.1f, 14, 9), Meshes.ellipsoid(V3(0.2f, 1.5f, 0.38f), 0.13f, 0.14f, 0.1f, 14, 9), Meshes.ellipsoid(V3(0f, 1.3f, 0.45f), 0.05f, 0.07f, 0.04f, 10, 6)), dark, setOf(b), zBias = 0.06f, gloss = 0.05f)
            val teeth = ArrayList<Mesh>()
            for (i in -3..3) {
                val x = i * 0.062f
                val z = 0.43f - 0.012f * i * i
                teeth += Meshes.ellipsoid(V3(x, 1.135f, z), 0.03f, 0.042f, 0.024f, 8, 6)
                teeth += Meshes.ellipsoid(V3(x, 1.085f, z - 0.01f), 0.028f, 0.036f, 0.022f, 8, 6)
            }
            add(PartId.SKULL, teeth, c(0xFFFFFFFF), setOf(b), zBias = 0.05f, gloss = 0.4f)

            val vert = ArrayList<Mesh>()
            val disc = ArrayList<Mesh>()
            val n = 17
            for (i in 0 until n) {
                val y = 0.95f - 0.085f * i
                val z = -0.17f - 0.05f * sin(i / (n - 1f) * 2f * PI.toFloat())
                val grow = 0.07f + 0.05f * (i / (n - 1f))
                vert += Meshes.ellipsoid(V3(0f, y, z), grow + 0.03f, 0.033f, grow, 12, 6)
                vert += Meshes.ellipsoid(V3(0f, y - 0.01f, z - grow - 0.02f), 0.028f, 0.03f, 0.04f, 8, 5)
                disc += Meshes.ellipsoid(V3(0f, y - 0.0425f, z), grow, 0.016f, grow - 0.01f, 10, 4)
            }
            val lumbarY = 0.95f - 0.085f * 12
            add(PartId.SPINE, vert, bone, setOf(b), emptySet(), V3(0f, lumbarY, -0.17f - 0.05f * sin(12f / (n - 1f) * 2f * PI.toFloat()) + 0.1f), gloss = 0.3f)
            add(PartId.SPINE, disc, c(0xFFE7B86B), b)
            val pelvis = ArrayList<Mesh>()
            for (s in listOf(-1f, 1f)) {
                val ctr = V3(s * 0.2f, -0.5f, -0.02f)
                pelvis += Meshes.ellipsoid(ctr, 0.22f, 0.16f, 0.15f, 16, 10, Frame.tiltedZ(ctr, s * -0.35f))
            }
            pelvis += Meshes.ellipsoid(V3(0f, -0.66f, -0.14f), 0.1f, 0.1f, 0.05f, 10, 8)
            add(PartId.SPINE, pelvis, c(0xFFEBDDB8), b, gloss = 0.3f)

            val ribs = ArrayList<Mesh>()
            for (k in 0 until 6) {
                val y0 = 0.58f - 0.1f * k
                val rx = 0.27f + 0.025f * minOf(k, 4)
                for (s in listOf(-1f, 1f)) {
                    val pts = (0..14).map { j ->
                        val a = PI.toFloat() * j / 14f
                        V3(s * (0.05f + (rx - 0.05f) * sin(a)), y0 - 0.08f * (a / PI.toFloat()), -0.18f + 0.4f * (1f - cos(a)) / 2f)
                    }
                    ribs += Meshes.tube(pts, 0.032f, 6)
                }
            }
            ribs += Meshes.ellipsoid(V3(0f, 0.32f, 0.23f), 0.05f, 0.3f, 0.028f, 10, 10)
            add(PartId.RIBS, ribs, bone, setOf(b), emptySet(), V3(0f, 0.32f, 0.255f), gloss = 0.3f)

            for (s in listOf(-1f, 1f)) {
                val sh = V3(s * 0.6f, 0.44f, 0f)
                val el = V3(s * 0.82f, -0.06f, 0f)
                val arm = ArrayList<Mesh>()
                arm += Meshes.sphere(sh, 0.09f, 12, 8)
                arm += Shapes.bone(sh, el, 0.045f)
                arm += Shapes.bone(V3(s * 0.83f, -0.08f, 0.03f), V3(s * 0.93f, -0.56f, 0.09f), 0.032f)
                arm += Shapes.bone(V3(s * 0.79f, -0.08f, -0.02f), V3(s * 0.9f, -0.56f, 0.03f), 0.028f)
                arm += Meshes.ellipsoid(V3(s * 0.955f, -0.68f, 0.08f), 0.085f, 0.1f, 0.04f, 10, 6)
                arm += Meshes.capsule(V3(0f, 0.62f, 0.18f), V3(s * 0.55f, 0.58f, 0.06f), 0.03f)
                for (f in 0..3) arm += Meshes.capsule(V3(s * (0.9f + 0.045f * f), -0.75f, 0.08f), V3(s * (0.88f + 0.06f * f), -0.93f, 0.08f), 0.02f)
                arm += Meshes.capsule(V3(s * 0.88f, -0.7f, 0.09f), V3(s * 0.82f, -0.84f, 0.15f), 0.022f)
                add(PartId.ARM_BONES, arm, bone, setOf(b), emptySet(), if (s > 0) V3(s * 0.82f, -0.3f, 0.12f) else null, gloss = 0.3f)

                val hip = V3(s * 0.26f, -0.62f, 0f)
                val knee = V3(s * 0.30f, -1.25f, 0.02f)
                val leg = ArrayList<Mesh>()
                leg += Shapes.bone(hip, knee, 0.062f)
                leg += Meshes.sphere(V3(s * 0.2f, -0.56f, 0f), 0.105f, 12, 8)
                leg += Meshes.sphere(V3(s * 0.3f, -1.25f, 0.13f), 0.065f, 10, 7)
                leg += Shapes.bone(V3(s * 0.3f, -1.29f, 0.02f), V3(s * 0.31f, -1.83f, 0f), 0.048f)
                leg += Shapes.bone(V3(s * 0.37f, -1.32f, 0f), V3(s * 0.36f, -1.83f, 0f), 0.026f)
                leg += Meshes.ellipsoid(V3(s * 0.31f, -1.93f, 0.1f), 0.09f, 0.05f, 0.17f, 10, 6)
                for (t in 0..4) leg += Meshes.sphere(V3(s * (0.255f + 0.04f * t), -1.95f, 0.27f - 0.01f * kotlin.math.abs(t - 2)), 0.026f, 8, 5)
                add(PartId.LEG_BONES, leg, bone, setOf(b), emptySet(), if (s > 0) V3(s * 0.31f, -1.55f, 0.1f) else null, gloss = 0.3f)
            }
        }

        // ---------------------------------------------------------------- muscles
        fun muscles() {
            val m = Layer.MUSCLES
            val red = c(0xFFE8505B)
            val light = c(0xFFF4838C)
            val deep = c(0xFFC23B4B)
            val tendon = c(0xFFFFE3BF)
            add(PartId.CORE_MUSCLES, listOf(Meshes.ellipsoid(V3(0f, 0.08f, -0.02f), 0.47f, 0.7f, 0.25f, 20, 14), Meshes.ellipsoid(V3(0f, -0.42f, 0f), 0.42f, 0.28f, 0.22f, 16, 10)), deep, m, gloss = 0.2f)
            for (s in listOf(-1f, 1f)) {
                val sh = V3(s * 0.62f, 0.46f, 0f)
                val el = V3(s * 0.82f, -0.06f, 0f)
                val wr = V3(s * 0.94f, -0.58f, 0.06f)
                val up = (el - sh).normalized()
                val low = (wr - el).normalized()
                add(PartId.ARM_MUSCLES, listOf(Meshes.capsule(sh, el, 0.075f, 0.065f), Meshes.capsule(el, wr, 0.065f, 0.05f)), deep, m, gloss = 0.2f)
                val arm = listOf(
                    Meshes.ellipsoid(V3(s * 0.68f, 0.41f, 0f), 0.18f, 0.2f, 0.17f, 16, 10, Frame.tiltedZ(V3(s * 0.68f, 0.41f, 0f), s * -0.35f)),
                    Shapes.spindle(sh + up * 0.08f + V3(0f, 0f, 0.07f), el - up * 0.08f + V3(0f, 0f, 0.05f), 0.115f, 0.1f),
                    Shapes.spindle(sh + up * 0.08f + V3(0f, 0f, -0.075f), el - up * 0.06f + V3(0f, 0f, -0.06f), 0.1f, 0.095f),
                    Shapes.spindle(el + low * 0.03f + V3(0f, 0f, 0.03f), wr - low * 0.08f, 0.1f, 0.085f, 0.3f),
                )
                add(PartId.ARM_MUSCLES, arm, red, setOf(m), emptySet(), if (s > 0) V3(s * 0.75f, 0.12f, 0.17f) else null, gloss = 0.35f)
                add(PartId.ARM_MUSCLES, listOf(Shapes.tendon(el - up * 0.1f + V3(0f, 0f, 0.05f), el + V3(0f, 0f, 0.04f)), Shapes.tendon(wr - low * 0.1f, wr + low * 0.03f)), tendon, m, gloss = 0.2f)

                val hip = V3(s * 0.26f, -0.62f, 0f)
                val knee = V3(s * 0.30f, -1.25f, 0.02f)
                val ank = V3(s * 0.31f, -1.85f, 0f)
                val ud = (knee - hip).normalized()
                val ld = (ank - knee).normalized()
                add(PartId.LEG_MUSCLES, listOf(Meshes.capsule(hip, knee, 0.11f, 0.085f), Meshes.capsule(knee, ank, 0.085f, 0.06f)), deep, m, gloss = 0.2f)
                val leg = listOf(
                    Shapes.spindle(hip + ud * 0.02f + V3(0f, 0f, 0.07f), knee - ud * 0.08f + V3(0f, 0f, 0.06f), 0.19f, 0.15f),
                    Shapes.spindle(hip + ud * 0.04f + V3(0f, 0f, -0.08f), knee - ud * 0.08f + V3(0f, 0f, -0.07f), 0.16f, 0.12f),
                    Shapes.spindle(knee + ld * 0.03f + V3(0f, 0f, -0.05f), ank - ld * 0.3f + V3(0f, 0f, -0.04f), 0.13f, 0.11f, 0.3f),
                    Shapes.spindle(knee + ld * 0.08f + V3(0f, 0f, 0.05f), ank - ld * 0.25f + V3(0f, 0f, 0.04f), 0.085f, 0.07f, 0.35f),
                )
                add(PartId.LEG_MUSCLES, leg, red, setOf(m), emptySet(), if (s > 0) V3(s * 0.3f, -0.95f, 0.22f) else null, gloss = 0.35f)
                add(PartId.LEG_MUSCLES, listOf(Shapes.tendon(knee - ud * 0.1f + V3(0f, 0f, 0.07f), knee + V3(0f, 0f, 0.1f), 0.03f), Shapes.tendon(ank - ld * 0.32f + V3(0f, 0f, -0.04f), ank + V3(0f, -0.02f, -0.03f), 0.03f)), tendon, m, gloss = 0.2f)

                val pecC = V3(s * 0.22f, 0.4f, 0.2f)
                add(PartId.CORE_MUSCLES, listOf(Meshes.ellipsoid(pecC, 0.25f, 0.15f, 0.11f, 16, 10, Frame.tiltedZ(pecC, s * -0.3f))), red, setOf(m), emptySet(), if (s > 0) V3(0.22f, 0.4f, 0.35f) else null, gloss = 0.35f)
                val abs = (0..3).map { r -> Meshes.ellipsoid(V3(s * 0.085f, 0.2f - 0.15f * r, 0.26f), 0.085f, 0.068f, 0.06f, 12, 8) }
                add(PartId.CORE_MUSCLES, abs, light, setOf(m), emptySet(), if (s > 0) V3(0.08f, -0.03f, 0.38f) else null, gloss = 0.35f)
                val side = V3(s * 0.4f, -0.02f, 0.06f)
                add(PartId.CORE_MUSCLES, listOf(Meshes.ellipsoid(side, 0.11f, 0.32f, 0.2f, 12, 10, Frame.tiltedZ(side, s * 0.12f)), Meshes.ellipsoid(V3(s * 0.3f, 0.4f, -0.3f), 0.2f, 0.28f, 0.07f, 12, 10), Meshes.ellipsoid(V3(s * 0.2f, -0.6f, -0.2f), 0.2f, 0.18f, 0.17f, 12, 10), Meshes.ellipsoid(V3(s * 0.2f, -0.52f, 0.1f), 0.2f, 0.15f, 0.12f, 12, 10)), red, Layer.MUSCLES, gloss = 0.35f)
            }
            add(PartId.CORE_MUSCLES, Meshes.ellipsoid(V3(0f, 0.5f, -0.3f), 0.32f, 0.3f, 0.07f, 12, 10), light, Layer.MUSCLES, gloss = 0.35f)
        }
    }
}
