package com.howitworks.body.engine

import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.exp
import kotlin.math.max
import kotlin.math.min
import kotlin.math.pow
import kotlin.math.sin
import kotlin.math.sqrt

/**
 * Hand-made, toy-like organ and bone shapes. They are original work (no scanned or downloaded models):
 * the organs are small distance fields turned into smooth meshes, bones are capsules with knobby ends,
 * muscles are spindles that taper into pale tendons.
 */
internal object Shapes {
    private fun field(f: (Float, Float, Float) -> Float) = ScalarField { x, y, z -> f(x, y, z) }

    private fun meshOf(f: ScalarField, cx: Float, cy: Float, cz: Float, hx: Float, hy: Float, hz: Float, cell: Float, ao: Float = 1.6f): Mesh {
        val grid = FieldGrid(f, cx - hx, cy - hy, cz - hz, cx + hx, cy + hy, cz + hz, cell)
        return SdfBody.clip(SdfBody.surface(grid, 0f, 1, ao)) { _, _, _ -> 1f }
    }

    /** A rounded valentine heart whose centre is [c], about [s] wide from side to side, leaning by [tilt] radians. */
    fun heart(c: V3, s: Float, tilt: Float): Mesh {
        val ct = cos(tilt); val st = sin(tilt)
        fun implicit(x: Float, y: Float, z: Float): Float {
            val a = x * x + 2.25f * y * y + z * z - 1f
            return a * a * a - x * x * z * z * z - 0.1125f * y * y * z * z * z
        }
        val f = field { px, py, pz ->
            val dx = px - c.x; val dy = py - c.y; val dz = pz - c.z
            val rx = dx * ct + dy * st
            val ry = -dx * st + dy * ct
            // implicit heart: x sideways, z up, y depth; the body's depth axis is z and its height axis is y
            val x = rx / s * 1.6f
            val zz = ry / s * 1.6f + 0.1f
            val yy = dz / s * 1.6f * 1.15f
            val h = 0.012f
            val v = implicit(x, yy, zz)
            val gx = implicit(x + h, yy, zz) - implicit(x - h, yy, zz)
            val gy = implicit(x, yy + h, zz) - implicit(x, yy - h, zz)
            val gz = implicit(x, yy, zz + h) - implicit(x, yy, zz - h)
            val len = max(sqrt(gx * gx + gy * gy + gz * gz) / (2f * h), 0.05f)
            (v / len).coerceIn(-0.6f, 0.6f) * s / 1.6f
        }
        return meshOf(f, c.x, c.y, c.z, s * 0.95f, s * 0.95f, s * 0.7f, s / 22f)
    }

    /** A lung: two soft lobes, with a notch cut out for the heart on the left lung. */
    fun lung(side: Float, withNotch: Boolean): Mesh {
        val cx = side * 0.275f
        val f = field { x, y, z ->
            val up = SdfBody.ellipsoid(x, y, z, cx + side * 0.01f, 0.52f, 0.0f, 0.2f, 0.2f, 0.17f)
            val low = SdfBody.ellipsoid(x, y, z, cx, 0.31f, 0.0f, 0.235f, 0.27f, 0.2f)
            var d = SdfBody.smin(up, low, 0.07f)
            // flat inner side, so the two lungs face each other
            d = max(d, 0.045f - side * x)
            if (withNotch) {
                val notch = sqrt((x - 0.09f) * (x - 0.09f) + (y - 0.20f) * (y - 0.20f) + (z - 0.14f) * (z - 0.14f)) - 0.17f
                d = max(d, -notch + 0.01f)
            }
            d
        }
        return meshOf(f, cx, 0.4f, 0f, 0.3f, 0.42f, 0.27f, 0.014f, 1.4f)
    }

    /** J-shaped stomach lying a little to the body's left (+x). */
    fun stomach(): Mesh {
        val f = field { x, y, z ->
            var d = SdfBody.capsule(x, y, z, 0.27f, 0.00f, 0.12f, 0.22f, -0.12f, 0.12f, 0.115f, 0.135f)
            d = SdfBody.smin(d, SdfBody.capsule(x, y, z, 0.22f, -0.12f, 0.12f, 0.07f, -0.155f, 0.12f, 0.135f, 0.095f), 0.07f)
            d = SdfBody.smin(d, SdfBody.capsule(x, y, z, 0.07f, -0.155f, 0.12f, -0.07f, -0.115f, 0.12f, 0.085f, 0.05f), 0.04f)
            d = SdfBody.smin(d, SdfBody.capsule(x, y, z, 0.17f, 0.10f, 0.11f, 0.26f, 0.0f, 0.12f, 0.06f, 0.11f), 0.05f)
            d
        }
        return meshOf(f, 0.12f, -0.07f, 0.12f, 0.28f, 0.2f, 0.17f, 0.014f, 1.4f)
    }

