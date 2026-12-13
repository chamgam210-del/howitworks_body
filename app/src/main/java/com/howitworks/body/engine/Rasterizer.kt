package com.howitworks.body.engine

import kotlin.math.abs
import kotlin.math.max
import kotlin.math.min
import kotlin.math.sqrt

/** Camera and viewport of one render, in display pixels. [k] is the internal-resolution factor. */
class ViewState(
    val m: FloatArray,
    val scale: Float,
    val centerX: Float,
    val centerY: Float,
    val k: Float,
    val ss: Int,
    val outlinePx: Float,
    val skinColor: Int,
    val pressed: PartId?,
    val pressedTag: Int = -1,
    val glow: Float = 0f,
    val heartbeat: Float = 0f,
    val breath: Float = 0f,
)

/** A finished picture: straight-alpha ARGB pixels and, per pixel, which part reference is in front. */
class Picture(val w: Int, val h: Int) {
    val pixels = IntArray(w * h)
    val pick = ShortArray(w * h)
    var key: List<Any?>? = null
}

/**
 * A small z-buffered triangle rasteriser with per-pixel cartoon shading, supersampled edges and ink outlines.
 *
 * It replaces the earlier painter's-algorithm renderer. Every pixel now holds the nearest surface, so parts that
 * overlap (a sleeve on an arm, the ribs in front of the spine) meet in clean lines instead of ragged triangle edges,
 * and the id buffer gives pixel-exact tapping. One instance owns its buffers and must be used by one thread at a time.
 */
class Rasterizer(private val scene: LayerScene) {
    private val style = scene.style
    private val vcount = scene.positions.size / 3
    private val tcount = scene.indices.size / 3

    private val sx = FloatArray(vcount)
    private val sy = FloatArray(vcount)
    private val iw = FloatArray(vcount)
    private val vnx = FloatArray(vcount)
    private val vny = FloatArray(vcount)
    private val vnz = FloatArray(vcount)

    private var bw = 0
    private var bh = 0
    private var zbuf = FloatArray(0)
    private var cbuf = IntArray(0)
    private var idbuf = ShortArray(0)
    private var gz = FloatArray(0)
    private var gcol = IntArray(0)
    private var seed = FloatArray(0)
    private var seed2 = FloatArray(0)

    private val nRefs = scene.refs.size
    private val refR = FloatArray(nRefs)
    private val refG = FloatArray(nRefs)
    private val refB = FloatArray(nRefs)

    fun render(v: ViewState, out: Picture) {
        val ss = v.ss
        val w = out.w * ss
        val h = out.h * ss
        ensureBuffers(w, h)
        val kk = v.k * ss

        val d = DIST
        val m = v.m
        for (i in 0 until nRefs) {
            val r = scene.refs[i]
            var c = if (r.isSkin) v.skinColor else r.color
            if (v.pressed != null && r.id == v.pressed && !r.ghost) c = SceneRenderer.mix(c, 0xFFFFFFFF.toInt(), 0.42f)
            if (v.pressedTag >= 0 && r.tag == v.pressedTag && !r.ghost) c = SceneRenderer.mix(c, 0xFFFFFFFF.toInt(), 0.08f + 0.2f * v.glow)
            refR[i] = ((c shr 16) and 255) / 255f
            refG[i] = ((c shr 8) and 255) / 255f
            refB[i] = (c and 255) / 255f
        }

        val pos = scene.positions
        val nrm = scene.normals
        for (i in 0 until vcount) {
            var px = pos[i * 3]; var py = pos[i * 3 + 1]; var pz = pos[i * 3 + 2]
            val pr = scene.refs[scene.vertexRef[i]]
            if (pr.pulseChannel >= 0 && pr.pivot != null) {
                val k = 1f + pr.pulseAmp * (if (pr.pulseChannel == 0) v.heartbeat else v.breath)
                px = pr.pivot.x + (px - pr.pivot.x) * k; py = pr.pivot.y + (py - pr.pivot.y) * k; pz = pr.pivot.z + (pz - pr.pivot.z) * k
            }
            val vx = m[0] * px + m[1] * py + m[2] * pz
            val vy = m[3] * px + m[4] * py + m[5] * pz
            val vz = m[6] * px + m[7] * py + m[8] * pz
            val f = d / (d - vz)
            sx[i] = (v.centerX + vx * v.scale * f) * kk
            sy[i] = (v.centerY - vy * v.scale * f) * kk
            iw[i] = 1f / (d - vz - scene.refs[scene.vertexRef[i]].zBias)
            val nx0 = nrm[i * 3]; val ny0 = nrm[i * 3 + 1]; val nz0 = nrm[i * 3 + 2]
            vnx[i] = m[0] * nx0 + m[1] * ny0 + m[2] * nz0
            vny[i] = m[3] * nx0 + m[4] * ny0 + m[5] * nz0
            vnz[i] = m[6] * nx0 + m[7] * ny0 + m[8] * nz0
        }

        java.util.Arrays.fill(zbuf, 0, w * h, 0f)
        java.util.Arrays.fill(cbuf, 0, w * h, 0)
        java.util.Arrays.fill(idbuf, 0, w * h, (-1).toShort())
        java.util.Arrays.fill(gz, 0, w * h, 0f)

        var anyGhost = false
        val idx = scene.indices
        for (t in 0 until tcount) {
            val a = idx[t * 3]; val b = idx[t * 3 + 1]; val c = idx[t * 3 + 2]
            val x0 = sx[a]; val y0 = sy[a]; val x1 = sx[b]; val y1 = sy[b]; val x2 = sx[c]; val y2 = sy[c]
            val area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)
            if (area >= -1e-6f) continue
            val ref = scene.triRef[t]
            if (scene.refs[ref].ghost) {
                anyGhost = true
                rasterTriangle(t, a, b, c, ref, true, area, w, h)
            } else {
                rasterTriangle(t, a, b, c, ref, false, area, w, h)
            }
        }

