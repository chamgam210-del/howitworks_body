package com.howitworks.body.engine

import kotlin.math.abs
import kotlin.math.max
import kotlin.math.min
import kotlin.math.sqrt

/**
 * The child's body as one smooth "clay" shape described by a distance field, turned into triangles with surface nets.
 *
 * Because every limb is blended into the same field there are no seams or overlapping tubes, normals come from the
 * field itself (so shading is smooth at any tessellation), and clothes are simply the same surface pushed out a little
 * and trimmed, which makes the cut lines clean. Everything here is original, generated in code.
 */
/** A scalar field: negative inside a shape, positive outside, zero on its surface. */
fun interface ScalarField {
    fun at(x: Float, y: Float, z: Float): Float
}

/** Axis-aligned box that bounds a shape, plus the sampling [cell] size used to turn it into triangles. */
class FieldGrid(val field: ScalarField, val x0: Float, val y0: Float, val z0: Float, x1: Float, y1: Float, z1: Float, val cell: Float) {
    val nx = ((x1 - x0) / cell).toInt() + 2
    val ny = ((y1 - y0) / cell).toInt() + 2
    val nz = ((z1 - z0) / cell).toInt() + 2
    val v = FloatArray(nx * ny * nz)

    init {
        for (iz in 0 until nz) for (iy in 0 until ny) for (ix in 0 until nx) {
            v[(iz * ny + iy) * nx + ix] = field.at(x0 + ix * cell, y0 + iy * cell, z0 + iz * cell)
        }
    }
}

internal object SdfBody {
    internal fun smin(a: Float, b: Float, k: Float): Float {
        val h = max(k - abs(a - b), 0f) / k
        return min(a, b) - h * h * k * 0.25f
    }

    internal fun ellipsoid(px: Float, py: Float, pz: Float, cx: Float, cy: Float, cz: Float, rx: Float, ry: Float, rz: Float): Float {
        val x = px - cx; val y = py - cy; val z = pz - cz
        val k0 = sqrt((x / rx) * (x / rx) + (y / ry) * (y / ry) + (z / rz) * (z / rz))
        val k1 = sqrt((x / (rx * rx)) * (x / (rx * rx)) + (y / (ry * ry)) * (y / (ry * ry)) + (z / (rz * rz)) * (z / (rz * rz)))
        return if (k1 < 1e-6f) -min(rx, min(ry, rz)) else k0 * (k0 - 1f) / k1
    }

    internal fun capsule(px: Float, py: Float, pz: Float, ax: Float, ay: Float, az: Float, bx: Float, by: Float, bz: Float, ra: Float, rb: Float): Float {
        val pax = px - ax; val pay = py - ay; val paz = pz - az
        val bax = bx - ax; val bay = by - ay; val baz = bz - az
        val h = ((pax * bax + pay * bay + paz * baz) / (bax * bax + bay * bay + baz * baz)).coerceIn(0f, 1f)
        val dx = pax - bax * h; val dy = pay - bay * h; val dz = paz - baz * h
        return sqrt(dx * dx + dy * dy + dz * dz) - (ra + (rb - ra) * h)
    }

    private val torsoY = floatArrayOf(-0.82f, -0.72f, -0.60f, -0.35f, -0.05f, 0.25f, 0.50f, 0.64f, 0.72f, 0.80f)
    private val torsoRx = floatArrayOf(0.20f, 0.33f, 0.44f, 0.51f, 0.51f, 0.51f, 0.53f, 0.45f, 0.24f, 0.13f)
    private val torsoRz = floatArrayOf(0.17f, 0.26f, 0.32f, 0.36f, 0.38f, 0.35f, 0.30f, 0.24f, 0.16f, 0.10f)

