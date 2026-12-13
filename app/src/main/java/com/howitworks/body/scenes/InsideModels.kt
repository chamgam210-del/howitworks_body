package com.howitworks.body.scenes

import com.howitworks.body.content.BodyRegion
import com.howitworks.body.content.SystemId
import com.howitworks.body.engine.Frame
import com.howitworks.body.engine.Layer
import com.howitworks.body.engine.LowPoly
import com.howitworks.body.engine.Mesh
import com.howitworks.body.engine.Meshes
import com.howitworks.body.engine.Part3D
import com.howitworks.body.engine.Section
import com.howitworks.body.engine.V3
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.sin

/** One inside picture: chunky bright low-poly parts, tagged with the [SystemId] ordinal of the system each belongs to. */
class InsideModel(
    val parts: List<Part3D>,
    val yaw: Float,
    val pitch: Float,
    val zoom: Float,
    /** How far the model gently sways left and right while idle, in radians. */
    val sway: Float = 0.3f,
)

/**
 * The bright low-poly "insides": a see-inside arm, eye and heart-and-lungs, generated in code (original, no assets).
 * A real model dropped in as `assets/models/<region>.glb` replaces any of these, see [com.howitworks.body.engine.ModelAssets].
 */
object InsideModels {
    /** Which system a mesh named [name] belongs to when it comes from a GLB file, or null. */
    fun systemFor(name: String): SystemId? {
        val n = name.lowercase()
        return when {
            "muscle" in n -> SystemId.MUSCLES
            "bone" in n || "skeleton" in n -> SystemId.BONES
            "blood" in n || "vessel" in n || "artery" in n || "vein" in n -> SystemId.BLOOD
            "nerve" in n || "brain" in n -> SystemId.NERVES
            "see" in n || "eye" in n || "lens" in n || "retina" in n -> SystemId.SEEING
            "pump" in n || "heart" in n -> SystemId.PUMP
            "lung" in n || "trachea" in n -> SystemId.LUNGS
            else -> null
        }
    }

    /** A model for [region] from `assets/models/<region>.glb` when one exists, otherwise the code-built low-poly one. */
    fun load(context: android.content.Context, region: BodyRegion): InsideModel {
        val file = when (region) { BodyRegion.ARM -> "arm"; BodyRegion.EYE -> "eye"; BodyRegion.HEART -> "heart" }
        val data = com.howitworks.body.engine.ModelAssets.bytes(context, file)
        if (data != null) {
            val parts = try { fromGlb(com.howitworks.body.engine.Glb.parse(data)) } catch (_: Exception) { null }
            if (parts != null) return InsideModel(parts, yaw = 0.15f, pitch = 0.08f, zoom = 0.95f)
        }
        return build(region)
    }

    fun fromGlb(meshes: List<com.howitworks.body.engine.GlbMesh>): List<Part3D>? {
        if (meshes.isEmpty()) return null
        val layers = setOf(Layer.BODY)
        return com.howitworks.body.engine.Glb.fit(meshes, 3.6f, 0f, centreY = true).map { g ->
            Part3D(null, LowPoly.faceted(g.mesh), g.color, layers, emptySet(), null, false, 0f, 0.3f, systemFor(g.name)?.ordinal ?: -1)
        }
    }

    fun build(region: BodyRegion): InsideModel = when (region) {
        BodyRegion.ARM -> arm()
        BodyRegion.EYE -> eye()
        BodyRegion.HEART -> heart()
    }

    private fun tag(s: SystemId) = s.ordinal

    private val Skin = 0xFFFFB98A.toInt()
    private val SkinInside = 0xFFFF8E7A.toInt()
    private val SkinRim = 0xFFFFE0C4.toInt()
    private val BoneColor = 0xFFFFF3D1.toInt()
    private val MuscleA = 0xFFFF5F86.toInt()
    private val MuscleB = 0xFFFF9747.toInt()
    private val Artery = 0xFFFF3B4E.toInt()
    private val Vein = 0xFF3D7BFF.toInt()
    private val Nerve = 0xFFFFD21F.toInt()

