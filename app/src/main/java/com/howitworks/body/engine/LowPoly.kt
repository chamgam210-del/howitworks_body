package com.howitworks.body.engine

import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.sin
import kotlin.math.sqrt

/**
 * Helpers for the bright low-poly look of the inside screens: chunky meshes with flat, per-triangle normals.
 * Everything is generated in code, so there are no asset licences to worry about.
 */
object LowPoly {
    /** Un-welds every triangle so each one gets its own flat normal. */
    fun faceted(m: Mesh): Mesh {
        val n = m.indices.size
        val pos = FloatArray(n * 3)
        val nrm = FloatArray(n * 3)
        val idx = IntArray(n) { it }
        var t = 0
        while (t < n) {
            val a = m.indices[t]; val b = m.indices[t + 1]; val c = m.indices[t + 2]
            val ax = m.positions[a * 3]; val ay = m.positions[a * 3 + 1]; val az = m.positions[a * 3 + 2]
            val bx = m.positions[b * 3]; val by = m.positions[b * 3 + 1]; val bz = m.positions[b * 3 + 2]
            val cx = m.positions[c * 3]; val cy = m.positions[c * 3 + 1]; val cz = m.positions[c * 3 + 2]
            var nx = (by - ay) * (cz - az) - (bz - az) * (cy - ay)
            var ny = (bz - az) * (cx - ax) - (bx - ax) * (cz - az)
            var nz = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax)
            val l = sqrt(nx * nx + ny * ny + nz * nz)
            if (l > 1e-9f) { nx /= l; ny /= l; nz /= l } else { nx = 0f; ny = 1f; nz = 0f }
            for ((k, v) in intArrayOf(a, b, c).withIndex()) {
                val o = (t + k) * 3
                pos[o] = m.positions[v * 3]; pos[o + 1] = m.positions[v * 3 + 1]; pos[o + 2] = m.positions[v * 3 + 2]
                nrm[o] = nx; nrm[o + 1] = ny; nrm[o + 2] = nz
            }
            t += 3
        }
        return Mesh(pos, nrm, idx)
    }

    /** Pushes every vertex in or out along its normal by up to [amount], the same way for vertices that share a spot. */
    fun jitter(m: Mesh, amount: Float, seed: Int = 1): Mesh {
        val pos = m.positions.copyOf()
        for (i in 0 until m.vertexCount) {
            val x = pos[i * 3]; val y = pos[i * 3 + 1]; val z = pos[i * 3 + 2]
            val h = hash(Math.round(x * 64f), Math.round(y * 64f), Math.round(z * 64f), seed)
            val d = (h - 0.5f) * 2f * amount
            pos[i * 3] = x + m.normals[i * 3] * d
            pos[i * 3 + 1] = y + m.normals[i * 3 + 1] * d
            pos[i * 3 + 2] = z + m.normals[i * 3 + 2] * d
        }
        return Mesh(pos, m.normals, m.indices, m.ao)
    }

    private fun hash(x: Int, y: Int, z: Int, seed: Int): Float {
        var h = x * 73856093 xor y * 19349663 xor z * 83492791 xor seed * 2654435
        h = h xor (h ushr 13)
        h *= 1274126177
        h = h xor (h ushr 16)
        return (h and 0xFFFF) / 65535f
    }

    /** Keeps only the triangles whose centre satisfies [keep]; used to cut a model in half for a see-inside view. */
    fun clip(m: Mesh, keep: (Float, Float, Float) -> Boolean): Mesh {
        val idx = ArrayList<Int>()
        var t = 0
        while (t < m.indices.size) {
            val a = m.indices[t]; val b = m.indices[t + 1]; val c = m.indices[t + 2]
            val cx = (m.positions[a * 3] + m.positions[b * 3] + m.positions[c * 3]) / 3f
            val cy = (m.positions[a * 3 + 1] + m.positions[b * 3 + 1] + m.positions[c * 3 + 1]) / 3f
            val cz = (m.positions[a * 3 + 2] + m.positions[b * 3 + 2] + m.positions[c * 3 + 2]) / 3f
            if (keep(cx, cy, cz)) { idx += a; idx += b; idx += c }
            t += 3
        }
        return Mesh(m.positions, m.normals, idx.toIntArray(), m.ao)
    }

    /** The same surface turned inside out, so it can be seen from within (the inside of a bowl). */
    fun inverted(m: Mesh): Mesh {
        val idx = IntArray(m.indices.size)
        var t = 0
        while (t < idx.size) { idx[t] = m.indices[t]; idx[t + 1] = m.indices[t + 2]; idx[t + 2] = m.indices[t + 1]; t += 3 }
        val nrm = FloatArray(m.normals.size) { -m.normals[it] }
        return Mesh(m.positions, nrm, idx, m.ao)
    }

    /** A flat ring facing +Z (the open face of a cut-in-half bowl) between an outer and an inner ellipse. */
    fun rim(center: V3, outerX: Float, outerY: Float, innerX: Float, innerY: Float, segments: Int = 16): Mesh {
        val v = ArrayList<V3>(); val idx = ArrayList<Int>()
        for (j in 0 until segments) {
            val a = 2f * PI.toFloat() * j / segments
            v += V3(center.x + outerX * cos(a), center.y + outerY * sin(a), center.z)
            v += V3(center.x + innerX * cos(a), center.y + innerY * sin(a), center.z)
        }
        for (j in 0 until segments) {
            val a = j * 2; val b = a + 1; val c = ((j + 1) % segments) * 2; val d = c + 1
            idx += listOf(a, b, c, b, d, c, a, c, b, b, c, d)
        }
        return faceted(finishMesh(v, idx))
    }

    fun scaled(m: Mesh, c: V3, k: Float): Mesh {
        val pos = FloatArray(m.positions.size)
        for (i in 0 until m.vertexCount) {
            pos[i * 3] = c.x + (m.positions[i * 3] - c.x) * k
            pos[i * 3 + 1] = c.y + (m.positions[i * 3 + 1] - c.y) * k
            pos[i * 3 + 2] = c.z + (m.positions[i * 3 + 2] - c.z) * k
        }
        return Mesh(pos, m.normals, m.indices, m.ao)
    }

    /** A chunky ellipsoid blob: few segments, a little random bumpiness, flat facets. */
    fun blob(center: V3, rx: Float, ry: Float, rz: Float, segments: Int = 7, rings: Int = 5, bump: Float = 0.05f, seed: Int = 1, frame: Frame = Frame.of(center)): Mesh =
        faceted(jitter(Meshes.lowPoly { Meshes.ellipsoid(center, rx, ry, rz, segments, rings, Frame(center, frame.x, frame.y, frame.z)) }, bump, seed))

    /** A chunky tube along [points] with a few sides. */
    fun pipe(points: List<V3>, radius: Float, sides: Int = 6, radiusAt: ((Float) -> Float)? = null): Mesh =
        faceted(Meshes.lowPoly { Meshes.tube(points, sides) { t -> radiusAt?.invoke(t) ?: radius } })

    fun capsule(a: V3, b: V3, ra: Float, rb: Float = ra, sides: Int = 6): Mesh = faceted(Meshes.lowPoly { Meshes.capsule(a, b, ra, rb, sides) })

    fun bone(a: V3, b: V3, r: Float): List<Mesh> = Meshes.lowPoly { Shapes.bone(a, b, r, 1.5f, 6) }.map { faceted(it) }

    fun spindle(a: V3, b: V3, thick: Float, depth: Float = thick, bulge: Float = 0.45f): Mesh = faceted(Meshes.lowPoly { lowSpindle(a, b, thick, depth, bulge) })

    private fun lowSpindle(a: V3, b: V3, thick: Float, depth: Float, bulge: Float): Mesh {
        val len = (b - a).length()
        val secs = ArrayList<Section>()
        secs += Section(0f, 0f, 0f)
        val n = 5
        for (i in 1 until n) {
            val t = i / n.toFloat()
            val u = if (t < bulge) 0.5f * t / bulge else 0.5f + 0.5f * (t - bulge) / (1f - bulge)
            val w = Math.pow(sin(PI * u).toDouble(), 0.6).toFloat()
            secs += Section(t * len, thick * w, depth * w)
        }
        secs += Section(len, 0f, 0f)
        return Meshes.lathe(Frame.of(a, b - a), secs, 7)
    }

    /**
     * A half-open tube following [points] like a skin sleeve cut open towards +Z. Returns the outside, the inside and the
     * rim, as three meshes so they can be coloured differently.
     */
    fun openShell(points: List<V3>, radiusAt: (Float) -> Float, openness: Float = 0.55f, sides: Int = 9, thickness: Float = 0.08f): Triple<Mesh, Mesh, Mesh> {
        val n = points.size
        val tangents = (0 until n).map { i -> (points[minOf(i + 1, n - 1)] - points[maxOf(i - 1, 0)]).normalized() }
        // the sleeve is cut open towards +Z, so a ring's first axis is the in-plane normal and its second is Z
        val inPlane = tangents.map { t -> V3(-t.y, t.x, 0f).normalized() }
        val a0 = asinSafe(openness)
        val from = PI.toFloat() - a0
        val to = 2f * PI.toFloat() + a0
        fun ring(i: Int, r: Float): List<V3> = (0..sides).map { j ->
            val th = from + (to - from) * j / sides
            points[i] + inPlane[i] * (r * cos(th)) + V3.Z * (r * sin(th))
        }
        val outer = ArrayList<V3>(); val inner = ArrayList<V3>()
        val oi = ArrayList<Int>(); val ii = ArrayList<Int>(); val ri = ArrayList<Int>()
        val rim = ArrayList<V3>()
        for (i in 0 until n) {
            val r = radiusAt(i / (n - 1f))
            outer += ring(i, r); inner += ring(i, r - thickness)
        }
        val w = sides + 1
        for (i in 0 until n - 1) for (j in 0 until sides) {
            val a = i * w + j; val b = i * w + j + 1; val c = (i + 1) * w + j; val d = (i + 1) * w + j + 1
            val centre = points[i]
            orient(outer, oi, a, c, b, centre, true); orient(outer, oi, b, c, d, centre, true)
            orient(inner, ii, a, c, b, centre, false); orient(inner, ii, b, c, d, centre, false)
        }
        // rim strips along both cut edges
        for (edge in listOf(0, sides)) {
            val base = rim.size
            for (i in 0 until n) { rim += outer[i * w + edge]; rim += inner[i * w + edge] }
            for (i in 0 until n - 1) {
                val a = base + i * 2; val b = a + 1; val c = a + 2; val d = a + 3
                orientAny(rim, ri, a, b, c); orientAny(rim, ri, b, d, c)
            }
        }
        return Triple(faceted(finishMesh(outer, oi)), faceted(finishMesh(inner, ii)), faceted(finishMesh(rim, ri)))
    }

    private fun asinSafe(x: Float) = Math.asin(x.coerceIn(-1f, 1f).toDouble()).toFloat()

    /** Adds the triangle wound so that it faces away from (or towards) [centre]. */
    private fun orient(v: List<V3>, out: ArrayList<Int>, a: Int, b: Int, c: Int, centre: V3, away: Boolean) {
        val n = (v[b] - v[a]).cross(v[c] - v[a])
        val g = (v[a] + v[b] + v[c]) * (1f / 3f)
        val facing = n.dot(g - centre)
        if ((facing >= 0f) == away) { out += a; out += b; out += c } else { out += a; out += c; out += b }
    }

    /** Rim strips are thin, so both sides are shown. */
    private fun orientAny(v: List<V3>, out: ArrayList<Int>, a: Int, b: Int, c: Int) {
        out += a; out += b; out += c
        out += a; out += c; out += b
    }
}