    private fun torso(x: Float, y: Float, z: Float): Float {
        val yy = y.coerceIn(torsoY.first(), torsoY.last())
        var i = 0
        while (i < torsoY.size - 2 && yy > torsoY[i + 1]) i++
        val f = (yy - torsoY[i]) / (torsoY[i + 1] - torsoY[i])
        val rx = torsoRx[i] + (torsoRx[i + 1] - torsoRx[i]) * f
        val rz = torsoRz[i] + (torsoRz[i + 1] - torsoRz[i]) * f
        val q = sqrt((x / rx) * (x / rx) + (z / rz) * (z / rz))
        val dxz = (q - 1f) * min(rx, rz)
        val dy = if (y < torsoY.first()) torsoY.first() - y else if (y > torsoY.last()) y - torsoY.last() else 0f
        return if (dy > 0f) sqrt(max(dxz, 0f) * max(dxz, 0f) + dy * dy) else dxz
    }

    /** Distance to the two arms only, used to tell shirt sleeves from shirt body. */
    fun arms(x: Float, y: Float, z: Float): Float {
        val ax = abs(x)
        return smin(
            capsule(ax, y, z, 0.62f, 0.46f, 0f, 0.82f, -0.06f, 0f, 0.165f, 0.145f),
            capsule(ax, y, z, 0.82f, -0.06f, 0f, 0.94f, -0.58f, 0.06f, 0.145f, 0.115f), 0.05f,
        )
    }

    /** Distance to the trunk (torso and neck) without the arms. */
    fun trunk(x: Float, y: Float, z: Float): Float =
        smin(capsule(x, y, z, 0f, 1.05f, 0f, 0f, 0.62f, 0f, 0.185f, 0.2f), torso(x, y, z), 0.13f)

    /** Signed distance to the skin, negative inside. */
    fun skin(x: Float, y: Float, z: Float): Float {
        var d = ellipsoid(x, y, z, 0f, 1.46f, 0.02f, 0.64f, 0.68f, 0.61f)
        d = smin(d, capsule(x, y, z, 0f, 1.05f, 0f, 0f, 0.62f, 0f, 0.185f, 0.2f), 0.14f)
        d = smin(d, torso(x, y, z), 0.13f)
        val ax = abs(x)
        var arm = smin(
            capsule(ax, y, z, 0.62f, 0.46f, 0f, 0.82f, -0.06f, 0f, 0.165f, 0.145f),
            capsule(ax, y, z, 0.82f, -0.06f, 0f, 0.94f, -0.58f, 0.06f, 0.145f, 0.115f), 0.05f,
        )
        val hand = smin(
            ellipsoid(ax, y, z, 0.97f, -0.75f, 0.08f, 0.125f, 0.16f, 0.09f),
            capsule(ax, y, z, 0.89f, -0.70f, 0.09f, 0.85f, -0.83f, 0.17f, 0.05f, 0.04f), 0.05f,
        )
        arm = smin(arm, hand, 0.06f)
        d = smin(d, arm, 0.10f)
        var leg = smin(
            capsule(ax, y, z, 0.26f, -0.62f, 0f, 0.30f, -1.25f, 0.02f, 0.205f, 0.175f),
            capsule(ax, y, z, 0.30f, -1.25f, 0.02f, 0.31f, -1.85f, 0f, 0.175f, 0.125f), 0.06f,
        )
        leg = smin(leg, ellipsoid(ax, y, z, 0.31f, -1.95f, 0.13f, 0.155f, 0.105f, 0.29f), 0.08f)
        d = smin(d, leg, 0.11f)
        return d
    }

    val skinField = ScalarField { x, y, z -> skin(x, y, z) }

    fun grid(cell: Float) = FieldGrid(skinField, -1.30f, -2.30f, -0.80f, 1.30f, 2.25f, 0.85f, cell)

    class Raw(val pos: FloatArray, val nrm: FloatArray, val ao: FloatArray, val idx: IntArray)

