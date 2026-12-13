package com.howitworks.body.scenes

/** Registry of every animated explanation. Each loops forever on a 100 x 100 virtual canvas. */
object Scenes {
    val heart = SceneSpec(6000) { heartScene(it) }
    val lungs = SceneSpec(9000) { lungsScene(it) }
    val stomach = SceneSpec(9000) { stomachScene(it) }
    val intestines = SceneSpec(9000) { intestinesScene(it) }
    val brain = SceneSpec(7500) { fitted(0.94f, 4f, 0f) { brainScene(it) } }

    val skin = SceneSpec(9000) { skinScene(it) }
    val eyes = SceneSpec(9000) { eyesScene(it) }
    val ears = SceneSpec(8000) { earsScene(it) }
    val nose = SceneSpec(7500) { noseScene(it) }
    val mouth = SceneSpec(9000) { mouthScene(it) }

    val skull = SceneSpec(7000) { fitted(0.88f, -2f, 2f) { skullScene(it) } }
    val ribs = SceneSpec(9000) { fitted(0.88f, -3f, 0f) { ribsScene(it) } }
    val spine = SceneSpec(8000) { spineScene(it) }
    val armBones = SceneSpec(9000) { armBonesScene(it) }
    val legBones = SceneSpec(9000) { legBonesScene(it) }

    val armMuscles = SceneSpec(8000) { armMusclesScene(it) }
    val legMuscles = SceneSpec(9000) { legMusclesScene(it) }
    val coreMuscles = SceneSpec(8000) { coreMusclesScene(it) }
}
