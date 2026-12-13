package com.howitworks.body.engine

import android.graphics.Canvas
import android.graphics.Paint
import kotlin.math.cos
import kotlin.math.hypot
import kotlin.math.min
import kotlin.math.sin

/** Everything that is drawn in one [Layer], flattened into arrays for fast per-frame processing. */
class LayerScene(val layer: Layer, allParts: List<Part3D>) {
    class PartRef(
        val id: PartId?,
        val ghost: Boolean,
        val pickable: Boolean,
        val isSkin: Boolean,
        val color: Int,
        val zBias: Float,
        val anchor: V3?,
    )

    val refs: List<PartRef>
    val positions: FloatArray
    val normals: FloatArray
    val vertexRef: IntArray
    val indices: IntArray
    val triRef: IntArray

    init {
        val used = allParts.filter { layer in it.solidIn || layer in it.ghostIn }
        refs = used.map {
            val ghost = layer !in it.solidIn
            PartRef(it.id, ghost, !ghost && it.id != null, it.isSkin, it.color, it.zBias, it.anchor)
        }
        val vc = used.sumOf { it.mesh.vertexCount }
        val ic = used.sumOf { it.mesh.indices.size }
        positions = FloatArray(vc * 3)
        normals = FloatArray(vc * 3)
        vertexRef = IntArray(vc)
        indices = IntArray(ic)
        triRef = IntArray(ic / 3)
        var vo = 0
        var io = 0
        used.forEachIndexed { r, p ->
            p.mesh.positions.copyInto(positions, vo * 3)
            p.mesh.normals.copyInto(normals, vo * 3)
            for (i in 0 until p.mesh.vertexCount) vertexRef[vo + i] = r
            for (i in p.mesh.indices.indices) indices[io + i] = p.mesh.indices[i] + vo
            for (t in 0 until p.mesh.triangleCount) triRef[io / 3 + t] = r
            vo += p.mesh.vertexCount
            io += p.mesh.indices.size
        }
    }
}

class AnchorPoint(val id: PartId, val x: Float, val y: Float, val visible: Boolean)

/**
 * Tiny software 3D pipeline: rotate, perspective-project, shade per vertex, depth-sort triangles
 * back-to-front (painter's algorithm) and hand the result to Skia in a single drawVertices call.
 * Also answers "which body part is under this finger?" using the exact geometry that was drawn.
 */
class SceneRenderer(val scene: LayerScene) {
    private val vcount = scene.positions.size / 3
    private val tcount = scene.indices.size / 3

    private val sx = FloatArray(vcount)
    private val sy = FloatArray(vcount)
    private val depth = FloatArray(vcount)
    private val colors = IntArray(vcount)

    private val keys = LongArray(tcount)
    private var sortedCount = 0
    private val sortedTris = IntArray(tcount)
    private val outVerts = FloatArray(tcount * 6)
    private val outColors = IntArray(tcount * 3)
    private val paint = Paint().apply { isAntiAlias = true; style = Paint.Style.FILL }

    private var lastKey: List<Any?>? = null
    private var anchorCache: List<AnchorPoint> = emptyList()

    /** Pixels per world unit and screen centre of the last [update]; used by overlays. */
    var scale = 1f
        private set
    var centerX = 0f
        private set
    var centerY = 0f
        private set

    private var m00 = 1f; private var m01 = 0f; private var m02 = 0f
    private var m10 = 0f; private var m11 = 1f; private var m12 = 0f
    private var m20 = 0f; private var m21 = 0f; private var m22 = 1f