    private fun gradient(f: ScalarField, x: Float, y: Float, z: Float, out: FloatArray) {
        val h = 0.008f
        out[0] = f.at(x + h, y, z) - f.at(x - h, y, z)
        out[1] = f.at(x, y + h, z) - f.at(x, y - h, z)
        out[2] = f.at(x, y, z + h) - f.at(x, y, z - h)
        val l = sqrt(out[0] * out[0] + out[1] * out[1] + out[2] * out[2])
        out[3] = l / (2f * h)
        if (l > 1e-8f) { out[0] /= l; out[1] /= l; out[2] /= l } else { out[0] = 0f; out[1] = 1f; out[2] = 0f }
    }

    private fun occlusion(f: ScalarField, x: Float, y: Float, z: Float, nx: Float, ny: Float, nz: Float, strength: Float): Float {
        var occ = 0f
        var w = 1f
        for (i in 1..4) {
            val h = 0.055f * i
            val d = f.at(x + nx * h, y + ny * h, z + nz * h)
            occ += (h - d) * w
            w *= 0.62f
        }
        return (1f - strength * occ).coerceIn(0.45f, 1f)
    }

    /** Extracts the surface at distance [iso] outside the skin, sampling the grid every [step] cells. */
    fun surface(grid: FieldGrid, iso: Float, step: Int = 1, aoStrength: Float = 2.0f): Raw {
        val field = grid.field
        val X0 = grid.x0; val Y0 = grid.y0; val Z0 = grid.z0
        val nx = grid.nx; val ny = grid.ny; val nz = grid.nz
        val c = grid.cell
        val mx = (nx - 1) / step; val my = (ny - 1) / step; val mz = (nz - 1) / step
        fun g(ix: Int, iy: Int, iz: Int) = grid.v[(iz * step * ny + iy * step) * nx + ix * step] - iso
        val cellVertex = IntArray(mx * my * mz) { -1 }
        val pos = ArrayList<Float>()
        val grad = FloatArray(4)
        val cornerX = intArrayOf(0, 1, 0, 1, 0, 1, 0, 1)
        val cornerY = intArrayOf(0, 0, 1, 1, 0, 0, 1, 1)
        val cornerZ = intArrayOf(0, 0, 0, 0, 1, 1, 1, 1)
        val edgeA = intArrayOf(0, 1, 2, 3, 4, 5, 6, 7, 0, 1, 2, 3)
        val edgeB = intArrayOf(1, 3, 3, 2, 5, 7, 7, 6, 4, 5, 6, 7)
        val cv = FloatArray(8)
        for (iz in 0 until mz) for (iy in 0 until my) for (ix in 0 until mx) {
            var mask = 0
            for (k in 0 until 8) {
                cv[k] = g(ix + cornerX[k], iy + cornerY[k], iz + cornerZ[k])
                if (cv[k] < 0f) mask = mask or (1 shl k)
            }
            if (mask == 0 || mask == 255) continue
            var sx = 0f; var sy = 0f; var sz = 0f; var n = 0
            for (e in 0 until 12) {
                val a = edgeA[e]; val b = edgeB[e]
                if ((cv[a] < 0f) == (cv[b] < 0f)) continue
                val t = cv[a] / (cv[a] - cv[b])
                sx += cornerX[a] + (cornerX[b] - cornerX[a]) * t
                sy += cornerY[a] + (cornerY[b] - cornerY[a]) * t
                sz += cornerZ[a] + (cornerZ[b] - cornerZ[a]) * t
                n++
            }
            var px = X0 + (ix + sx / n) * step * c
            var py = Y0 + (iy + sy / n) * step * c
            var pz = Z0 + (iz + sz / n) * step * c
            repeat(2) {
                val f = field.at(px, py, pz) - iso
                gradient(field, px, py, pz, grad)
                val stepLen = f / max(grad[3], 1e-3f)
                px -= stepLen * grad[0]; py -= stepLen * grad[1]; pz -= stepLen * grad[2]
            }
            cellVertex[(iz * my + iy) * mx + ix] = pos.size / 3
            pos.add(px); pos.add(py); pos.add(pz)
        }
        val idx = ArrayList<Int>()
        fun cell(ix: Int, iy: Int, iz: Int): Int =
            if (ix < 0 || iy < 0 || iz < 0 || ix >= mx || iy >= my || iz >= mz) -1 else cellVertex[(iz * my + iy) * mx + ix]
        fun quad(a: Int, b: Int, c2: Int, d: Int, flip: Boolean) {
            if (a < 0 || b < 0 || c2 < 0 || d < 0) return
            if (flip) { idx.add(a); idx.add(c2); idx.add(b); idx.add(a); idx.add(d); idx.add(c2) }
            else { idx.add(a); idx.add(b); idx.add(c2); idx.add(a); idx.add(c2); idx.add(d) }
        }
        for (iz in 0..mz) for (iy in 0..my) for (ix in 0..mx) {
            val inside = ix <= mx && iy <= my && iz <= mz && g(minOf(ix, mx), minOf(iy, my), minOf(iz, mz)) < 0f
            if (ix < mx) {
                val other = g(ix + 1, minOf(iy, my), minOf(iz, mz)) < 0f
                if (iy in 1 until my && iz in 1 until mz && inside != other) {
                    quad(cell(ix, iy - 1, iz - 1), cell(ix, iy, iz - 1), cell(ix, iy, iz), cell(ix, iy - 1, iz), !inside)
                }
            }
            if (iy < my) {
                val other = g(minOf(ix, mx), iy + 1, minOf(iz, mz)) < 0f
                if (ix in 1 until mx && iz in 1 until mz && inside != other) {
                    quad(cell(ix - 1, iy, iz - 1), cell(ix - 1, iy, iz), cell(ix, iy, iz), cell(ix, iy, iz - 1), !inside)
                }
            }
            if (iz < mz) {
                val other = g(minOf(ix, mx), minOf(iy, my), iz + 1) < 0f
                if (ix in 1 until mx && iy in 1 until my && inside != other) {
                    quad(cell(ix - 1, iy - 1, iz), cell(ix, iy - 1, iz), cell(ix, iy, iz), cell(ix - 1, iy, iz), !inside)
                }
            }
        }
        val vc = pos.size / 3
        val p = FloatArray(vc * 3) { pos[it] }
        val nr = FloatArray(vc * 3)
        val ao = FloatArray(vc)
        for (i in 0 until vc) {
            gradient(field, p[i * 3], p[i * 3 + 1], p[i * 3 + 2], grad)
            nr[i * 3] = grad[0]; nr[i * 3 + 1] = grad[1]; nr[i * 3 + 2] = grad[2]
            ao[i] = occlusion(field, p[i * 3], p[i * 3 + 1], p[i * 3 + 2], grad[0], grad[1], grad[2], aoStrength)
        }
        // make every triangle face the same way as the field's outward normal
        val ix = idx.toIntArray()
        var t = 0
        while (t < ix.size) {
            val a = ix[t]; val b = ix[t + 1]; val d = ix[t + 2]
            val e1x = p[b * 3] - p[a * 3]; val e1y = p[b * 3 + 1] - p[a * 3 + 1]; val e1z = p[b * 3 + 2] - p[a * 3 + 2]
            val e2x = p[d * 3] - p[a * 3]; val e2y = p[d * 3 + 1] - p[a * 3 + 1]; val e2z = p[d * 3 + 2] - p[a * 3 + 2]
            val fx = e1y * e2z - e1z * e2y; val fy = e1z * e2x - e1x * e2z; val fz = e1x * e2y - e1y * e2x
            val dot = fx * (nr[a * 3] + nr[b * 3] + nr[d * 3]) + fy * (nr[a * 3 + 1] + nr[b * 3 + 1] + nr[d * 3 + 1]) + fz * (nr[a * 3 + 2] + nr[b * 3 + 2] + nr[d * 3 + 2])
            if (dot < 0f) { ix[t + 1] = d; ix[t + 2] = b }
            t += 3
        }
        return Raw(p, nr, ao, ix)
    }

