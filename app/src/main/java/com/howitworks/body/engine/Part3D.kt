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
)