    fun update(
        yaw: Float,
        pitch: Float,
        zoom: Float,
        panX: Float,
        panY: Float,
        width: Float,
        height: Float,
        skinColor: Int,
        pressed: PartId?,
    ) {
        val key = listOf(yaw, pitch, zoom, panX, panY, width, height, skinColor, pressed)
        if (key == lastKey) return
        lastKey = key

        val cy = cos(yaw); val sy0 = sin(yaw); val cp = cos(pitch); val sp = sin(pitch)
        // view = Rx(pitch) * Ry(yaw)
        m00 = cy; m01 = 0f; m02 = sy0
        m10 = -sp * -sy0; m11 = cp; m12 = -sp * cy
        m20 = cp * -sy0; m21 = sp; m22 = cp * cy

        scale = min(height * 0.9f / 4.5f, width * 0.92f / 2.5f) * zoom
        centerX = width / 2f + panX
        centerY = height / 2f + panY - 0.05f * scale

        val refColors = IntArray(scene.refs.size) { i ->
            val r = scene.refs[i]
            var c = if (r.isSkin) skinColor else r.color
            if (pressed != null && r.id == pressed && !r.ghost) c = mix(c, 0xFFFFFFFF.toInt(), 0.4f)
            c
        }

        val pos = scene.positions
        val nrm = scene.normals
        val d = 9f
        // light direction (view space)
        val lx = -0.35f; val ly = 0.6f; val lz = 0.72f
        val ll = kotlin.math.sqrt(lx * lx + ly * ly + lz * lz)
        val Lx = lx / ll; val Ly = ly / ll; val Lz = lz / ll
        // half vector for a soft specular highlight
        val hx = Lx; val hy = Ly; val hz = Lz + 1f
        val hl = kotlin.math.sqrt(hx * hx + hy * hy + hz * hz)
        val Hx = hx / hl; val Hy = hy / hl; val Hz = hz / hl

        for (i in 0 until vcount) {
            val px = pos[i * 3]; val py = pos[i * 3 + 1]; val pz = pos[i * 3 + 2]
            val vx = m00 * px + m01 * py + m02 * pz
            val vy = m10 * px + m11 * py + m12 * pz
            val vz = m20 * px + m21 * py + m22 * pz
            val f = d / (d - vz)
            sx[i] = centerX + vx * scale * f
            sy[i] = centerY - vy * scale * f

            val ref = scene.refs[scene.vertexRef[i]]
            depth[i] = vz + ref.zBias

            val nx0 = nrm[i * 3]; val ny0 = nrm[i * 3 + 1]; val nz0 = nrm[i * 3 + 2]
            val nx = m00 * nx0 + m01 * ny0 + m02 * nz0
            val ny = m10 * nx0 + m11 * ny0 + m12 * nz0
            val nz = m20 * nx0 + m21 * ny0 + m22 * nz0
            val base = refColors[scene.vertexRef[i]]
            if (ref.ghost) {
                val rim = 1f - kotlin.math.abs(nz)
                val a = (0.17f + 0.40f * rim * rim).coerceIn(0f, 1f)
                colors[i] = withAlpha(mix(base, 0xFFFFFFFF.toInt(), 0.15f), a)
            } else {
                val diff = maxOf(0f, nx * Lx + ny * Ly + nz * Lz)
                val shade = 0.66f + 0.42f * diff + 0.06f * ny
                val spec = maxOf(0f, nx * Hx + ny * Hy + nz * Hz)
                val sp2 = spec * spec; val sp4 = sp2 * sp2; val sp8 = sp4 * sp4
                val specular = sp8 * sp8 * 0.28f
                colors[i] = shadeColor(base, shade, specular)
            }
        }

        var n = 0
        val idx = scene.indices
        for (t in 0 until tcount) {
            val a = idx[t * 3]; val b = idx[t * 3 + 1]; val c = idx[t * 3 + 2]
            val ref = scene.refs[scene.triRef[t]]
            if (!ref.ghost) {
                val area = (sx[b] - sx[a]) * (sy[c] - sy[a]) - (sx[c] - sx[a]) * (sy[b] - sy[a])
                if (area >= 0f) continue
            }
            val z = (depth[a] + depth[b] + depth[c]) / 3f
            val bits = java.lang.Float.floatToIntBits(z)
            val sortable = if (bits < 0) bits xor Int.MAX_VALUE else bits
            keys[n++] = (sortable.toLong() shl 32) or (t.toLong() and 0xffffffffL)
        }
        java.util.Arrays.sort(keys, 0, n)
        sortedCount = n
        for (k in 0 until n) {
            val t = (keys[k] and 0xffffffffL).toInt()
            sortedTris[k] = t
            for (j in 0 until 3) {
                val v = idx[t * 3 + j]
                outVerts[(k * 3 + j) * 2] = sx[v]
                outVerts[(k * 3 + j) * 2 + 1] = sy[v]
                outColors[k * 3 + j] = colors[v]
            }
        }
        anchorCache = computeAnchors()
    }

