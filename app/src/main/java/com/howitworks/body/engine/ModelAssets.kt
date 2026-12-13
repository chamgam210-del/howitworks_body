package com.howitworks.body.engine

import android.content.Context
import org.json.JSONObject
import java.io.IOException
import java.nio.ByteBuffer
import java.nio.ByteOrder
import kotlin.math.max
import kotlin.math.sqrt

/** One triangle mesh read from a GLB file, already placed in world space, with its base colour and the node's name. */
class GlbMesh(val name: String, val mesh: Mesh, val color: Int)

/**
 * A small reader for binary glTF (`.glb`) files: positions, normals, triangle indices, node transforms and base colours.
 * Textures, skins and animations are ignored. It exists so a model made with a free image-to-3D tool can be dropped into
 * `app/src/main/assets/models/` and replace the code-built art without touching anything else.
 */
object Glb {
    fun parse(bytes: ByteArray): List<GlbMesh> {
        val bb = ByteBuffer.wrap(bytes).order(ByteOrder.LITTLE_ENDIAN)
        require(bb.int == 0x46546C67) { "not a GLB file" }
        bb.int; bb.int
        var json: JSONObject? = null
        var bin: ByteBuffer? = null
        while (bb.remaining() >= 8) {
            val len = bb.int
            val type = bb.int
            val chunk = ByteArray(len)
            bb.get(chunk)
            when (type) {
                0x4E4F534A -> json = JSONObject(String(chunk, Charsets.UTF_8))
                0x004E4942 -> bin = ByteBuffer.wrap(chunk).order(ByteOrder.LITTLE_ENDIAN)
            }
        }
        val doc = requireNotNull(json) { "GLB has no JSON chunk" }
        val data = requireNotNull(bin) { "GLB has no binary chunk" }
        val out = ArrayList<GlbMesh>()
        val nodes = doc.optJSONArray("nodes") ?: return out
        val scenes = doc.optJSONArray("scenes")
        val roots = ArrayList<Int>()
        val sceneRoots = scenes?.optJSONObject(doc.optInt("scene", 0))?.optJSONArray("nodes")
        if (sceneRoots != null) for (i in 0 until sceneRoots.length()) roots += sceneRoots.getInt(i)
        else for (i in 0 until nodes.length()) roots += i

        fun visit(index: Int, parent: FloatArray) {
            val node = nodes.getJSONObject(index)
            val world = multiply(parent, localMatrix(node))
            if (node.has("mesh")) {
                val mesh = doc.getJSONArray("meshes").getJSONObject(node.getInt("mesh"))
                val name = node.optString("name", mesh.optString("name", ""))
                val prims = mesh.getJSONArray("primitives")
                for (p in 0 until prims.length()) readPrimitive(doc, data, prims.getJSONObject(p), world, name)?.let { out += it }
            }
            val kids = node.optJSONArray("children")
            if (kids != null) for (k in 0 until kids.length()) visit(kids.getInt(k), world)
        }
        for (r in roots) visit(r, IDENTITY)
        return out
    }

    private val IDENTITY = floatArrayOf(1f, 0f, 0f, 0f, 0f, 1f, 0f, 0f, 0f, 0f, 1f, 0f, 0f, 0f, 0f, 1f)

    private fun localMatrix(node: JSONObject): FloatArray {
        node.optJSONArray("matrix")?.let { m -> return FloatArray(16) { m.getDouble(it).toFloat() } }
        val t = node.optJSONArray("translation")?.let { floatArrayOf(it.getDouble(0).toFloat(), it.getDouble(1).toFloat(), it.getDouble(2).toFloat()) } ?: floatArrayOf(0f, 0f, 0f)
        val q = node.optJSONArray("rotation")?.let { floatArrayOf(it.getDouble(0).toFloat(), it.getDouble(1).toFloat(), it.getDouble(2).toFloat(), it.getDouble(3).toFloat()) } ?: floatArrayOf(0f, 0f, 0f, 1f)
        val s = node.optJSONArray("scale")?.let { floatArrayOf(it.getDouble(0).toFloat(), it.getDouble(1).toFloat(), it.getDouble(2).toFloat()) } ?: floatArrayOf(1f, 1f, 1f)
        val (x, y, z, w) = q.toList()
        val m = FloatArray(16)
        m[0] = (1 - 2 * (y * y + z * z)) * s[0]; m[1] = 2 * (x * y + z * w) * s[0]; m[2] = 2 * (x * z - y * w) * s[0]
        m[4] = 2 * (x * y - z * w) * s[1]; m[5] = (1 - 2 * (x * x + z * z)) * s[1]; m[6] = 2 * (y * z + x * w) * s[1]
        m[8] = 2 * (x * z + y * w) * s[2]; m[9] = 2 * (y * z - x * w) * s[2]; m[10] = (1 - 2 * (x * x + y * y)) * s[2]
        m[12] = t[0]; m[13] = t[1]; m[14] = t[2]; m[15] = 1f
        return m
    }