    private class Builder {
        val parts = ArrayList<Part3D>()
        fun add(meshes: List<Mesh>, color: Int, tag: Int = -1, gloss: Float = 0.3f, pulse: Int = -1, amp: Float = 0f, pivot: V3? = null, ghost: Boolean = false, zBias: Float = 0f) {
            val layers = setOf(Layer.BODY)
            parts += Part3D(
                null, Mesh.merge(meshes), color,
                if (ghost) emptySet() else layers, if (ghost) layers else emptySet(),
                null, false, zBias, gloss, tag, pulse, amp, pivot,
            )
        }
        fun add(mesh: Mesh, color: Int, tag: Int = -1, gloss: Float = 0.3f, pulse: Int = -1, amp: Float = 0f, pivot: V3? = null) =
            add(listOf(mesh), color, tag, gloss, pulse, amp, pivot)
    }

    /** A smooth polyline through a few corner points, with arc-length lookups. */
    private class Path(corners: List<V3>) {
        val pts: List<V3>
        private val cum: FloatArray

        init {
            var p = corners
            repeat(3) {
                val q = ArrayList<V3>()
                q += p.first()
                for (i in 0 until p.size - 1) { q += p[i].lerp(p[i + 1], 0.25f); q += p[i].lerp(p[i + 1], 0.75f) }
                q += p.last()
                p = q
            }
            pts = p
            cum = FloatArray(p.size)
            for (i in 1 until p.size) cum[i] = cum[i - 1] + (p[i] - p[i - 1]).length()
        }

        val length get() = cum.last()

        fun at(u: Float): V3 {
            val d = u.coerceIn(0f, 1f) * length
            var i = 1
            while (i < cum.size - 1 && cum[i] < d) i++
            val f = ((d - cum[i - 1]) / (cum[i] - cum[i - 1]).coerceAtLeast(1e-5f)).coerceIn(0f, 1f)
            return pts[i - 1].lerp(pts[i], f)
        }

        fun tangent(u: Float): V3 = (at(u + 0.02f) - at(u - 0.02f)).normalized()
        fun normal(u: Float): V3 { val t = tangent(u); return V3(-t.y, t.x, 0f) }

        /** A line that runs along the path, [off] to the side and [z] towards the viewer. */
        fun lane(u0: Float, u1: Float, off: Float, z: Float, wiggle: Float = 0f, n: Int = 14): List<V3> = (0..n).map { k ->
            val u = u0 + (u1 - u0) * k / n
            at(u) + normal(u) * off + V3.Z * (z + wiggle * sin(k * 1.3f))
        }
    }