    /**
     * Keeps the part of [raw] where [keep] is >= 0, cutting triangles exactly along the zero line.
     * New vertices on the cut copy the normal and occlusion from their neighbours.
     */
    fun clip(raw: Raw, keep: (Float, Float, Float) -> Float): Mesh {
        val vc = raw.pos.size / 3
        val value = FloatArray(vc) { keep(raw.pos[it * 3], raw.pos[it * 3 + 1], raw.pos[it * 3 + 2]) }
        val pos = ArrayList<Float>(raw.pos.size)
        val nrm = ArrayList<Float>(raw.pos.size)
        val aoL = ArrayList<Float>(vc)
        val map = IntArray(vc) { -1 }
        fun useVertex(i: Int): Int {
            if (map[i] < 0) {
                map[i] = aoL.size
                pos.add(raw.pos[i * 3]); pos.add(raw.pos[i * 3 + 1]); pos.add(raw.pos[i * 3 + 2])
                nrm.add(raw.nrm[i * 3]); nrm.add(raw.nrm[i * 3 + 1]); nrm.add(raw.nrm[i * 3 + 2])
                aoL.add(raw.ao[i])
            }
            return map[i]
        }
        val cuts = HashMap<Long, Int>()
        fun cutVertex(a: Int, b: Int): Int {
            val lo = min(a, b); val hi = max(a, b)
            val key = lo.toLong() * vc + hi
            return cuts.getOrPut(key) {
                val t = value[lo] / (value[lo] - value[hi])
                val id = aoL.size
                for (k in 0 until 3) pos.add(raw.pos[lo * 3 + k] + (raw.pos[hi * 3 + k] - raw.pos[lo * 3 + k]) * t)
                var nx = raw.nrm[lo * 3] + (raw.nrm[hi * 3] - raw.nrm[lo * 3]) * t
                var ny = raw.nrm[lo * 3 + 1] + (raw.nrm[hi * 3 + 1] - raw.nrm[lo * 3 + 1]) * t
                var nz = raw.nrm[lo * 3 + 2] + (raw.nrm[hi * 3 + 2] - raw.nrm[lo * 3 + 2]) * t
                val l = sqrt(nx * nx + ny * ny + nz * nz).coerceAtLeast(1e-6f)
                nx /= l; ny /= l; nz /= l
                nrm.add(nx); nrm.add(ny); nrm.add(nz)
                aoL.add(raw.ao[lo] + (raw.ao[hi] - raw.ao[lo]) * t)
                id
            }
        }
        val out = ArrayList<Int>()
        var t = 0
        while (t < raw.idx.size) {
            val a = raw.idx[t]; val b = raw.idx[t + 1]; val c = raw.idx[t + 2]
            t += 3
            val ina = value[a] >= 0f; val inb = value[b] >= 0f; val inc = value[c] >= 0f
            val count = (if (ina) 1 else 0) + (if (inb) 1 else 0) + (if (inc) 1 else 0)
            when (count) {
                3 -> { out.add(useVertex(a)); out.add(useVertex(b)); out.add(useVertex(c)) }
                0 -> Unit
                1 -> {
                    val (p, q, r) = when { ina -> Triple(a, b, c); inb -> Triple(b, c, a); else -> Triple(c, a, b) }
                    out.add(useVertex(p)); out.add(cutVertex(p, q)); out.add(cutVertex(r, p))
                }
                else -> {
                    val (p, q, r) = when { !ina -> Triple(a, b, c); !inb -> Triple(b, c, a); else -> Triple(c, a, b) }
                    // p is outside; q and r are inside
                    val pq = cutVertex(p, q); val rp = cutVertex(r, p)
                    val qi = useVertex(q); val ri = useVertex(r)
                    out.add(pq); out.add(qi); out.add(ri)
                    out.add(pq); out.add(ri); out.add(rp)
                }
            }
        }
        return Mesh(pos.toFloatArray(), nrm.toFloatArray(), out.toIntArray(), aoL.toFloatArray())
    }
}
