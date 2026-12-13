package com.howitworks.body.engine

import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.sin
import kotlin.math.sqrt

/** Triangle mesh with smooth per-vertex normals. Triangles are counter-clockwise seen from outside. */
class Mesh(val positions: FloatArray, val normals: FloatArray, val indices: IntArray, val ao: FloatArray? = null) {
    val vertexCount get() = positions.size / 3
    val triangleCount get() = indices.size / 3

    companion object {
        fun merge(meshes: List<Mesh>): Mesh {
            val vc = meshes.sumOf { it.vertexCount }
            val ic = meshes.sumOf { it.indices.size }
            val pos = FloatArray(vc * 3)
            val nrm = FloatArray(vc * 3)
            val idx = IntArray(ic)
            val ao = if (meshes.any { it.ao != null }) FloatArray(vc) { 1f } else null
            var vo = 0
            var io = 0
            for (m in meshes) {
                m.positions.copyInto(pos, vo * 3)
                m.normals.copyInto(nrm, vo * 3)
                if (ao != null && m.ao != null) m.ao.copyInto(ao, vo)
                for (i in m.indices.indices) idx[io + i] = m.indices[i] + vo
                vo += m.vertexCount
                io += m.indices.size
            }
            return Mesh(pos, nrm, idx, ao)
        }
    }
}

private sealed interface Row {
    class Pole(val p: V3) : Row
    class Ring(val pts: Array<V3>) : Row
}

/** Builds smooth closed surfaces out of rows of rings (bottom to top) with optional single-vertex poles. */
private class SurfaceBuilder(private val segments: Int) {
    private val rows = ArrayList<Row>()

    fun pole(p: V3) = rows.add(Row.Pole(p))
    fun ring(pts: Array<V3>) = rows.add(Row.Ring(pts))

    fun build(): Mesh {
        val verts = ArrayList<V3>()
        val rowStart = IntArray(rows.size)
        rows.forEachIndexed { i, r ->
            rowStart[i] = verts.size
            when (r) {
                is Row.Pole -> verts.add(r.p)
                is Row.Ring -> verts.addAll(r.pts)
            }
        }
        val idx = ArrayList<Int>()
        fun v(row: Int, j: Int): Int =
            if (rows[row] is Row.Pole) rowStart[row] else rowStart[row] + ((j % segments) + segments) % segments
        for (i in 0 until rows.size - 1) {
            val lo = rows[i]
            val hi = rows[i + 1]
            for (j in 0 until segments) {
                when {
                    lo is Row.Ring && hi is Row.Ring -> {
                        val a = v(i, j); val b = v(i, j + 1); val c = v(i + 1, j); val d = v(i + 1, j + 1)
                        idx += listOf(a, c, b, b, c, d)
                    }
                    lo is Row.Pole && hi is Row.Ring -> idx += listOf(v(i, 0), v(i + 1, j), v(i + 1, j + 1))
                    lo is Row.Ring && hi is Row.Pole -> idx += listOf(v(i, j), v(i + 1, 0), v(i, j + 1))
                    else -> Unit
                }
            }
        }
        return finishMesh(verts, idx)
    }
}

internal fun finishMesh(verts: List<V3>, idx: List<Int>): Mesh {
    val pos = FloatArray(verts.size * 3)
    verts.forEachIndexed { i, p -> pos[i * 3] = p.x; pos[i * 3 + 1] = p.y; pos[i * 3 + 2] = p.z }
    val nrm = FloatArray(verts.size * 3)
    var t = 0
    while (t < idx.size) {
        val a = idx[t]; val b = idx[t + 1]; val c = idx[t + 2]
        val n = (verts[b] - verts[a]).cross(verts[c] - verts[a])
        for (k in intArrayOf(a, b, c)) {
            nrm[k * 3] += n.x; nrm[k * 3 + 1] += n.y; nrm[k * 3 + 2] += n.z
        }
        t += 3
    }
    for (i in 0 until verts.size) {
        val l = sqrt(nrm[i * 3] * nrm[i * 3] + nrm[i * 3 + 1] * nrm[i * 3 + 1] + nrm[i * 3 + 2] * nrm[i * 3 + 2])
        if (l > 1e-8f) {
            nrm[i * 3] /= l; nrm[i * 3 + 1] /= l; nrm[i * 3 + 2] /= l
        } else {
            nrm[i * 3 + 1] = 1f
        }
    }
    return Mesh(pos, nrm, idx.toIntArray())
}

/** One cross-section of a lathe shape: [offset] along the local axis, elliptical radii, optional centre shift. */
class Section(val offset: Float, val rx: Float, val rz: Float = rx, val cx: Float = 0f, val cz: Float = 0f)

object Meshes {
    private const val POLE_EPS = 1e-4f

    /** Every shape is built with this many times the segments asked for, so curved surfaces look round. */
    private val detailLocal: ThreadLocal<Int> = ThreadLocal.withInitial { 2 }
    val DETAIL: Int get() = detailLocal.get()