    private fun multiply(a: FloatArray, b: FloatArray): FloatArray {
        val r = FloatArray(16)
        for (c in 0 until 4) for (rr in 0 until 4) {
            var v = 0f
            for (k in 0 until 4) v += a[k * 4 + rr] * b[c * 4 + k]
            r[c * 4 + rr] = v
        }
        return r
    }

    private fun readPrimitive(doc: JSONObject, data: ByteBuffer, prim: JSONObject, m: FloatArray, name: String): GlbMesh? {
        if (prim.optInt("mode", 4) != 4) return null
        val attrs = prim.getJSONObject("attributes")
        if (!attrs.has("POSITION")) return null
        val pos = readFloats(doc, data, attrs.getInt("POSITION"))
        val n = pos.size / 3
        val verts = ArrayList<V3>(n)
        for (i in 0 until n) {
            val x = pos[i * 3]; val y = pos[i * 3 + 1]; val z = pos[i * 3 + 2]
            verts += V3(m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14])
        }
        val idx = if (prim.has("indices")) readInts(doc, data, prim.getInt("indices")) else IntArray(n) { it }
        val color = prim.optInt("material", -1).let { mi ->
            val rgba = if (mi >= 0) doc.optJSONArray("materials")?.optJSONObject(mi)?.optJSONObject("pbrMetallicRoughness")?.optJSONArray("baseColorFactor") else null
            if (rgba == null) 0xFFFFFFFF.toInt() else {
                fun ch(i: Int) = (rgba.getDouble(i).coerceIn(0.0, 1.0) * 255.0 + 0.5).toInt()
                (0xFF shl 24) or (ch(0) shl 16) or (ch(1) shl 8) or ch(2)
            }
        }
        val mesh = if (attrs.has("NORMAL")) {
            val nr = readFloats(doc, data, attrs.getInt("NORMAL"))
            val nrm = FloatArray(n * 3)
            for (i in 0 until n) {
                val x = nr[i * 3]; val y = nr[i * 3 + 1]; val z = nr[i * 3 + 2]
                var wx = m[0] * x + m[4] * y + m[8] * z; var wy = m[1] * x + m[5] * y + m[9] * z; var wz = m[2] * x + m[6] * y + m[10] * z
                val l = sqrt(wx * wx + wy * wy + wz * wz).let { if (it < 1e-8f) 1f else it }
                wx /= l; wy /= l; wz /= l
                nrm[i * 3] = wx; nrm[i * 3 + 1] = wy; nrm[i * 3 + 2] = wz
            }
            val p = FloatArray(n * 3)
            for (i in 0 until n) { p[i * 3] = verts[i].x; p[i * 3 + 1] = verts[i].y; p[i * 3 + 2] = verts[i].z }
            Mesh(p, nrm, idx)
        } else finishMesh(verts, idx.toList())
        return GlbMesh(name, mesh, color)
    }

    private fun accessorWindow(doc: JSONObject, data: ByteBuffer, index: Int): Triple<Int, Int, JSONObject> {
        val acc = doc.getJSONArray("accessors").getJSONObject(index)
        val view = doc.getJSONArray("bufferViews").getJSONObject(acc.getInt("bufferView"))
        val offset = view.optInt("byteOffset", 0) + acc.optInt("byteOffset", 0)
        return Triple(offset, view.optInt("byteStride", 0), acc)
    }

    private fun readFloats(doc: JSONObject, data: ByteBuffer, index: Int): FloatArray {
        val (offset, stride, acc) = accessorWindow(doc, data, index)
        val count = acc.getInt("count")
        val comps = when (acc.getString("type")) { "VEC3" -> 3; "VEC2" -> 2; "VEC4" -> 4; else -> 1 }
        val step = if (stride > 0) stride else comps * 4
        val out = FloatArray(count * comps)
        for (i in 0 until count) for (c in 0 until comps) out[i * comps + c] = data.getFloat(offset + i * step + c * 4)
        return out
    }

    private fun readInts(doc: JSONObject, data: ByteBuffer, index: Int): IntArray {
        val (offset, stride, acc) = accessorWindow(doc, data, index)
        val count = acc.getInt("count")
        val type = acc.getInt("componentType")
        val size = when (type) { 5121 -> 1; 5123 -> 2; else -> 4 }
        val step = if (stride > 0) stride else size
        return IntArray(count) { i ->
            val o = offset + i * step
            when (type) { 5121 -> data.get(o).toInt() and 0xFF; 5123 -> data.getShort(o).toInt() and 0xFFFF; else -> data.getInt(o) }
        }
    }

    /** Moves and scales the meshes so they are [height] tall, centred sideways, with their lowest point at [bottomY]. */
    fun fit(meshes: List<GlbMesh>, height: Float, bottomY: Float, centreY: Boolean = false): List<GlbMesh> {
        if (meshes.isEmpty()) return meshes
        var minX = Float.MAX_VALUE; var maxX = -Float.MAX_VALUE; var minY = Float.MAX_VALUE; var maxY = -Float.MAX_VALUE
        var minZ = Float.MAX_VALUE; var maxZ = -Float.MAX_VALUE
        for (g in meshes) for (i in 0 until g.mesh.vertexCount) {
            val x = g.mesh.positions[i * 3]; val y = g.mesh.positions[i * 3 + 1]; val z = g.mesh.positions[i * 3 + 2]
            minX = minOf(minX, x); maxX = max(maxX, x); minY = minOf(minY, y); maxY = max(maxY, y); minZ = minOf(minZ, z); maxZ = max(maxZ, z)
        }
        val k = height / max(maxY - minY, 1e-4f)
        val cx = (minX + maxX) / 2f; val cz = (minZ + maxZ) / 2f
        val dy = if (centreY) -(minY + maxY) / 2f * k else bottomY - minY * k
        return meshes.map { g ->
            val p = FloatArray(g.mesh.positions.size)
            for (i in 0 until g.mesh.vertexCount) {
                p[i * 3] = (g.mesh.positions[i * 3] - cx) * k
                p[i * 3 + 1] = g.mesh.positions[i * 3 + 1] * k + dy
                p[i * 3 + 2] = (g.mesh.positions[i * 3 + 2] - cz) * k
            }
            GlbMesh(g.name, Mesh(p, g.mesh.normals, g.mesh.indices, g.mesh.ao), g.color)
        }
    }
}