    // ------------------------------------------------------------------------------------------------ arm
    private fun arm(): InsideModel {
        val b = Builder()
        val path = Path(listOf(V3(-1.35f, 1.0f, 0f), V3(-0.15f, -0.9f, 0f), V3(1.35f, 0.65f, 0f)))
        val radius = { t: Float -> 0.64f - 0.26f * t }
        // offsets are given for the fat upper arm and shrink with the arm
        fun k(u: Float) = radius(u) / 0.64f
        fun lane(u0: Float, u1: Float, off: Float, z: Float, wiggle: Float = 0f) =
            (0..14).map { i ->
                val u = u0 + (u1 - u0) * i / 14f
                path.at(u) + path.normal(u) * (off * k(u)) + V3.Z * (z + wiggle * sin(i * 1.3f))
            }
        fun at(u: Float, off: Float, z: Float) = path.at(u) + path.normal(u) * (off * k(u)) + V3.Z * z

        // the skin sleeve, cut open towards the viewer so the inside shows
        val (outer, inner, rim) = LowPoly.openShell(path.pts, radius, openness = 0.5f, sides = 9, thickness = 0.1f)
        b.add(outer, Skin, gloss = 0.15f)
        b.add(inner, SkinInside, gloss = 0.1f)
        b.add(rim, SkinRim, gloss = 0.1f)
        val s0 = path.at(0f)
        b.add(LowPoly.clip(LowPoly.blob(s0, 0.66f, 0.66f, 0.62f, 8, 6, 0.03f, 3, Frame.of(s0, path.tangent(0f)))) { x, _, _ -> x < s0.x + 0.02f }, Skin, gloss = 0.15f)

        // bones: one long bone in the upper arm, two in the forearm
        val bones = ArrayList<Mesh>()
        bones += LowPoly.blob(at(0.03f, 0f, 0.1f), 0.24f, 0.24f, 0.24f, 7, 5, 0.03f, 5)
        bones += LowPoly.bone(at(0.05f, 0f, 0.1f), at(0.5f, 0f, 0.1f), 0.12f)
        bones += LowPoly.bone(at(0.5f, 0.1f, 0.1f), at(0.95f, 0.1f, 0.1f), 0.085f)
        bones += LowPoly.bone(at(0.5f, -0.1f, 0.1f), at(0.95f, -0.1f, 0.1f), 0.07f)
        b.add(bones, BoneColor, tag(SystemId.BONES), gloss = 0.4f)

        // muscles: fat bellies that pull on the bones, one above and one below
        b.add(listOf(LowPoly.spindle(at(0.12f, 0.26f, 0.12f), at(0.46f, 0.26f, 0.12f), 0.15f, 0.26f)), MuscleA, tag(SystemId.MUSCLES), 0.4f)
        b.add(listOf(LowPoly.spindle(at(0.14f, -0.24f, 0.1f), at(0.46f, -0.24f, 0.1f), 0.13f, 0.22f)), MuscleB, tag(SystemId.MUSCLES), 0.4f)
        b.add(listOf(LowPoly.spindle(at(0.54f, 0.27f, 0.12f), at(0.88f, 0.27f, 0.12f), 0.11f, 0.2f)), MuscleA, tag(SystemId.MUSCLES), 0.4f)
        b.add(listOf(LowPoly.spindle(at(0.56f, -0.27f, 0.1f), at(0.88f, -0.27f, 0.1f), 0.1f, 0.18f)), MuscleB, tag(SystemId.MUSCLES), 0.4f)

        // blood: a red road out, a blue road back
        b.add(LowPoly.pipe(lane(0.0f, 0.98f, -0.4f, 0.28f, 0.03f), 0.065f), Artery, tag(SystemId.BLOOD), 0.5f)
        b.add(LowPoly.pipe(lane(0.0f, 0.98f, -0.52f, 0.26f, 0.03f), 0.065f), Vein, tag(SystemId.BLOOD), 0.5f)

        // nerves: a yellow cable that fans out into the fingers
        b.add(LowPoly.pipe(lane(0.0f, 0.98f, 0.42f, 0.3f, 0.02f), 0.05f), Nerve, tag(SystemId.NERVES), 0.5f)

        // the hand
        val tip = path.at(1f)
        val d = path.tangent(1f)
        val n = path.normal(1f)
        val palmC = tip + d * 0.3f
        val hand = ArrayList<Mesh>()
        hand += LowPoly.blob(palmC, 0.3f, 0.28f, 0.17f, 8, 5, 0.02f, 7, Frame.of(palmC, d))
        val angles = floatArrayOf(-0.5f, -0.17f, 0.16f, 0.48f)
        val lens = floatArrayOf(0.4f, 0.48f, 0.46f, 0.36f)
        val nerveBranches = ArrayList<Mesh>()
        for (i in 0 until 4) {
            val dir = rot(d, angles[i])
            val base = palmC + d * 0.18f + n * ((i - 1.5f) * 0.15f)
            hand += LowPoly.capsule(base, base + dir * lens[i], 0.075f, 0.06f, 6)
            nerveBranches += LowPoly.pipe(listOf(tip + n * 0.18f + V3.Z * 0.18f, base + V3.Z * 0.18f, base + dir * lens[i] * 0.85f + V3.Z * 0.18f), 0.026f, 5)
        }
        val thumbBase = palmC + n * 0.26f - d * 0.05f
        hand += LowPoly.capsule(thumbBase, thumbBase + rot(d, 1.0f) * 0.36f, 0.08f, 0.06f, 6)
        b.add(hand, Skin, gloss = 0.15f)
        b.add(nerveBranches, Nerve, tag(SystemId.NERVES), 0.5f)

        return InsideModel(b.parts, yaw = 0.14f, pitch = 0.06f, zoom = 1.1f)
    }

    private fun rot(v: V3, a: Float): V3 = V3(v.x * cos(a) - v.y * sin(a), v.x * sin(a) + v.y * cos(a), v.z)

