package com.howitworks.body.content

import androidx.annotation.StringRes
import androidx.compose.ui.graphics.Color
import com.howitworks.body.R
import com.howitworks.body.engine.Layer
import com.howitworks.body.engine.PartId
import com.howitworks.body.scenes.SceneSpec
import com.howitworks.body.scenes.Scenes
import com.howitworks.body.speech.VoiceProfile
import com.howitworks.body.speech.voiceFor

/** Everything the explanation screen needs to know about one body part. */
class PartInfo(
    val id: PartId,
    @StringRes val name: Int,
    @StringRes val steps: List<Int>,
    @StringRes val fact: Int,
    val accent: Color,
    val tint: Color,
    val scene: SceneSpec,
) {
    val voice: VoiceProfile get() = voiceFor(id)
}

object PartCatalog {
    private fun info(
        id: PartId,
        @StringRes name: Int,
        steps: List<Int>,
        @StringRes fact: Int,
        accent: Long,
        tint: Long,
        scene: SceneSpec,
    ) = PartInfo(id, name, steps, fact, Color(accent), Color(tint), scene)

    val all: Map<PartId, PartInfo> = listOf(
        info(PartId.SKIN, R.string.part_skin, listOf(R.string.skin_1, R.string.skin_2, R.string.skin_3), R.string.skin_fact, 0xFFFF9A5C, 0xFFFFE9D6, Scenes.skin),
        info(PartId.EYES, R.string.part_eyes, listOf(R.string.eyes_1, R.string.eyes_2, R.string.eyes_3), R.string.eyes_fact, 0xFF2FA4D9, 0xFFDDF3FF, Scenes.eyes),
        info(PartId.EARS, R.string.part_ears, listOf(R.string.ears_1, R.string.ears_2, R.string.ears_3), R.string.ears_fact, 0xFF8E6BFF, 0xFFEAE3FF, Scenes.ears),
        info(PartId.NOSE, R.string.part_nose, listOf(R.string.nose_1, R.string.nose_2, R.string.nose_3), R.string.nose_fact, 0xFFFF6F91, 0xFFFFE3EA, Scenes.nose),
        info(PartId.MOUTH, R.string.part_mouth, listOf(R.string.mouth_1, R.string.mouth_2, R.string.mouth_3), R.string.mouth_fact, 0xFFE5484D, 0xFFFFE1E0, Scenes.mouth),
        info(PartId.BRAIN, R.string.part_brain, listOf(R.string.brain_1, R.string.brain_2, R.string.brain_3), R.string.brain_fact, 0xFFD94F9A, 0xFFFFE4F3, Scenes.brain),
        info(PartId.HEART, R.string.part_heart, listOf(R.string.heart_1, R.string.heart_2, R.string.heart_3), R.string.heart_fact, 0xFFEF3E55, 0xFFFFE1E5, Scenes.heart),
        info(PartId.LUNGS, R.string.part_lungs, listOf(R.string.lungs_1, R.string.lungs_2, R.string.lungs_3), R.string.lungs_fact, 0xFF2AA8B8, 0xFFDDF7FA, Scenes.lungs),
        info(PartId.STOMACH, R.string.part_stomach, listOf(R.string.stomach_1, R.string.stomach_2, R.string.stomach_3), R.string.stomach_fact, 0xFFFF8A3D, 0xFFFFEBD6, Scenes.stomach),
        info(PartId.INTESTINES, R.string.part_intestines, listOf(R.string.intestines_1, R.string.intestines_2, R.string.intestines_3), R.string.intestines_fact, 0xFFE0705A, 0xFFFFE6DF, Scenes.intestines),
        info(PartId.SKULL, R.string.part_skull, listOf(R.string.skull_1, R.string.skull_2, R.string.skull_3), R.string.skull_fact, 0xFF8D7B5A, 0xFFF8F0DC, Scenes.skull),
        info(PartId.RIBS, R.string.part_ribs, listOf(R.string.ribs_1, R.string.ribs_2, R.string.ribs_3), R.string.ribs_fact, 0xFF8D7B5A, 0xFFF8F0DC, Scenes.ribs),
        info(PartId.SPINE, R.string.part_spine, listOf(R.string.spine_1, R.string.spine_2, R.string.spine_3), R.string.spine_fact, 0xFF8D7B5A, 0xFFF8F0DC, Scenes.spine),
        info(PartId.ARM_BONES, R.string.part_arm_bones, listOf(R.string.arm_bones_1, R.string.arm_bones_2, R.string.arm_bones_3), R.string.arm_bones_fact, 0xFF8D7B5A, 0xFFF8F0DC, Scenes.armBones),
        info(PartId.LEG_BONES, R.string.part_leg_bones, listOf(R.string.leg_bones_1, R.string.leg_bones_2, R.string.leg_bones_3), R.string.leg_bones_fact, 0xFF8D7B5A, 0xFFF8F0DC, Scenes.legBones),
        info(PartId.ARM_MUSCLES, R.string.part_arm_muscles, listOf(R.string.arm_muscles_1, R.string.arm_muscles_2, R.string.arm_muscles_3), R.string.arm_muscles_fact, 0xFFE8505B, 0xFFFFE3E5, Scenes.armMuscles),
        info(PartId.LEG_MUSCLES, R.string.part_leg_muscles, listOf(R.string.leg_muscles_1, R.string.leg_muscles_2, R.string.leg_muscles_3), R.string.leg_muscles_fact, 0xFFE8505B, 0xFFFFE3E5, Scenes.legMuscles),
        info(PartId.CORE_MUSCLES, R.string.part_core_muscles, listOf(R.string.core_muscles_1, R.string.core_muscles_2, R.string.core_muscles_3), R.string.core_muscles_fact, 0xFFE8505B, 0xFFFFE3E5, Scenes.coreMuscles),
    ).associateBy { it.id }

    operator fun get(id: PartId): PartInfo = all.getValue(id)

    /** The parts that can be explained in each view, in the order they appear in the picture strip. */
    fun partsIn(layer: Layer): List<PartId> = when (layer) {
        Layer.BODY -> listOf(PartId.SKIN, PartId.EYES, PartId.EARS, PartId.NOSE, PartId.MOUTH)
        Layer.INSIDE -> listOf(PartId.BRAIN, PartId.HEART, PartId.LUNGS, PartId.STOMACH, PartId.INTESTINES)
        Layer.BONES -> listOf(PartId.SKULL, PartId.RIBS, PartId.SPINE, PartId.ARM_BONES, PartId.LEG_BONES)
        Layer.MUSCLES -> listOf(PartId.ARM_MUSCLES, PartId.LEG_MUSCLES, PartId.CORE_MUSCLES)
    }

    val layerLabels = mapOf(
        Layer.BODY to R.string.layer_body,
        Layer.INSIDE to R.string.layer_inside,
        Layer.BONES to R.string.layer_bones,
        Layer.MUSCLES to R.string.layer_muscles,
    )
}
