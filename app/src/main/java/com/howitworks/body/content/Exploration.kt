package com.howitworks.body.content

import androidx.annotation.StringRes
import androidx.compose.ui.graphics.Color
import com.howitworks.body.R
import com.howitworks.body.engine.PartId
import com.howitworks.body.engine.V3

/**
 * The exploration flow: Body -> Part -> System -> How it works.
 *
 *  - **Body**: the one rotatable body on the home screen.
 *  - **Part** ([BodyRegion]): a tappable region of the body. Tapping it flies the camera in and opens its inside view.
 *  - **System** ([SystemInfo]): a clickable group inside a part (muscles, blood, nerves...).
 *  - **How it works**: the looping cutaway animation ([PartId] in [PartCatalog]) that explains the system.
 */
enum class BodyRegion { ARM, EYE, HEART }

enum class SystemId { MUSCLES, BONES, BLOOD, NERVES, SEEING, PUMP, LUNGS }

class SystemInfo(
    val id: SystemId,
    @StringRes val name: Int,
    /** The existing cutaway animation that explains this system. */
    val animation: PartId,
    val accent: Color,
)

/** Where the camera ends up when the child opens a part. */
class CameraFocus(val yaw: Float, val pitch: Float, val zoom: Float, val target: V3)

class RegionInfo(
    val region: BodyRegion,
    @StringRes val name: Int,
    val icon: PartId,
    val accent: Color,
    val tint: Color,
    val systems: List<SystemInfo>,
    /** Where the glowing badge sits on the 3D body (world units). Arms have one per side. */
    val badges: List<V3>,
    /** The shape a tap is matched against: a polyline per side, in world units. */
    val pickLines: List<List<V3>>,
    /** How far from [pickLines] a finger may land, in world units. */
    val pickRadius: Float,
    val focusFor: (side: Int) -> CameraFocus,
)

object Exploration {
    private val Muscles = SystemInfo(SystemId.MUSCLES, R.string.layer_muscles, PartId.ARM_MUSCLES, Color(0xFFE8505B))
    private val Bones = SystemInfo(SystemId.BONES, R.string.layer_bones, PartId.ARM_BONES, Color(0xFF9A7B4F))
    private val Blood = SystemInfo(SystemId.BLOOD, R.string.sys_blood, PartId.HEART, Color(0xFFEF3E55))
    private val Nerves = SystemInfo(SystemId.NERVES, R.string.sys_nerves, PartId.BRAIN, Color(0xFFF2B600))
    private val Seeing = SystemInfo(SystemId.SEEING, R.string.sys_seeing, PartId.EYES, Color(0xFF2FA4D9))
    private val Pump = SystemInfo(SystemId.PUMP, R.string.sys_pump, PartId.HEART, Color(0xFFEF3E55))
    private val Lungs = SystemInfo(SystemId.LUNGS, R.string.part_lungs, PartId.LUNGS, Color(0xFF2AA8B8))

    val all: Map<BodyRegion, RegionInfo> = listOf(
        RegionInfo(
            region = BodyRegion.ARM,
            name = R.string.part_arm,
            icon = PartId.ARM_MUSCLES,
            accent = Color(0xFFE8505B),
            tint = Color(0xFFFFE3E5),
            systems = listOf(Muscles, Bones, Blood, Nerves),
            badges = listOf(V3(0.76f, 0.16f, 0.18f), V3(-0.76f, 0.16f, 0.18f)),
            pickLines = listOf(
                listOf(V3(0.62f, 0.46f, 0f), V3(0.82f, -0.06f, 0f), V3(0.94f, -0.58f, 0.06f)),
                listOf(V3(-0.62f, 0.46f, 0f), V3(-0.82f, -0.06f, 0f), V3(-0.94f, -0.58f, 0.06f)),
            ),
            pickRadius = 0.30f,
            focusFor = { side -> CameraFocus(yaw = -side * 0.55f, pitch = 0.04f, zoom = 2.5f, target = V3(side * 0.78f, 0.10f, 0.05f)) },
        ),
        RegionInfo(
            region = BodyRegion.EYE,
            name = R.string.part_eyes,
            icon = PartId.EYES,
            accent = Color(0xFF2FA4D9),
            tint = Color(0xFFDDF3FF),
            systems = listOf(Seeing, Nerves),
            badges = listOf(V3(0f, 1.86f, 0.46f)),
            pickLines = listOf(listOf(V3(-0.24f, 1.55f, 0.55f), V3(0.24f, 1.55f, 0.55f))),
            pickRadius = 0.22f,
            focusFor = { CameraFocus(yaw = 0f, pitch = 0.04f, zoom = 3.4f, target = V3(0f, 1.52f, 0.4f)) },
        ),
        RegionInfo(
            region = BodyRegion.HEART,
            name = R.string.part_heart,
            icon = PartId.HEART,
            accent = Color(0xFFEF3E55),
            tint = Color(0xFFFFE1E5),
            systems = listOf(Pump, Lungs),
            badges = listOf(V3(0.14f, 0.30f, 0.46f)),
            pickLines = listOf(listOf(V3(0.14f, 0.30f, 0.40f))),
            pickRadius = 0.30f,
            focusFor = { CameraFocus(yaw = 0f, pitch = 0.04f, zoom = 2.7f, target = V3(0.1f, 0.25f, 0.3f)) },
        ),
    ).associateBy { it.region }

    operator fun get(r: BodyRegion): RegionInfo = all.getValue(r)

    val ordered: List<RegionInfo> get() = listOf(all.getValue(BodyRegion.EYE), all.getValue(BodyRegion.ARM), all.getValue(BodyRegion.HEART))
}
