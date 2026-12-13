package com.howitworks.body.engine

/**
 * One coloured piece of the 3D body.
 *
 * It is drawn solid in [solidIn] layers (and is tappable there if [id] is set) and as a see-through
 * "ghost" in [ghostIn] layers.
 */
class Part3D(
    val id: PartId?,
    val mesh: Mesh,
    val color: Int,
    val solidIn: Set<Layer>,
    val ghostIn: Set<Layer> = emptySet(),
    val anchor: V3? = null,
    val isSkin: Boolean = false,
    val zBias: Float = 0f,
    val gloss: Float = 0.25f,
    /** A free number the owner of the scene can read back from a tap (the inside screens use it for the system). */
    val tag: Int = -1,
    /** Squashes and stretches about [pivot] with the scene's pulse number [pulseChannel] (0 heartbeat, 1 breathing). */
    val pulseChannel: Int = -1,
    val pulseAmp: Float = 0f,
    val pivot: V3? = null,
)
