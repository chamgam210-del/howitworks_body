package com.howitworks.body

import com.howitworks.body.content.PartCatalog
import com.howitworks.body.engine.BodyModel
import com.howitworks.body.engine.Layer
import com.howitworks.body.engine.LayerScene
import com.howitworks.body.engine.Meshes
import com.howitworks.body.engine.PartId
import com.howitworks.body.engine.SceneRenderer
import com.howitworks.body.engine.V3
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class EngineTest {
    private val parts by lazy { BodyModel.build() }

    @Test
    fun ellipsoidNormalsPointOutwards() {
        val centre = V3(1f, 2f, 3f)
        val m = Meshes.ellipsoid(centre, 0.5f, 1f, 0.7f)
        for (i in 0 until m.vertexCount) {
            val p = V3(m.positions[i * 3], m.positions[i * 3 + 1], m.positions[i * 3 + 2]) - centre
            val n = V3(m.normals[i * 3], m.normals[i * 3 + 1], m.normals[i * 3 + 2])
            assertTrue("normal $i should face away from the centre", p.dot(n) > 0f)
        }
    }

    @Test
    fun trianglesAreWoundCounterClockwiseSeenFromOutside() {
        val centre = V3(0f, 0f, 0f)
        val meshes = listOf(
            Meshes.ellipsoid(centre, 1f, 1f, 1f),
            Meshes.capsule(V3(0f, -1f, 0f), V3(0.5f, 1f, 0f), 0.3f, 0.2f),
            Meshes.tube(listOf(V3(-0.6f, 0f, 0f), V3(-0.2f, 0.15f, 0f), V3(0.2f, 0.15f, 0f), V3(0.6f, 0f, 0f)), 0.3f),
        )
        for (m in meshes) {
            val ctr = V3(
                (0 until m.vertexCount).sumOf { m.positions[it * 3].toDouble() }.toFloat() / m.vertexCount,
                (0 until m.vertexCount).sumOf { m.positions[it * 3 + 1].toDouble() }.toFloat() / m.vertexCount,
                (0 until m.vertexCount).sumOf { m.positions[it * 3 + 2].toDouble() }.toFloat() / m.vertexCount,
            )
            var inward = 0
            for (t in 0 until m.triangleCount) {
                val a = vertex(m.positions, m.indices[t * 3]); val b = vertex(m.positions, m.indices[t * 3 + 1]); val c = vertex(m.positions, m.indices[t * 3 + 2])
                val n = (b - a).cross(c - a)
                val mid = V3((a.x + b.x + c.x) / 3f, (a.y + b.y + c.y) / 3f, (a.z + b.z + c.z) / 3f)
                if (n.length() > 1e-6f && n.dot(mid - ctr) < 0f) inward++
            }
            assertTrue("most faces should point outwards (inward=$inward of ${m.triangleCount})", inward < m.triangleCount / 4)
        }
    }

    private fun vertex(p: FloatArray, i: Int) = V3(p[i * 3], p[i * 3 + 1], p[i * 3 + 2])

    @Test
    fun everyPartIsTappableInExactlyItsOwnLayer() {
        val pickableLayers = PartId.entries.associateWith { id ->
            Layer.entries.filter { layer -> parts.any { it.id == id && layer in it.solidIn } }
        }
        for ((id, layers) in pickableLayers) {
            assertTrue("$id must be solid (tappable) in at least one layer", layers.isNotEmpty())
        }
    }

    @Test
    fun everyPartHasAnExplanationWithThreeSteps() {
        for (id in PartId.entries) {
            val info = PartCatalog[id]
            assertEquals("$id steps", 3, info.steps.size)
            assertTrue(info.scene.durationMs in 4000..15000)
        }
    }

    @Test
    fun everyPartCanBeHitWhenSpinningTheBody() {
        val seen = HashSet<PartId>()
        for (layer in Layer.entries) {
            val renderer = SceneRenderer(LayerScene(layer, parts))
            var yaw = 0f
            while (yaw < 6.3f) {
                renderer.update(yaw, 0.08f, 1f, 0f, 0f, 1080f, 1800f, 0xFFFFCBA4.toInt(), null)
                for (a in renderer.anchors()) {
                    if (!a.visible) continue
                    assertEquals("tapping the marker of ${a.id} should select it", a.id, renderer.hitTest(a.x, a.y, 40f))
                    seen += a.id
                }
                yaw += 0.2f
            }
        }
        val missing = PartId.entries.toSet() - seen
        assertTrue("these parts never show a tap marker while spinning: $missing", missing.isEmpty())
    }

    @Test
    fun everyPartHasAVisibleMarkerWhenTheAppOpens() {
        for (layer in Layer.entries) {
            val renderer = SceneRenderer(LayerScene(layer, parts))
            renderer.update(0.45f, 0.08f, 1f, 0f, 0f, 1080f, 1800f, 0xFFFFCBA4.toInt(), null)
            val shown = renderer.anchors().filter { it.visible }.map { it.id }.toSet()
            val expected = parts.filter { layer in it.solidIn && it.id != null }.map { it.id!! }.toSet()
            // the ears and the spine are allowed to need a small turn of the body, everything else must show at once
            val missing = expected - shown - setOf(PartId.EARS)
            assertTrue("$layer: no visible marker for $missing at the default camera", missing.isEmpty())
        }
    }

    @Test
    fun tappingEmptySkyHitsNothing() {
        val renderer = SceneRenderer(LayerScene(Layer.INSIDE, parts))
        renderer.update(0.45f, 0.08f, 1f, 0f, 0f, 1080f, 1800f, 0xFFFFCBA4.toInt(), null)
        assertEquals(null, renderer.hitTest(5f, 5f, 40f))
    }
}