        outline(w, h, v.outlinePx * kk)
        if (anyGhost) compositeGhost(w, h)
        resolve(out, ss)
    }

    private fun ensureBuffers(w: Int, h: Int) {
        if (w == bw && h == bh) return
        bw = w; bh = h
        zbuf = FloatArray(w * h)
        cbuf = IntArray(w * h)
        idbuf = ShortArray(w * h)
        gz = FloatArray(w * h)
        gcol = IntArray(w * h)
        seed = FloatArray(w * h)
        seed2 = FloatArray(w * h)
    }

    private fun rasterTriangle(tri: Int, a: Int, b: Int, c: Int, ref: Int, ghost: Boolean, area: Float, w: Int, h: Int) {
        val x0 = sx[a]; val y0 = sy[a]; val x1 = sx[b]; val y1 = sy[b]; val x2 = sx[c]; val y2 = sy[c]
        val minX = max(0, (min(x0, min(x1, x2)) - 0.5f).toInt())
        val maxX = min(w - 1, (max(x0, max(x1, x2)) + 0.5f).toInt())
        val minY = max(0, (min(y0, min(y1, y2)) - 0.5f).toInt())
        val maxY = min(h - 1, (max(y0, max(y1, y2)) + 0.5f).toInt())
        if (minX > maxX || minY > maxY) return
        val inv = 1f / area
        val dl0x = (y1 - y2) * inv; val dl0y = (x2 - x1) * inv
        val dl1x = (y2 - y0) * inv; val dl1y = (x0 - x2) * inv
        val dl2x = (y0 - y1) * inv; val dl2y = (x1 - x0) * inv
        val px0 = minX + 0.5f
        val py0 = minY + 0.5f
        var rl0 = ((x1 - px0) * (y2 - py0) - (x2 - px0) * (y1 - py0)) * inv
        var rl1 = ((x2 - px0) * (y0 - py0) - (x0 - px0) * (y2 - py0)) * inv
        var rl2 = ((x0 - px0) * (y1 - py0) - (x1 - px0) * (y0 - py0)) * inv

        val iw0 = iw[a]; val iw1 = iw[b]; val iw2 = iw[c]
        val n0x = vnx[a]; val n0y = vny[a]; val n0z = vnz[a]
        val n1x = vnx[b]; val n1y = vny[b]; val n1z = vnz[b]
        val n2x = vnx[c]; val n2y = vny[c]; val n2z = vnz[c]
        val aoArr = scene.ao
        val ao0 = aoArr[a]; val ao1 = aoArr[b]; val ao2 = aoArr[c]
        val br = refR[ref]; val bg = refG[ref]; val bb = refB[ref]
        val gloss = scene.refs[ref].gloss
        val eps = -0.0008f

        var y = minY
        while (y <= maxY) {
            var l0 = rl0; var l1 = rl1; var l2 = rl2
            var x = minX
            var row = y * w + x
            while (x <= maxX) {
                if (l0 >= eps && l1 >= eps && l2 >= eps) {
                    val q0 = l0 * iw0; val q1 = l1 * iw1; val q2 = l2 * iw2
                    val wInv = q0 + q1 + q2
                    if (ghost) {
                        if (wInv > gz[row]) {
                            val s = 1f / wInv
                            var nx = (q0 * n0x + q1 * n1x + q2 * n2x) * s
                            var ny = (q0 * n0y + q1 * n1y + q2 * n2y) * s
                            var nz = (q0 * n0z + q1 * n1z + q2 * n2z) * s
                            val nl = 1f / sqrt(nx * nx + ny * ny + nz * nz + 1e-12f)
                            nz *= nl; nx *= nl; ny *= nl
                            val rim = 1f - abs(nz)
                            val al = (0.22f + 0.45f * rim * rim).coerceIn(0f, 1f)
                            gz[row] = wInv
                            val gr = br + (1f - br) * 0.15f
                            val gg = bg + (1f - bg) * 0.15f
                            val gb = bb + (1f - bb) * 0.15f
                            gcol[row] = pack(gr, gg, gb, al)
                        }
                    } else if (wInv > zbuf[row]) {
                        zbuf[row] = wInv
                        val s = 1f / wInv
                        var nx = (q0 * n0x + q1 * n1x + q2 * n2x) * s
                        var ny = (q0 * n0y + q1 * n1y + q2 * n2y) * s
                        var nz = (q0 * n0z + q1 * n1z + q2 * n2z) * s
                        val ao = (q0 * ao0 + q1 * ao1 + q2 * ao2) * s
                        val nl = 1f / sqrt(nx * nx + ny * ny + nz * nz + 1e-12f)
                        nx *= nl; ny *= nl; nz *= nl
                        cbuf[row] = when (style) {
                    ShadeStyle.TOON -> shade(nx, ny, nz, ao, br, bg, bb, gloss)
                    ShadeStyle.SOFT -> shadeSoft(nx, ny, nz, ao, br, bg, bb, gloss)
                    ShadeStyle.FACET -> shadeFacet(nx, ny, nz, br, bg, bb, gloss)
                }
                        idbuf[row] = ref.toShort()
                    }
                }
                l0 += dl0x; l1 += dl1x; l2 += dl2x
                x++; row++
            }
            rl0 += dl0y; rl1 += dl1y; rl2 += dl2y
            y++
        }
    }

    /** Wrap-around lighting with warm, slightly violet shadows: soft enough to read as a real child, still colourful. */
    private fun shadeSoft(nx: Float, ny: Float, nz: Float, ao: Float, br: Float, bg: Float, bb: Float, gloss: Float): Int {
        val diff = nx * LX + ny * LY + nz * LZ
        val wrap = ((diff + 0.45f) / 1.45f).coerceIn(0f, 1f)
        val soft = wrap * wrap * (3f - 2f * wrap)
        var lit = 0.50f + 0.58f * soft + 0.07f * ny
        val occ = 0.55f + 0.45f * ao
        lit *= occ
        val sh = (1f - soft) * occ
        var r = br * lit + sh * 0.10f * (0.4f + br)
        var g = bg * lit + sh * 0.02f
        var b = bb * lit + sh * 0.09f
        val rim = 1f - max(0f, nz)
        val rm = rim * rim * rim * 0.16f
        r += (1f - r) * rm; g += (1f - g) * rm * 0.9f; b += (1f - b) * rm * 0.8f
        if (gloss > 0f) {
            val sp = nx * HX + ny * HY + nz * HZ
            val hl = smooth(0.90f, 0.995f, sp) * gloss * 0.55f * occ
            r += (1f - r) * hl; g += (1f - g) * hl; b += (1f - b) * hl
        }
        return pack(r, g, b, 1f)
    }

    /** Flat, bright facets: every triangle is one tone, as in a low-poly toy. */
    private fun shadeFacet(nx: Float, ny: Float, nz: Float, br: Float, bg: Float, bb: Float, gloss: Float): Int {
        val diff = nx * LX + ny * LY + nz * LZ
        val d = max(0f, diff)
        val lit = 0.60f + 0.50f * d + 0.08f * ny
        val grey = (br + bg + bb) / 3f
        val boost = 1.10f
        val sh = (1f - d)
        var r = (grey + (br - grey) * boost) * lit + sh * 0.05f
        var g = (grey + (bg - grey) * boost) * lit + sh * 0.02f
        var b = (grey + (bb - grey) * boost) * lit + sh * 0.12f
        if (gloss > 0f) {
            val sp = nx * HX + ny * HY + nz * HZ
            val hl = smooth(0.965f, 0.99f, sp) * gloss * 1.2f
            r += (1f - r) * hl; g += (1f - g) * hl; b += (1f - b) * hl
        }
        return pack(r.coerceIn(0f, 1f), g.coerceIn(0f, 1f), b.coerceIn(0f, 1f), 1f)
    }

    private fun shade(nx: Float, ny: Float, nz: Float, ao: Float, br: Float, bg: Float, bb: Float, gloss: Float): Int {
        val diff = nx * LX + ny * LY + nz * LZ
        val b1 = smooth(-0.12f, 0.22f, diff)
        val b2 = smooth(0.55f, 0.82f, diff)
        var lit = 0.60f + 0.26f * b1 + 0.17f * b2 + 0.05f * ny
        lit *= ao
        val shadow = (1f - b1) * ao
        // shadows lean towards violet instead of grey, which keeps the picture colourful
        var r = br * lit + shadow * 0.07f + 0.0f
        var g = bg * lit + shadow * 0.04f
        var b = bb * lit + shadow * 0.15f
        val rim = 1f - max(0f, nz)
        val rm = rim * rim * rim * 0.22f
        r += (1f - r) * rm * 0.5f; g += (1f - g) * rm * 0.5f; b += (1f - b) * rm * 0.5f
        if (gloss > 0f) {
            val sp = nx * HX + ny * HY + nz * HZ
            val hl = smooth(0.978f, 0.988f, sp) * gloss * 1.8f * ao
            r += (1f - r) * hl; g += (1f - g) * hl; b += (1f - b) * hl
        }
        return pack(r, g, b, 1f)
    }

    /** Draws a dark ink line on the far side of every silhouette and of every place where two parts meet. */
    private fun outline(w: Int, h: Int, widthSamples: Float) {
        val r = max(1, (widthSamples + 0.5f).toInt())
        java.util.Arrays.fill(seed, 0, w * h, 0f)
        var any = false
        for (y in 0 until h - 1) {
            var i = y * w
            for (x in 0 until w - 1) {
                val za = zbuf[i]
                val ia = idbuf[i]
                val zr = zbuf[i + 1]
                val ir = idbuf[i + 1]
                val zd = zbuf[i + w]
                val id = idbuf[i + w]
                if (isEdge(za, ia, zr, ir)) {
                    if (za >= zr) { if (za > seed[i]) seed[i] = za } else { if (zr > seed[i + 1]) seed[i + 1] = zr }
                    any = true
                }
                if (isEdge(za, ia, zd, id)) {
                    if (za >= zd) { if (za > seed[i]) seed[i] = za } else { if (zd > seed[i + w]) seed[i + w] = zd }
                    any = true
                }
                i++
            }
        }
        if (!any) return
        // separable max filter of the seed depths
        for (y in 0 until h) {
            val base = y * w
            for (x in 0 until w) {
                var mx = 0f
                val lo = max(0, x - r); val hi = min(w - 1, x + r)
                for (k in lo..hi) { val s = seed[base + k]; if (s > mx) mx = s }
                seed2[base + x] = mx
            }
        }
        for (y in 0 until h) {
            val lo = max(0, y - r); val hi = min(h - 1, y + r)
            for (x in 0 until w) {
                var mx = 0f
                for (k in lo..hi) { val s = seed2[k * w + x]; if (s > mx) mx = s }
                val i = y * w + x
                if (mx > 0f && zbuf[i] <= mx * 1.0025f) {
                    cbuf[i] = if (style == ShadeStyle.TOON) INK else inkFor(cbuf[i])
                    if (zbuf[i] == 0f) idbuf[i] = (-2).toShort()
                }
            }
        }
    }

    /** A darker shade of the colour under the line, so the outline never looks like a black sticker. */
    private fun inkFor(c: Int): Int {
        if (c ushr 24 == 0) return INK_SOFT
        val r = ((c shr 16) and 255) * 0.50f
        val g = ((c shr 8) and 255) * 0.46f
        val b = (c and 255) * 0.58f
        return (0xFF shl 24) or (r.toInt() shl 16) or (g.toInt() shl 8) or b.toInt()
    }

    private fun isEdge(za: Float, ia: Short, zb: Float, ib: Short): Boolean {
        if (za == 0f && zb == 0f) return false
        if (za == 0f || zb == 0f) return true
        if (ia != ib) return true
        val da = 1f / za; val db = 1f / zb
        return abs(da - db) > DEPTH_EDGE
    }

    private fun compositeGhost(w: Int, h: Int) {
        for (i in 0 until w * h) {
            val g = gz[i]
            if (g <= 0f || g <= zbuf[i]) continue
            val gc = gcol[i]
            val ga = (gc ushr 24) / 255f
            val dc = cbuf[i]
            val da = (dc ushr 24) / 255f
            val oa = ga + da * (1f - ga)
            if (oa <= 0f) continue
            val r = (((gc shr 16) and 255) * ga + ((dc shr 16) and 255) * da * (1f - ga)) / oa
            val gg = (((gc shr 8) and 255) * ga + ((dc shr 8) and 255) * da * (1f - ga)) / oa
            val b = ((gc and 255) * ga + (dc and 255) * da * (1f - ga)) / oa
            cbuf[i] = (((oa * 255f + 0.5f).toInt()) shl 24) or ((r + 0.5f).toInt() shl 16) or ((gg + 0.5f).toInt() shl 8) or (b + 0.5f).toInt()
        }
    }

    private fun resolve(out: Picture, ss: Int) {
        val w = out.w; val h = out.h
        val bw2 = w * ss
        val n = ss * ss
        for (y in 0 until h) {
            for (x in 0 until w) {
                var a = 0; var r = 0; var g = 0; var b = 0
                var bestZ = -1f
                var bestId: Short = -1
                for (sy in 0 until ss) {
                    var i = (y * ss + sy) * bw2 + x * ss
                    for (sx in 0 until ss) {
                        val c = cbuf[i]
                        val ca = c ushr 24
                        a += ca
                        r += ((c shr 16) and 255) * ca
                        g += ((c shr 8) and 255) * ca
                        b += (c and 255) * ca
                        val z = zbuf[i]
                        if (z > bestZ && idbuf[i] >= 0) { bestZ = z; bestId = idbuf[i] }
                        i++
                    }
                }
                val o = y * w + x
                if (a == 0) {
                    out.pixels[o] = 0
                } else {
                    val oa = a / n
                    out.pixels[o] = (oa shl 24) or ((r / a) shl 16) or ((g / a) shl 8) or (b / a)
                }
                out.pick[o] = bestId
            }
        }
    }

    private fun smooth(e0: Float, e1: Float, x: Float): Float {
        val t = ((x - e0) / (e1 - e0)).coerceIn(0f, 1f)
        return t * t * (3f - 2f * t)
    }

    private fun pack(r: Float, g: Float, b: Float, a: Float): Int {
        val ri = (r * 255f + 0.5f).toInt().coerceIn(0, 255)
        val gi = (g * 255f + 0.5f).toInt().coerceIn(0, 255)
        val bi = (b * 255f + 0.5f).toInt().coerceIn(0, 255)
        val ai = (a * 255f + 0.5f).toInt().coerceIn(0, 255)
        return (ai shl 24) or (ri shl 16) or (gi shl 8) or bi
    }

    companion object {
        const val DIST = 9f
        private const val DEPTH_EDGE = 0.09f
        private val INK = 0xFF3B2F5E.toInt()
        private val INK_SOFT = 0xFF5B3F52.toInt()

        private val LX: Float; private val LY: Float; private val LZ: Float
        private val HX: Float; private val HY: Float; private val HZ: Float

        init {
            val lx = -0.38f; val ly = 0.62f; val lz = 0.70f
            val ll = sqrt(lx * lx + ly * ly + lz * lz)
            LX = lx / ll; LY = ly / ll; LZ = lz / ll
            val hx = LX; val hy = LY; val hz = LZ + 1f
            val hl = sqrt(hx * hx + hy * hy + hz * hz)
            HX = hx / hl; HY = hy / hl; HZ = hz / hl
        }
    }
}
