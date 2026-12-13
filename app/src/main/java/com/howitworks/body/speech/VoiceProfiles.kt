package com.howitworks.body.speech

import com.howitworks.body.engine.PartId

/**
 * Every body part talks in its own cartoon voice, made only from pitch and speed changes of the phone's own
 * voice (so it works offline in every language): squeaky eyes, a deep grumbly tummy, a strong slow muscle.
 */
fun voiceFor(id: PartId): VoiceProfile = when (id) {
    PartId.SKIN -> VoiceProfile(1.15f, 0.95f)
    PartId.EYES -> VoiceProfile(1.55f, 1.0f)
    PartId.EARS -> VoiceProfile(1.4f, 0.95f)
    PartId.NOSE -> VoiceProfile(1.7f, 1.05f)
    PartId.MOUTH -> VoiceProfile(1.25f, 0.9f)
    PartId.BRAIN -> VoiceProfile(1.1f, 1.05f)
    PartId.HEART -> VoiceProfile(1.35f, 0.95f)
    PartId.LUNGS -> VoiceProfile(1.3f, 0.85f)
    PartId.STOMACH -> VoiceProfile(0.65f, 0.82f)
    PartId.INTESTINES -> VoiceProfile(0.75f, 0.85f)
    PartId.SKULL, PartId.RIBS, PartId.SPINE, PartId.ARM_BONES, PartId.LEG_BONES -> VoiceProfile(0.85f, 0.88f)
    PartId.ARM_MUSCLES, PartId.LEG_MUSCLES, PartId.CORE_MUSCLES -> VoiceProfile(0.72f, 0.9f)
}
