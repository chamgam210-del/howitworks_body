package com.howitworks.body

import com.howitworks.body.content.SystemId
import com.howitworks.body.engine.Glb
import com.howitworks.body.engine.ModelAssets
import com.howitworks.body.engine.PartId
import com.howitworks.body.scenes.InsideModels
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import java.nio.ByteBuffer
import java.nio.ByteOrder

/** The GLB hook: a downloaded or generated model replaces the code-built art by name, so it must load and be mapped right. */
@RunWith(RobolectricTestRunner::class)
class ModelAssetsTest {
    /** A GLB with one node per name, each a small coloured triangle moved sideways by its index. */
    private fun glb(vararg names: String): ByteArray {
        val bin = ByteBuffer.allocate(names.size * 0 + 36 + 8).order(ByteOrder.LITTLE_ENDIAN)
        floatArrayOf(0f, 0f, 0f, 1f, 0f, 0f, 0f, 1f, 0f).forEach { bin.putFloat(it) }
        bin.putShort(0).putShort(1).putShort(2).putShort(0)
        val nodes = names.indices.joinToString(",") { """{"name":"${names[it]}","mesh":0,"translation":[${it * 2},0,0]}""" }
        val json = """{"asset":{"version":"2.0"},"scene":0,"scenes":[{"nodes":[${names.indices.joinToString(",")}]}],
            "nodes":[$nodes],"meshes":[{"primitives":[{"attributes":{"POSITION":0},"indices":1,"material":0}]}],
            "materials":[{"pbrMetallicRoughness":{"baseColorFactor":[1.0,0.0,0.0,1.0]}}],
            "buffers":[{"byteLength":44}],
            "bufferViews":[{"buffer":0,"byteOffset":0,"byteLength":36},{"buffer":0,"byteOffset":36,"byteLength":6}],
            "accessors":[{"bufferView":0,"componentType":5126,"count":3,"type":"VEC3"},{"bufferView":1,"componentType":5123,"count":3,"type":"SCALAR"}]}"""
        var j = json.toByteArray(Charsets.UTF_8)
        j += ByteArray((4 - j.size % 4) % 4) { ' '.code.toByte() }
        val total = 12 + 8 + j.size + 8 + 44
        val out = ByteBuffer.allocate(total).order(ByteOrder.LITTLE_ENDIAN)
        out.putInt(0x46546C67).putInt(2).putInt(total)
        out.putInt(j.size).putInt(0x4E4F534A).put(j)
        out.putInt(44).putInt(0x004E4942).put(bin.array())
        return out.array()
    }

    @Test
    fun aGlbIsReadWithNamesPositionsAndColours() {
        val meshes = Glb.parse(glb("muscle_biceps", "lung_left"))
        assertEquals(2, meshes.size)
        assertEquals("muscle_biceps", meshes[0].name)
        assertEquals(0xFFFF0000.toInt(), meshes[0].color)
        assertEquals(1, meshes[0].mesh.triangleCount)
        assertEquals(2f, meshes[1].mesh.positions[0], 1e-4f)
    }

    @Test
    fun insideMeshNamesPickTheClickableSystem() {
        assertEquals(SystemId.MUSCLES, InsideModels.systemFor("Muscle_Biceps.001"))
        assertEquals(SystemId.BONES, InsideModels.systemFor("humerus_bone"))
        assertEquals(SystemId.BLOOD, InsideModels.systemFor("artery"))
        assertEquals(SystemId.NERVES, InsideModels.systemFor("optic_nerve"))
        assertEquals(SystemId.LUNGS, InsideModels.systemFor("lung_R"))
        assertEquals(SystemId.PUMP, InsideModels.systemFor("heart"))
        assertEquals(null, InsideModels.systemFor("skin_shell"))
        val parts = InsideModels.fromGlb(Glb.parse(glb("muscle_a", "bone_b", "decoration")))
        assertNotNull(parts)
        assertEquals(listOf(SystemId.MUSCLES.ordinal, SystemId.BONES.ordinal, -1), parts!!.map { it.tag })
    }

    @Test
    fun anOutsideBodyFileKeepsTheTappableFaceParts() {
        val parts = ModelAssets.bodyParts(Glb.parse(glb("child_skin", "eyes", "nose", "mouth", "shirt")))
        assertNotNull(parts)
        assertEquals(listOf(PartId.SKIN, PartId.EYES, PartId.NOSE, PartId.MOUTH, PartId.SKIN), parts!!.map { it.id })
        assertTrue(parts[0].isSkin)
        val ys = parts.flatMap { p -> (0 until p.mesh.vertexCount).map { p.mesh.positions[it * 3 + 1] } }
        assertEquals(-2.0f, ys.min(), 1e-3f)
        assertEquals(2.15f, ys.max(), 1e-3f)
    }
}