    // ------------------------------------------------------------------------------------------------ eye
    private fun eye(): InsideModel {
        val b = Builder()
        val c = V3(-0.3f, 0.2f, 0f)
        val r = 1.05f
        val sphere = LowPoly.blob(c, r, r, r, 11, 8, 0.0f, 1)
        val cut = { _: Float, _: Float, z: Float -> z < 0.02f }
        // the white of the eye, sliced in half so we can look in
        b.add(LowPoly.clip(sphere, cut), 0xFFF4F8FF.toInt(), tag(SystemId.SEEING), 0.3f)
        val inside = LowPoly.inverted(LowPoly.scaled(sphere, c, 0.92f))
        b.add(LowPoly.clip(inside) { _, _, z -> z < 0.02f }, 0xFFFF9A78.toInt(), tag(SystemId.SEEING), 0.2f)
        b.add(LowPoly.rim(V3(c.x, c.y, 0.02f), r * 0.999f, r * 0.999f, r * 0.9f, r * 0.9f, 22), 0xFFFFFFFF.toInt(), tag(SystemId.SEEING), 0.1f)

        // see-through dome at the front
        val cornea = LowPoly.clip(LowPoly.blob(V3(c.x - 0.82f, c.y, 0f), 0.46f, 0.55f, 0.55f, 9, 6, 0f, 2)) { x, _, z -> x < c.x - 0.85f && z < 0.02f }
        b.add(listOf(cornea), 0xFF9AD8FF.toInt(), tag(SystemId.SEEING), 0.5f, ghost = true)

        // coloured iris ring and the lens behind the hole in it
        val ring = (0..12).map { k -> val a = 2f * PI.toFloat() * k / 12f; V3(c.x - 0.62f, c.y + 0.5f * cos(a), 0.5f * sin(a)) }
        b.add(LowPoly.clip(LowPoly.pipe(ring, 0.15f, 6)) { _, _, z -> z < 0.02f }, 0xFF22B8C7.toInt(), tag(SystemId.SEEING), 0.4f)
        b.add(LowPoly.blob(V3(c.x - 0.38f, c.y, 0f), 0.2f, 0.4f, 0.4f, 9, 6, 0.0f, 4), 0xFF72C8FF.toInt(), tag(SystemId.SEEING), 0.6f)

        // an upside-down apple on the retina, because that is how eyes really see it
        val appleC = V3(c.x + 0.86f, c.y - 0.05f, -0.1f)
        b.add(LowPoly.blob(appleC, 0.14f, 0.16f, 0.14f, 7, 5, 0.01f, 9), 0xFFFF3B4E.toInt(), tag(SystemId.SEEING), 0.5f)
        b.add(LowPoly.blob(appleC + V3(0.01f, -0.2f, 0f), 0.05f, 0.07f, 0.03f, 5, 4, 0f, 3), 0xFF38C172.toInt(), tag(SystemId.SEEING), 0.3f)

        // light: a happy sun sends rays through the lens; they cross over, which is why the picture lands upside down
        val sunC = V3(-2.35f, 1.35f, 0.1f)
        val sun = ArrayList<Mesh>()
        sun += LowPoly.blob(sunC, 0.34f, 0.34f, 0.3f, 8, 6, 0.02f, 11)
        for (k in 0 until 8) {
            val a = 2f * PI.toFloat() * k / 8f
            val dir = V3(cos(a), sin(a), 0f)
            sun += LowPoly.capsule(sunC + dir * 0.42f, sunC + dir * 0.66f, 0.05f, 0.03f, 4)
        }
        b.add(sun, 0xFFFFC21F.toInt(), -1, 0.5f)
        b.add(listOf(LowPoly.blob(sunC + V3(-0.1f, 0.06f, 0.28f), 0.05f, 0.06f, 0.03f, 5, 4, 0f, 1), LowPoly.blob(sunC + V3(0.1f, 0.06f, 0.28f), 0.05f, 0.06f, 0.03f, 5, 4, 0f, 2)), 0xFF3B2F5E.toInt())
        val rays = listOf(
            listOf(V3(-2.0f, 1.2f, 0.15f), V3(c.x - 0.4f, c.y + 0.22f, 0.12f), V3(appleC.x - 0.02f, c.y - 0.22f, 0.12f)),
            listOf(V3(-2.0f, 1.1f, 0.15f), V3(c.x - 0.4f, c.y - 0.22f, 0.12f), V3(appleC.x - 0.02f, c.y + 0.12f, 0.12f)),
        )
        for (ray in rays) {
            b.add(LowPoly.pipe(ray, 0.028f, 4), 0xFFFFD23F.toInt(), tag(SystemId.SEEING), 0.6f)
            b.add(listOf(0.18f, 0.42f, 0.7f, 0.88f).map { f -> LowPoly.blob(if (f < 0.5f) ray[0].lerp(ray[1], f / 0.5f) else ray[1].lerp(ray[2], (f - 0.5f) / 0.5f), 0.065f, 0.065f, 0.065f, 5, 4, 0f, 6) }, 0xFFFFE066.toInt(), tag(SystemId.SEEING), 0.7f)
        }

        // the optic nerve carries the picture to the brain
        val nerve = listOf(V3(c.x + r - 0.04f, c.y - 0.1f, -0.2f), V3(1.3f, -0.4f, -0.1f), V3(1.7f, -0.85f, 0f), V3(1.85f, -1.15f, 0f))
        b.add(LowPoly.pipe(nerve, 0.11f, 6), Nerve, tag(SystemId.NERVES), 0.5f)
        val brainC = V3(1.95f, -1.45f, 0f)
        b.add(LowPoly.blob(brainC, 0.62f, 0.45f, 0.5f, 9, 6, 0.08f, 21), 0xFFFF8FB5.toInt(), tag(SystemId.NERVES), 0.4f)
        b.add(listOf(LowPoly.blob(brainC + V3(-0.17f, 0.05f, 0.45f), 0.08f, 0.09f, 0.04f, 6, 4, 0f, 1), LowPoly.blob(brainC + V3(0.1f, 0.05f, 0.45f), 0.08f, 0.09f, 0.04f, 6, 4, 0f, 2)), 0xFFFFFFFF.toInt(), tag(SystemId.NERVES), 0.1f)
        b.add(listOf(LowPoly.blob(brainC + V3(-0.16f, 0.04f, 0.49f), 0.035f, 0.045f, 0.02f, 5, 4, 0f, 1), LowPoly.blob(brainC + V3(0.11f, 0.04f, 0.49f), 0.035f, 0.045f, 0.02f, 5, 4, 0f, 2)), 0xFF3B2F5E.toInt(), tag(SystemId.NERVES), 0f)

        return InsideModel(b.parts, yaw = 0.0f, pitch = 0.04f, zoom = 0.84f, sway = 0.2f)
    }

