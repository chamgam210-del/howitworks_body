package com.howitworks.body.engine

import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.RectF
import kotlin.math.cos
import kotlin.math.hypot
import kotlin.math.max
import kotlin.math.min
import kotlin.math.sin

/** Everything that is drawn in one [Layer], flattened into arrays for fast per-frame processing. */
/** How the rasteriser lights a scene. */
enum class ShadeStyle {
    /** Banded cartoon shading with a dark ink outline (the original look). */
    TOON,

    /** Soft, warm, wrap-around lighting with a thin outline in a darker shade of each colour: the realistic-leaning child. */
    SOFT,

    /** Flat, bright facets of a low-poly toy with a thin coloured outline. */
    FACET,
}

class LayerScene(val layer: Layer, allParts: List<Part3D>, val style: ShadeStyle = ShadeStyle.TOON) {
    class PartRef(
        val id: PartId?,
        val ghost: Boolean,
        val pickable: Boolean,
        val isSkin: Boolean,
        val color: Int,
        val zBias: Float,
        val anchor: V3?,
        val gloss: Float,
        val tag: Int = -1,
        val pulseChannel: Int = -1,
        val pulseAmp: Float = 0f,
        val pivot: V3? = null,
    )

    val refs: List<PartRef>
    val positions: FloatArray
    val normals: FloatArray
    val ao: FloatArray
    val vertexRef: IntArray
    val indices: IntArray
    val triRef: IntArray

    init {
        val used = allParts.filter { layer in it.solidIn || layer in it.ghostIn }
        refs = used.map {
            val ghost = layer !in it.solidIn
            PartRef(it.id, ghost, !ghost && (it.id != null || it.tag >= 0), it.isSkin, it.color, it.zBias, it.anchor, it.gloss, it.tag, it.pulseChannel, it.pulseAmp, it.pivot)
        }
        val vc = used.sumOf { it.mesh.vertexCount }
        val ic = used.sumOf { it.mesh.indices.size }
        positions = FloatArray(vc * 3)
        normals = FloatArray(vc * 3)
        ao = FloatArray(vc) { 1f }
        vertexRef = IntArray(vc)
        indices = IntArray(ic)
        triRef = IntArray(ic / 3)
        var vo = 0
        var io = 0
        used.forEachIndexed { r, p ->
            p.mesh.positions.copyInto(positions, vo * 3)
            p.mesh.normals.copyInto(normals, vo * 3)
            p.mesh.ao?.copyInto(ao, vo)
            for (i in 0 until p.mesh.vertexCount) vertexRef[vo + i] = r
            for (i in p.mesh.indices.indices) indices[io + i] = p.mesh.indices[i] + vo
            for (t in 0 until p.mesh.triangleCount) triRef[io / 3 + t] = r
            vo += p.mesh.vertexCount
            io += p.mesh.indices.size
        }
    }
}

class AnchorPoint(val id: PartId, val x: Float, val y: Float, val visible: Boolean)

/** Where the 3D body is drawn at what quality. Tests flip [synchronousFull] so screenshots show the finest picture. */
object RenderConfig {
    @Volatile var synchronousFull = false
}

enum class Quality { FAST, FULL }

/**
 * Renders one [LayerScene]: a quick low-resolution picture while the child is turning the body, and a smooth
 * supersampled one once it holds still. Also answers "which body part is under this finger?" from the picture itself.
 */
class SceneRenderer(val scene: LayerScene, private val fastLongSide: Float = FAST_LONG_SIDE) {
    private val fast = Rasterizer(scene)
    private var full: Rasterizer? = null
    private val fullLock = Any()
    private var frame: Picture? = null
    private var bitmap: Bitmap? = null
    private var fullPicture: Picture? = null
    private var fullBitmap: Bitmap? = null
    private val paint = Paint().apply { isFilterBitmap = true; isAntiAlias = true }

    private var lastKey: List<Any?>? = null
    private var anchorCache: List<AnchorPoint> = emptyList()
    private var view: ViewState? = null
    private val m = FloatArray(9)
    private var dispW = 1f
    private var dispH = 1f

    /** Pixels per world unit and screen centre of the last [update]; used by overlays. */
    var scale = 1f
        private set
    var centerX = 0f
        private set
    var centerY = 0f
        private set