    /** Builds with the plain number of segments asked for, so the result is chunky and low-poly. */
    fun <T> lowPoly(block: () -> T): T {
        val old = detailLocal.get()
        detailLocal.set(1)
        try { return block() } finally { detailLocal.set(old) }
    }

    /** Surface of revolution (elliptical cross-sections) placed in [frame]. Sections must go bottom to top. */
    fun lathe(frame: Frame, sections: List<Section>, segments: Int = 14): Mesh {
        val segments = (segments * DETAIL).coerceAtMost(64)
        val sb = SurfaceBuilder(segments)
        for (s in sections) {
            if (s.rx < POLE_EPS && s.rz < POLE_EPS) {
                sb.pole(frame.toWorld(s.cx, s.offset, s.cz))
            } else {
                sb.ring(
                    Array(segments) { j ->
                        val th = 2f * PI.toFloat() * j / segments
                        frame.toWorld(s.cx + s.rx * cos(th), s.offset, s.cz + s.rz * sin(th))
                    },
                )
            }
        }
        return sb.build()
    }

    fun ellipsoid(
        center: V3,
        rx: Float,
        ry: Float,
        rz: Float,
        segments: Int = 12,
        rings: Int = 8,
        frame: Frame = Frame.of(center),
    ): Mesh {
        val rings = rings * DETAIL
        val sections = (0..rings).map { k ->
            val phi = PI.toFloat() * k / rings
            val s = sin(phi)
            Section(-ry * cos(phi), rx * s, rz * s)
        }
        return lathe(Frame(center, frame.x, frame.y, frame.z), sections, segments)
    }

    /** Ellipsoid whose long axis (half length [halfLen], perpendicular radii [rx], [rz]) runs along [axis]. */
    fun ellipsoidAlong(center: V3, axis: V3, halfLen: Float, rx: Float, rz: Float = rx, segments: Int = 12, rings: Int = 8): Mesh =
        ellipsoid(center, rx, halfLen, rz, segments, rings, Frame.of(center, axis))

    /** A hollow tube with no end caps (sleeves, trouser legs). Only the outside is ever visible. */
    fun openTube(a: V3, b: V3, ra: Float, rb: Float, segments: Int = 14): Mesh {
        val len = (b - a).length()
        return lathe(Frame.of(a, b - a), listOf(Section(0f, ra), Section(len * 0.5f, (ra + rb) / 2f), Section(len, rb)), segments)
    }

    fun sphere(center: V3, r: Float, segments: Int = 10, rings: Int = 7): Mesh =
        ellipsoid(center, r, r, r, segments, rings)

    /** A rounded bone/limb shape between [a] and [b], tapering from radius [ra] to [rb]. */
    fun capsule(a: V3, b: V3, ra: Float, rb: Float = ra, segments: Int = 10): Mesh {
        val axis = b - a
        val len = axis.length()
        val sections = ArrayList<Section>()
        val capRings = 4 * DETAIL
        for (j in 0..capRings) {
            val ang = (PI.toFloat() / 2f) * j / capRings
            sections += Section(-ra * cos(ang), ra * sin(ang))
        }
        sections += Section(len * 0.5f, (ra + rb) / 2f)
        for (j in capRings downTo 0) {
            val ang = (PI.toFloat() / 2f) * j / capRings
            sections += Section(len + rb * cos(ang), rb * sin(ang))
        }
        return lathe(Frame.of(a, axis), sections, segments)
    }

    /** Round tube following [points], with [radiusAt] giving the radius for t in 0..1. Ends are rounded. */
    fun tube(points: List<V3>, segments: Int = 8, radiusAt: (Float) -> Float): Mesh {
        require(points.size >= 2)
        val n = points.size
        val tangents = (0 until n).map { i ->
            val prev = points[maxOf(i - 1, 0)]
            val next = points[minOf(i + 1, n - 1)]
            (next - prev).normalized()
        }
        var normal = tangents[0].cross(V3.Y)
        if (normal.length() < 0.2f) normal = tangents[0].cross(V3.X)
        normal = normal.normalized()
        val segments = (segments * DETAIL).coerceAtMost(48)
        val sb = SurfaceBuilder(segments)
        val r0 = radiusAt(0f)
        sb.pole(points[0] - tangents[0] * (r0 * 0.9f))
        for (i in 0 until n) {
            val t = tangents[i]
            normal = (normal - t * normal.dot(t)).normalized()
            val bin = normal.cross(t)
            val r = radiusAt(i / (n - 1f))
            val c = points[i]
            sb.ring(
                Array(segments) { j ->
                    val th = 2f * PI.toFloat() * j / segments
                    c + normal * (r * cos(th)) + bin * (r * sin(th))
                },
            )
        }
        sb.pole(points[n - 1] + tangents[n - 1] * (radiusAt(1f) * 0.9f))
        return sb.build()
    }

    fun tube(points: List<V3>, radius: Float, segments: Int = 8): Mesh = tube(points, segments) { radius }
}