    // ------------------------------------------------------------------------------------------------ heart and lungs
    private fun heart(): InsideModel {
        val b = Builder()
        val hc = V3(0f, -0.15f, 0.3f)
        val heartColor = 0xFFFF4A62.toInt()
        val hm = ArrayList<Mesh>()
        hm += LowPoly.blob(hc + V3(-0.4f, 0.45f, 0f), 0.62f, 0.6f, 0.55f, 8, 6, 0.04f, 31)
        hm += LowPoly.blob(hc + V3(0.4f, 0.45f, 0f), 0.62f, 0.6f, 0.55f, 8, 6, 0.04f, 32)
        val coneFrame = Frame.of(hc + V3(0f, 0.55f, 0f), V3(0f, -1f, 0f), V3.X)
        hm += LowPoly.faceted(Meshes.lowPoly { Meshes.lathe(coneFrame, listOf(Section(0f, 0.98f, 0.52f), Section(0.55f, 0.82f, 0.46f), Section(1.1f, 0.46f, 0.28f), Section(1.6f, 0f, 0f)), 9) })
        b.add(hm, heartColor, tag(SystemId.PUMP), 0.5f, pulse = 0, amp = 0.09f, pivot = hc)

        // a friendly face, so the pump feels alive
        val face = ArrayList<Mesh>()
        for (s in listOf(-1f, 1f)) face += LowPoly.blob(hc + V3(s * 0.3f, 0.35f, 0.5f), 0.15f, 0.17f, 0.08f, 7, 5, 0f, 1)
        b.add(face, 0xFFFFFFFF.toInt(), tag(SystemId.PUMP), 0.2f, 0, 0.09f, hc)
        val pupils = ArrayList<Mesh>()
        for (s in listOf(-1f, 1f)) pupils += LowPoly.blob(hc + V3(s * 0.3f, 0.33f, 0.57f), 0.075f, 0.085f, 0.04f, 6, 4, 0f, 1)
        b.add(pupils, 0xFF3B2F5E.toInt(), tag(SystemId.PUMP), 0f, 0, 0.09f, hc)
        val smile = (0..8).map { k -> val x = -0.26f + 0.52f * k / 8f; V3(x, hc.y - 0.02f + 0.13f * (x / 0.26f) * (x / 0.26f) - 0.16f, hc.z + 0.54f) }
        b.add(LowPoly.pipe(smile, 0.03f, 4), 0xFF7A1B33.toInt(), tag(SystemId.PUMP), 0.1f, 0, 0.09f, hc)

        // the big blood roads leaving the heart
        b.add(LowPoly.pipe(listOf(hc + V3(0.25f, 0.9f, 0f), hc + V3(0.25f, 1.45f, 0f), hc + V3(0.75f, 1.8f, 0f), hc + V3(1.15f, 1.45f, 0f)), 0.14f, 6), Artery, tag(SystemId.PUMP), 0.5f, 0, 0.09f, hc)
        b.add(LowPoly.pipe(listOf(hc + V3(-0.25f, 0.9f, 0f), hc + V3(-0.25f, 1.5f, 0f), hc + V3(-0.75f, 1.8f, 0f), hc + V3(-1.15f, 1.45f, 0f)), 0.13f, 6), Vein, tag(SystemId.PUMP), 0.5f, 0, 0.09f, hc)
        b.add(LowPoly.pipe(listOf(hc + V3(-0.95f, 0.5f, 0f), hc + V3(-1.3f, 0.4f, 0f), V3(-1.55f, 0.35f, 0f)), 0.1f, 6), Vein, tag(SystemId.PUMP), 0.5f)
        b.add(LowPoly.pipe(listOf(hc + V3(-0.7f, -0.35f, 0f), hc + V3(-1.1f, -0.5f, 0f), V3(-1.55f, -0.45f, 0f)), 0.1f, 6), Artery, tag(SystemId.PUMP), 0.5f)
        b.add(LowPoly.pipe(listOf(hc + V3(0.95f, 0.5f, 0f), hc + V3(1.3f, 0.4f, 0f), V3(1.55f, 0.35f, 0f)), 0.1f, 6), Vein, tag(SystemId.PUMP), 0.5f)
        b.add(LowPoly.pipe(listOf(hc + V3(0.7f, -0.35f, 0f), hc + V3(1.1f, -0.5f, 0f), V3(1.55f, -0.45f, 0f)), 0.1f, 6), Artery, tag(SystemId.PUMP), 0.5f)

        // lungs that breathe, joined by a windpipe
        val lungColor = 0xFFFF9FB8.toInt()
        for (s in listOf(-1f, 1f)) {
            val lc = V3(s * 1.95f, 0.1f, -0.1f)
            val lung = ArrayList<Mesh>()
            lung += LowPoly.blob(lc + V3(0f, 0.35f, 0f), 0.62f, 0.95f, 0.5f, 8, 6, 0.05f, 41, Frame.of(lc, V3(s * -0.12f, 1f, 0f)))
            lung += LowPoly.blob(lc + V3(s * 0.05f, -0.5f, 0.02f), 0.7f, 0.55f, 0.5f, 8, 5, 0.05f, 42)
            b.add(lung, lungColor, tag(SystemId.LUNGS), 0.4f, pulse = 1, amp = 0.07f, pivot = lc)
        }
        val trachea = LowPoly.pipe(listOf(V3(0f, 2.55f, -0.1f), V3(0f, 1.95f, -0.1f), V3(0f, 1.6f, -0.1f)), 0.15f, 6) { 0.15f + 0.02f * sin(it * 18f) }
        b.add(trachea, 0xFFFFD9C2.toInt(), tag(SystemId.LUNGS), 0.3f)
        for (s in listOf(-1f, 1f)) {
            b.add(LowPoly.pipe(listOf(V3(0f, 1.62f, -0.1f), V3(s * 0.6f, 1.45f, -0.1f), V3(s * 1.3f, 1.05f, -0.1f), V3(s * 1.75f, 0.75f, -0.1f)), 0.1f, 6) { 0.1f + 0.015f * sin(it * 20f) }, 0xFFFFD9C2.toInt(), tag(SystemId.LUNGS), 0.3f)
        }
        return InsideModel(b.parts, yaw = 0.0f, pitch = 0.06f, zoom = 0.86f, sway = 0.28f)
    }
}
