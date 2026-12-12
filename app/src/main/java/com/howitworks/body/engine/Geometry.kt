package com.howitworks.body.engine

import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.sin
import kotlin.math.sqrt

/** Tiny immutable 3-vector used only while building meshes (never per frame). */
data class V3(val x: Float, val y: Float, val z: Float) {
    operator fun plus(o: V3) = V3(x + o.x, y + o.y, z + o.z)
    operator fun minus(o: V3) = V3(x - o.x, y - o.y, z - o.z)
    operator fun times(s: Float) = V3(x * s, y * s, z * s)
    fun dot(o: V3) = x * o.x + y * o.y + z * o.z
    fun cross(o: V3) = V3(y * o.z - z * o.y, z * o.x - x * o.z, x * o.y - y * o.x)
    fun length() = sqrt(dot(this))
    fun normalized(): V3 {
        val l = length()
        return if (l < 1e-6f) V3(0f, 1f, 0f) else V3(x / l, y / l, z / l)
    }

    fun lerp(o: V3, t: Float) = V3(x + (o.x - x) * t, y + (o.y - y) * t, z + (o.z - z) * t)

    companion object {
        val ZERO = V3(0f, 0f, 0f)
        val X = V3(1f, 0f, 0f)
        val Y = V3(0f, 1f, 0f)
        val Z = V3(0f, 0f, 1f)
    }
}

/** A right-handed local coordinate frame: local +Y is the "axis" of the shape being built. */
class Frame(val origin: V3, val x: V3, val y: V3, val z: V3) {
    fun toWorld(lx: Float, ly: Float, lz: Float) =
        V3(
            origin.x + x.x * lx + y.x * ly + z.x * lz,
            origin.y + x.y * lx + y.y * ly + z.y * lz,
            origin.z + x.z * lx + y.z * ly + z.z * lz,
        )

    companion object {
        /** Frame whose Y axis points along [axis]; X is as close to [xHint] as possible. */
        fun of(origin: V3, axis: V3 = V3.Y, xHint: V3 = V3.X): Frame {
            val y = axis.normalized()
            var hint = xHint
            if (abs(hint.normalized().dot(y)) > 0.98f) hint = V3.Z
            val x = (hint - y * hint.dot(y)).normalized()
            val z = x.cross(y)
            return Frame(origin, x, y, z)
        }

        /** Rotation about the Z axis (tilts a vertical shape sideways). */
        fun tiltedZ(origin: V3, radians: Float): Frame =
            of(origin, V3(-sin(radians), cos(radians), 0f), V3(cos(radians), sin(radians), 0f))
    }
}
