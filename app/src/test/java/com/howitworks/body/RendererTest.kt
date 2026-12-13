package com.howitworks.body

import com.howitworks.body.engine.BodyModel
import com.howitworks.body.engine.Layer
import com.howitworks.body.engine.LayerScene
import com.howitworks.body.engine.PartId
import com.howitworks.body.engine.SceneRenderer
import com.howitworks.body.engine.SdfBody
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertTrue
import org.junit.Test
import kotlin.math.sqrt

class RendererTest {
    private val parts by lazy { BodyModel.build() }

    @Test
    fun skinSurfaceIsSmoothAndClosed() {
        val raw = SdfBody.surface(SdfBody.grid(0.06f), 0f)
        assertTrue("skin should have thousands of triangles", raw.idx.size / 3 > 5000)
        for (i in 0 until raw.nrm.size / 3) {
            val l = sqrt(raw.nrm[i * 3] * raw.nrm[i * 3] + raw.nrm[i * 3 + 1] * raw.nrm[i * 3 + 1] + raw.nrm[i * 3 + 2] * raw.nrm[i * 3 + 2])
            assertEquals(1f, l, 0.01f)
        }
        for (a in raw.ao) assertTrue(a in 0f..1f)
    }

    @Test
    fun everyLayerDrawsAFigureOnTheScreen() {
        for (layer in Layer.entries) {
            val r = SceneRenderer(LayerScene(layer, parts))
            r.update(0.4f, 0f, 1f, 0f, 0f, 540f, 960f, 0xFFFFCBA4.toInt(), null)
            assertTrue("$layer should expose tappable parts", r.anchors().any { it.visible })
        }
    }

    @Test
    fun fineFrameIsPublishedOnlyForTheCurrentCamera() {
        val r = SceneRenderer(LayerScene(Layer.BODY, parts))
        r.update(0f, 0f, 1f, 0f, 0f, 540f, 960f, 0xFFFFCBA4.toInt(), null)
        assertTrue(r.needsFull())
        val job = r.fullJob()
        assertNotNull(job)
        r.update(0.5f, 0f, 1f, 0f, 0f, 540f, 960f, 0xFFFFCBA4.toInt(), null)
        val (key, pic) = job!!.invoke()
        assertFalse("a stale fine frame must be dropped", r.publishFull(key, pic))
        r.renderFullNow()
        assertFalse(r.needsFull())
    }

    @Test
    fun tappingTheMiddleOfTheFaceFindsFacePartsNotTheShirt() {
        val r = SceneRenderer(LayerScene(Layer.BODY, parts))
        r.update(0f, 0f, 1f, 0f, 0f, 540f, 960f, 0xFFFFCBA4.toInt(), null)
        val eyes = r.anchors().first { it.id == PartId.EYES }
        assertEquals(PartId.EYES, r.hitTest(eyes.x, eyes.y, 0f))
    }
}