    fun draw(canvas: Canvas) {
        if (sortedCount == 0) return
        canvas.drawVertices(Canvas.VertexMode.TRIANGLES, sortedCount * 6, outVerts, 0, null, 0, outColors, 0, null, 0, 0, paint)
    }

    /** Positions of the "tap me" markers for parts that are currently in plain view. */
    fun anchors(): List<AnchorPoint> = anchorCache

    private fun computeAnchors(): List<AnchorPoint> {
        // one marker per body part: the visible one closest to the viewer
        val best = LinkedHashMap<PartId, Pair<Float, AnchorPoint>>()
        for (r in scene.refs) {
            val a = r.anchor ?: continue
            val id = r.id ?: continue
            if (!r.pickable) continue
            val vx = m00 * a.x + m01 * a.y + m02 * a.z
            val vy = m10 * a.x + m11 * a.y + m12 * a.z
            val vz = m20 * a.x + m21 * a.y + m22 * a.z
            val f = 9f / (9f - vz)
            val px = centerX + vx * scale * f
            val py = centerY - vy * scale * f
            val visible = exactHit(px, py) == id
            val prev = best[id]
            if (prev == null || (visible && (!prev.second.visible || vz > prev.first))) {
                best[id] = vz to AnchorPoint(id, px, py, visible)
            }
        }
        return best.values.map { it.second }
    }

    private fun exactHit(px: Float, py: Float): PartId? {
        val idx = scene.indices
        for (k in sortedCount - 1 downTo 0) {
            val t = sortedTris[k]
            val ref = scene.refs[scene.triRef[t]]
            if (!ref.pickable) continue
            val a = idx[t * 3]; val b = idx[t * 3 + 1]; val c = idx[t * 3 + 2]
            if (inTriangle(px, py, sx[a], sy[a], sx[b], sy[b], sx[c], sy[c])) return ref.id
        }
        return null
    }

    /** Finds the part the child meant to touch, being generous with small parts. */
    fun hitTest(px: Float, py: Float, snapRadius: Float): PartId? {
        val exact = exactHit(px, py)
        var best: AnchorPoint? = null
        var bestD = snapRadius
        for (a in anchorCache) {
            if (!a.visible) continue
            val dd = hypot(a.x - px, a.y - py)
            if (dd <= bestD) { bestD = dd; best = a }
        }
        return if (best != null && (exact == null || exact == PartId.SKIN || exact == best.id)) best.id else exact
    }

    private fun inTriangle(px: Float, py: Float, ax: Float, ay: Float, bx: Float, by: Float, cx: Float, cy: Float): Boolean {
        val d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by)
        val d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy)
        val d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay)
        val neg = d1 < 0 || d2 < 0 || d3 < 0
        val pos = d1 > 0 || d2 > 0 || d3 > 0
        return !(neg && pos)
    }

    companion object {
        fun mix(a: Int, b: Int, t: Float): Int {
            val ar = (a shr 16) and 255; val ag = (a shr 8) and 255; val ab = a and 255
            val br = (b shr 16) and 255; val bg = (b shr 8) and 255; val bb = b and 255
            return (0xFF shl 24) or
                ((ar + (br - ar) * t).toInt() shl 16) or
                ((ag + (bg - ag) * t).toInt() shl 8) or
                (ab + (bb - ab) * t).toInt()
        }

        fun withAlpha(rgb: Int, alpha: Float): Int {
            val a = (alpha * 255f).toInt().coerceIn(0, 255)
            return (a shl 24) or (rgb and 0xFFFFFF)
        }

        private fun shadeColor(base: Int, shade: Float, specular: Float): Int {
            val r = (((base shr 16) and 255) * shade + 255f * specular).toInt().coerceIn(0, 255)
            val g = (((base shr 8) and 255) * shade + 255f * specular).toInt().coerceIn(0, 255)
            val b = ((base and 255) * shade + 255f * specular).toInt().coerceIn(0, 255)
            return (0xFF shl 24) or (r shl 16) or (g shl 8) or b
        }
    }
}