/**
 * The swap-in point for real 3D models. Put a file in `app/src/main/assets/models/` and it is used instead of the
 * code-built art, with no other change:
 *
 *  - `child.glb`: the outside body (about 4.15 units tall once fitted, feet on y = -2). Meshes named `eyes`, `ears`,
 *    `nose`, `mouth` become tappable parts; a mesh with `skin` in its name takes the chosen skin tone.
 *  - `arm.glb`, `eye.glb`, `heart.glb`: the inside screens. Mesh names pick the clickable system, see
 *    [com.howitworks.body.scenes.InsideModels.systemFor] (`muscle`, `bone`, `blood`/`vessel`, `nerve`, `see`/`eye`, `pump`/`heart`, `lung`).
 *
 * Only the geometry and base colours are read (see [Glb]); a mesh without a matching name is shown but not clickable.
 */
object ModelAssets {
    private const val DIR = "models"

    fun bytes(context: Context, name: String): ByteArray? =
        try { context.assets.open("$DIR/$name.glb").use { it.readBytes() } } catch (_: IOException) { null }

    /** The outside body from `child.glb`, or null when there is no such file or it cannot be read. */
    fun bodyParts(context: Context): List<Part3D>? {
        val data = bytes(context, "child") ?: return null
        return try { bodyParts(Glb.parse(data)) } catch (_: Exception) { null }
    }

    fun bodyParts(meshes: List<GlbMesh>): List<Part3D>? {
        if (meshes.isEmpty()) return null
        val body = setOf(Layer.BODY)
        return Glb.fit(meshes, 4.15f, -2.0f).map { g ->
            val n = g.name.lowercase()
            val id = when {
                "eye" in n -> PartId.EYES
                "ear" in n -> PartId.EARS
                "nose" in n -> PartId.NOSE
                "mouth" in n || "lip" in n -> PartId.MOUTH
                else -> PartId.SKIN
            }
            Part3D(id, g.mesh, g.color, body, emptySet(), null, "skin" in n, 0f, 0.1f)
        }
    }
}