    /** Cheap, synchronous picture used while the body moves; also feeds tapping and the tap markers. */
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
        pressedTag: Int = -1,
        glow: Float = 0f,
        heartbeat: Float = 0f,
        breath: Float = 0f,
    ) {
        val key = listOf(yaw, pitch, zoom, panX, panY, width, height, skinColor, pressed, pressedTag, glow, heartbeat, breath)
        if (key == lastKey) return
        lastKey = key
        dispW = width; dispH = height

        val cy = cos(yaw); val sy0 = sin(yaw); val cp = cos(pitch); val sp = sin(pitch)
        // view = Rx(pitch) * Ry(yaw)
        m[0] = cy; m[1] = 0f; m[2] = sy0
        m[3] = -sp * -sy0; m[4] = cp; m[5] = -sp * cy
        m[6] = cp * -sy0; m[7] = sp; m[8] = cp * cy

        scale = min(height * 0.9f / 4.5f, width * 0.92f / 2.5f) * zoom
        centerX = width / 2f + panX
        centerY = height / 2f + panY - 0.05f * scale

        val outline = (max(width, height) * 0.0016f).coerceIn(1.6f, 4f) * (if (scene.style == ShadeStyle.TOON) 1f else 0.7f)
        view = ViewState(m.copyOf(), scale, centerX, centerY, fastFactor(width, height), 1, outline, skinColor, pressed, pressedTag, glow, heartbeat, breath)
        val k = view!!.k
        val fw = max(8, (width * k).toInt()); val fh = max(8, (height * k).toInt())
        val f = frame?.takeIf { it.w == fw && it.h == fh } ?: Picture(fw, fh).also { frame = it; bitmap = null }
        fast.render(view!!, f)
        fullPicture = null
        anchorCache = computeAnchors()
        if (RenderConfig.synchronousFull) renderFullNow()
    }

    private fun fastFactor(w: Float, h: Float) = min(1f, fastLongSide / max(w, h))

    private fun fullFactor(w: Float, h: Float) = min(1f, FULL_LONG_SIDE / max(w, h))

    /** True when [update] has shown a new camera and the fine picture for it has not been made yet. */
    fun needsFull(): Boolean = view != null && fullPicture == null

    /**
     * Captures the current camera so the fine picture can be made on another thread. Call on the thread that calls
     * [update]; run the returned job anywhere; hand its result to [publishFull] on the first thread again.
     */
    fun fullJob(): (() -> Pair<List<Any?>?, Picture>)? {
        val v = view ?: return null
        val key = lastKey
        val k = fullFactor(dispW, dispH)
        val fw = max(8, (dispW * k).toInt()); val fh = max(8, (dispH * k).toInt())
        val fv = ViewState(v.m, v.scale, v.centerX, v.centerY, k, 2, v.outlinePx, v.skinColor, v.pressed, v.pressedTag, v.glow, v.heartbeat, v.breath)
        return {
            synchronized(fullLock) {
                val r = full ?: Rasterizer(scene).also { full = it }
                val f = Picture(fw, fh)
                r.render(fv, f)
                key to f
            }
        }
    }

    /** Shows a fine picture made by [fullJob] if it still belongs to the current camera. */
    fun publishFull(key: List<Any?>?, f: Picture): Boolean {
        if (key != lastKey) return false
        fullPicture = f
        fullBitmap = null
        return true
    }

    fun renderFullNow() {
        val (key, pic) = fullJob()?.invoke() ?: return
        publishFull(key, pic)
    }

    fun draw(canvas: Canvas) {
        val ff = fullPicture
        val bmp: Bitmap
        if (ff != null) {
            bmp = fullBitmap ?: Bitmap.createBitmap(ff.w, ff.h, Bitmap.Config.ARGB_8888).also { fullBitmap = it; it.setPixels(ff.pixels, 0, ff.w, 0, 0, ff.w, ff.h) }
        } else {
            val f = frame ?: return
            val b = bitmap ?: Bitmap.createBitmap(f.w, f.h, Bitmap.Config.ARGB_8888).also { bitmap = it }
            b.setPixels(f.pixels, 0, f.w, 0, 0, f.w, f.h)
            bmp = b
        }
        canvas.drawBitmap(bmp, null, RectF(0f, 0f, dispW, dispH), paint)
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
            val vx = m[0] * a.x + m[1] * a.y + m[2] * a.z
            val vy = m[3] * a.x + m[4] * a.y + m[5] * a.z
            val vz = m[6] * a.x + m[7] * a.y + m[8] * a.z
            val f = Rasterizer.DIST / (Rasterizer.DIST - vz)
            val px = centerX + vx * scale * f
            val py = centerY - vy * scale * f
            val snapped = snapToPart(px, py, id)
            val visible = snapped != null
            val prev = best[id]
            if (prev == null || (visible && (!prev.second.visible || vz > prev.first))) {
                best[id] = vz to AnchorPoint(id, snapped?.first ?: px, snapped?.second ?: py, visible)
            }
        }
        return best.values.map { it.second }
    }

    private fun pickAt(px: Float, py: Float): PartId? {
        val f = frame ?: return null
        val fx = (px / dispW * f.w).toInt()
        val fy = (py / dispH * f.h).toInt()
        if (fx < 0 || fy < 0 || fx >= f.w || fy >= f.h) return null
        val r = f.pick[fy * f.w + fx].toInt()
        if (r < 0) return null
        val ref = scene.refs[r]
        return if (ref.pickable) ref.id else null
    }

    /** Looks for a pixel of [id] at or right next to the point; returns its centre in display pixels. */
    private fun snapToPart(px: Float, py: Float, id: PartId): Pair<Float, Float>? {
        val f = frame ?: return null
        val cx = (px / dispW * f.w).toInt()
        val cy = (py / dispH * f.h).toInt()
        for (r in 0..2) {
            var best: Pair<Float, Float>? = null
            var bestD = Float.MAX_VALUE
            for (dy in -r..r) for (dx in -r..r) {
                if (max(kotlin.math.abs(dx), kotlin.math.abs(dy)) != r) continue
                val x = cx + dx; val y = cy + dy
                if (x < 0 || y < 0 || x >= f.w || y >= f.h) continue
                val ref = f.pick[y * f.w + x].toInt()
                if (ref < 0 || !scene.refs[ref].pickable || scene.refs[ref].id != id) continue
                val d = (dx * dx + dy * dy).toFloat()
                if (d < bestD) { bestD = d; best = ((x + 0.5f) / f.w * dispW) to ((y + 0.5f) / f.h * dispH) }
            }
            if (best != null) return best
        }
        return null
    }

    private fun exactHit(px: Float, py: Float): PartId? = pickAt(px, py)

    /** What [project] says about one world point: where it lands on screen and how it faces the viewer. */
    class Projected(val x: Float, val y: Float, val depth: Float, val facing: Float)

    /** Screen position of a world point for the last [update]; [facing] is > 0 when [normal] points at the viewer. */
    fun project(p: V3, normal: V3 = V3.Z): Projected {
        val vx = m[0] * p.x + m[1] * p.y + m[2] * p.z
        val vy = m[3] * p.x + m[4] * p.y + m[5] * p.z
        val vz = m[6] * p.x + m[7] * p.y + m[8] * p.z
        val f = Rasterizer.DIST / (Rasterizer.DIST - vz)
        val facing = m[6] * normal.x + m[7] * normal.y + m[8] * normal.z
        return Projected(centerX + vx * scale * f, centerY - vy * scale * f, vz, facing)
    }

    /** The [Part3D.tag] of the pixel under the point, or -1. */
    fun tagAt(px: Float, py: Float): Int {
        val f = frame ?: return -1
        val fx = (px / dispW * f.w).toInt()
        val fy = (py / dispH * f.h).toInt()
        if (fx < 0 || fy < 0 || fx >= f.w || fy >= f.h) return -1
        val r = f.pick[fy * f.w + fx].toInt()
        return if (r < 0) -1 else scene.refs[r].tag
    }

    /** The tag of the nearest tagged pixel within [radiusPx] of the point (forgiving taps on thin things), or -1. */
    fun tagNear(px: Float, py: Float, radiusPx: Float): Int {
        val f = frame ?: return -1
        val cx = (px / dispW * f.w).toInt()
        val cy = (py / dispH * f.h).toInt()
        val rr = (radiusPx / dispW * f.w).toInt().coerceAtLeast(1)
        var best = -1
        var bestD = Int.MAX_VALUE
        for (dy in -rr..rr) for (dx in -rr..rr) {
            val d = dx * dx + dy * dy
            if (d > rr * rr || d >= bestD) continue
            val x = cx + dx; val y = cy + dy
            if (x < 0 || y < 0 || x >= f.w || y >= f.h) continue
            val r = f.pick[y * f.w + x].toInt()
            if (r < 0) continue
            val t = scene.refs[r].tag
            if (t >= 0) { best = t; bestD = d }
        }
        return best
    }

    /** Which body part's pixels are under the point (any part, tappable or not), from the last picture. */
    fun partAt(px: Float, py: Float): PartId? = pickAt(px, py)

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

    companion object {
        /**
         * The pan that puts world point [p] in the middle of a [width] x [height] view at the given spin and [zoom],
         * so the camera can fly to a body part.
         */
        fun panToCentre(p: V3, yaw: Float, pitch: Float, zoom: Float, width: Float, height: Float): Pair<Float, Float> {
            val cy = cos(yaw); val sy0 = sin(yaw); val cp = cos(pitch); val sp = sin(pitch)
            val vx = cy * p.x + sy0 * p.z
            val vy = -sp * -sy0 * p.x + cp * p.y + -sp * cy * p.z
            val vz = cp * -sy0 * p.x + sp * p.y + cp * cy * p.z
            val scale = min(height * 0.9f / 4.5f, width * 0.92f / 2.5f) * zoom
            val f = Rasterizer.DIST / (Rasterizer.DIST - vz)
            return (-vx * scale * f) to (vy * scale * f + 0.05f * scale)
        }

        const val FULL_LONG_SIDE = 1000f
        const val FAST_LONG_SIDE = 560f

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
    }
}