    /** A wrinkly cartoon brain: two hemispheres with a deep middle line, plus a small cerebellum. Returns brain and stem. */
    fun brain(c: V3): Pair<Mesh, Mesh> {
        val segs = 120
        val rings = 80
        val rx = 0.47f; val ry = 0.36f; val rz = 0.45f
        val pos = ArrayList<V3>()
        val aoList = ArrayList<Float>()
        for (j in 0..rings) {
            val phi = PI.toFloat() * j / rings
            for (i in 0 until segs) {
                val th = 2f * PI.toFloat() * i / segs
                val dx = sin(phi) * cos(th); val dy = cos(phi); val dz = sin(phi) * sin(th)
                val groove = grooves(dx, dy, dz)
                val pole = if (j == 0 || j == rings) 0f else 1f
                val fissure = exp(-(dx / 0.07f) * (dx / 0.07f)) * max(dy + 0.15f, 0f).coerceAtMost(1f)
                val r = 1f - (0.035f * groove + 0.09f * fissure) * pole
                val under = if (dy < 0f) 1f + 0.22f * dy else 1f
                pos += V3(c.x + dx * rx * r, c.y + dy * ry * r * under, c.z + dz * rz * r)
                aoList += (1f - 0.42f * groove - 0.35f * fissure).coerceIn(0.5f, 1f)
            }
        }
        val idx = ArrayList<Int>()
        for (j in 0 until rings) for (i in 0 until segs) {
            val a = j * segs + i; val b = j * segs + (i + 1) % segs
            val c2 = (j + 1) * segs + i; val d = (j + 1) * segs + (i + 1) % segs
            idx += listOf(a, c2, b, b, c2, d)
        }
        val raw = finishMesh(pos, idx)
        val brain = Mesh(raw.positions, raw.normals, raw.indices, aoList.toFloatArray())
        val cere = Meshes.ellipsoid(V3(c.x, c.y - 0.2f, c.z - 0.3f), 0.2f, 0.11f, 0.13f, 14, 8)
        val stem = Meshes.capsule(V3(c.x, c.y - 0.2f, c.z - 0.12f), V3(c.x, c.y - 0.4f, c.z - 0.2f), 0.07f, 0.06f, 8)
        return brain to Mesh.merge(listOf(cere, stem))
    }

    /** 1 along the winding grooves of a brain, 0 on the ridges between them. */
    private fun grooves(x: Float, y: Float, z: Float): Float {
        val a = sin(5.5f * x + 2.2f * sin(4f * y + 3f * z) + 1.0f)
        val b = sin(5.5f * y + 2.0f * sin(5f * z - 3f * x) - 0.6f)
        val ga = exp(-(a / 0.16f) * (a / 0.16f))
        val gb = exp(-(b / 0.16f) * (b / 0.16f))
        return max(ga, gb)
    }

    /** A bone: a shaft with two small knobs at each end, like the ones in cartoons. */
    fun bone(a: V3, b: V3, r: Float, knob: Float = 1.45f, segments: Int = 8): List<Mesh> {
        val axis = (b - a).normalized()
        var side = axis.cross(V3.Z)
        if (side.length() < 0.2f) side = axis.cross(V3.X)
        side = side.normalized()
        val out = ArrayList<Mesh>()
        out += Meshes.capsule(a, b, r, r, segments)
        val k = r * knob
        for (end in listOf(a to -1f, b to 1f)) {
            for (s in listOf(-1f, 1f)) {
                out += Meshes.sphere(end.first + side * (s * r * 0.75f) + axis * (end.second * r * 0.35f), k, 10, 7)
            }
        }
        return out
    }

    /** A muscle shaped like a spindle: [thick] wide in the middle, tapering to both ends. */
    fun spindle(a: V3, b: V3, thick: Float, depth: Float = thick, bulge: Float = 0.45f): Mesh {
        val len = (b - a).length()
        val secs = ArrayList<Section>()
        secs += Section(0f, 0f, 0f)
        val n = 14
        for (i in 1 until n) {
            val t = i / n.toFloat()
            val u = if (t < bulge) 0.5f * t / bulge else 0.5f + 0.5f * (t - bulge) / (1f - bulge)
            val w = sin(PI.toFloat() * u).pow(0.55f)
            secs += Section(t * len, thick * w, depth * w)
        }
        secs += Section(len, 0f, 0f)
        return Meshes.lathe(Frame.of(a, b - a), secs, 12)
    }

    /** A tendon: a thin pale tube from [a] to [b] that is slightly thicker at its ends. */
    fun tendon(a: V3, b: V3, r: Float = 0.022f): Mesh =
        Meshes.tube(listOf(a, a.lerp(b, 0.5f), b), 6) { r * (1f + 0.5f * abs(it - 0.5f) * 2f) }

    /** Haustra-like ridges along the large intestine. */
    fun segmentedTube(points: List<V3>, r: Float, ridges: Int): Mesh =
        Meshes.tube(points, 9) { t -> r * (1f + 0.13f * sin(t * ridges * 2f * PI.toFloat())) }

    fun min3(a: Float, b: Float, c: Float) = min(a, min(b, c))
}
