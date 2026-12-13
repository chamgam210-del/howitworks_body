package com.howitworks.body.ui

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.howitworks.body.engine.PartId
import com.howitworks.body.scenes.Outline
import com.howitworks.body.scenes.Pal
import com.howitworks.body.scenes.bez
import com.howitworks.body.scenes.blob
import com.howitworks.body.scenes.bone
import com.howitworks.body.scenes.brainIcon
import com.howitworks.body.scenes.curve
import com.howitworks.body.scenes.discO
import com.howitworks.body.scenes.heart
import com.howitworks.body.scenes.lungsIcon
import com.howitworks.body.scenes.ovalO
import com.howitworks.body.scenes.polyline
import com.howitworks.body.scenes.roundRectO
import com.howitworks.body.scenes.tube
import com.howitworks.body.scenes.unit

private val stroke = { w: Float -> Stroke(w, cap = StrokeCap.Round, join = StrokeJoin.Round) }

@Composable
fun HomeIcon(color: Color = Brand.Ink, modifier: Modifier = Modifier.size(34.dp)) {
    Canvas(modifier) {
        val w = size.width
        val roof = Path().apply { moveTo(w * 0.1f, w * 0.5f); lineTo(w * 0.5f, w * 0.12f); lineTo(w * 0.9f, w * 0.5f) }
        drawPath(roof, color, style = stroke(w * 0.13f))
        val body = Path().apply {
            moveTo(w * 0.2f, w * 0.46f); lineTo(w * 0.2f, w * 0.86f); lineTo(w * 0.8f, w * 0.86f); lineTo(w * 0.8f, w * 0.46f)
        }
        drawPath(body, color, style = stroke(w * 0.11f))
        drawRoundRect(color, Offset(w * 0.42f, w * 0.58f), Size(w * 0.16f, w * 0.28f), androidx.compose.ui.geometry.CornerRadius(w * 0.04f))
    }
}

@Composable
fun ReplayIcon(color: Color = Brand.Ink, modifier: Modifier = Modifier.size(32.dp)) {
    Canvas(modifier) {
        val w = size.width
        drawArc(color, 40f, 290f, false, Offset(w * 0.16f, w * 0.16f), Size(w * 0.68f, w * 0.68f), style = stroke(w * 0.13f))
        val head = Path().apply { moveTo(w * 0.68f, w * 0.06f); lineTo(w * 0.86f, w * 0.3f); lineTo(w * 0.56f, w * 0.34f); close() }
        drawPath(head, color)
    }
}

/** A chunky triangle with a bar: "next step". Flip with [back] for "previous step". */
@Composable
fun StepIcon(back: Boolean, color: Color = Brand.Ink, modifier: Modifier = Modifier.size(32.dp)) {
    val rtl = androidx.compose.ui.platform.LocalLayoutDirection.current == androidx.compose.ui.unit.LayoutDirection.Rtl
    Canvas(modifier) {
        val w = size.width
        val flip = back != rtl
        if (flip) scale(-1f, 1f) { drawStep(w, color) } else drawStep(w, color)
    }
}

private fun DrawScope.drawStep(w: Float, color: Color) {
    val p = Path().apply { moveTo(w * 0.2f, w * 0.14f); lineTo(w * 0.7f, w * 0.5f); lineTo(w * 0.2f, w * 0.86f); close() }
    drawPath(p, color, style = androidx.compose.ui.graphics.drawscope.Fill)
    drawRoundRect(color, Offset(w * 0.76f, w * 0.14f), Size(w * 0.12f, w * 0.72f), androidx.compose.ui.geometry.CornerRadius(w * 0.05f))
}

@Composable
fun GearIcon(color: Color = Brand.Ink, modifier: Modifier = Modifier.size(32.dp)) {
    Canvas(modifier) {
        val c = Offset(size.width / 2f, size.height / 2f)
        val r = size.width * 0.3f
        for (i in 0 until 8) {
            val a = i * kotlin.math.PI.toFloat() / 4f
            drawLine(color, Offset(c.x + kotlin.math.cos(a) * r, c.y + kotlin.math.sin(a) * r), Offset(c.x + kotlin.math.cos(a) * r * 1.5f, c.y + kotlin.math.sin(a) * r * 1.5f), size.width * 0.16f, StrokeCap.Round)
        }
        drawCircle(color, r * 1.25f, c)
        drawCircle(Color.White, r * 0.5f, c)
    }
}

@Composable
fun LockIcon(color: Color = Brand.Ink, modifier: Modifier = Modifier.size(32.dp)) {
    Canvas(modifier) {
        val w = size.width
        drawArc(color, 180f, 180f, false, Offset(w * 0.28f, w * 0.1f), Size(w * 0.44f, w * 0.5f), style = stroke(w * 0.11f))
        drawRoundRect(color, Offset(w * 0.18f, w * 0.44f), Size(w * 0.64f, w * 0.44f), androidx.compose.ui.geometry.CornerRadius(w * 0.1f))
        drawCircle(Color.White, w * 0.06f, Offset(w * 0.5f, w * 0.62f))
    }
}

/** A loudspeaker; with [on] it shows sound waves, otherwise a cross. */
@Composable
fun SpeakerIcon(on: Boolean, color: Color = Brand.Ink, modifier: Modifier = Modifier.size(32.dp)) {
    Canvas(modifier) {
        val w = size.width
        val body = Path().apply {
            moveTo(w * 0.1f, w * 0.38f); lineTo(w * 0.3f, w * 0.38f); lineTo(w * 0.52f, w * 0.16f)
            lineTo(w * 0.52f, w * 0.84f); lineTo(w * 0.3f, w * 0.62f); lineTo(w * 0.1f, w * 0.62f); close()
        }
        drawPath(body, color)
        if (on) {
            drawArc(color, -45f, 90f, false, Offset(w * 0.4f, w * 0.3f), Size(w * 0.4f, w * 0.4f), style = stroke(w * 0.09f))
            drawArc(color, -50f, 100f, false, Offset(w * 0.3f, w * 0.14f), Size(w * 0.62f, w * 0.72f), style = stroke(w * 0.09f))
        } else {
            drawLine(color, Offset(w * 0.64f, w * 0.38f), Offset(w * 0.9f, w * 0.62f), w * 0.1f, StrokeCap.Round)
            drawLine(color, Offset(w * 0.9f, w * 0.38f), Offset(w * 0.64f, w * 0.62f), w * 0.1f, StrokeCap.Round)
        }
    }
}

/** A musical note, for the fun-sounds switch. */
@Composable
fun NoteIcon(on: Boolean, color: Color = Brand.Ink, modifier: Modifier = Modifier.size(32.dp)) {
    Canvas(modifier) {
        val w = size.width
        drawOval(color, Offset(w * 0.14f, w * 0.64f), Size(w * 0.34f, w * 0.26f))
        drawLine(color, Offset(w * 0.45f, w * 0.78f), Offset(w * 0.45f, w * 0.14f), w * 0.09f, StrokeCap.Round)
        drawLine(color, Offset(w * 0.45f, w * 0.14f), Offset(w * 0.8f, w * 0.28f), w * 0.11f, StrokeCap.Round)
        if (!on) drawLine(Brand.Pink, Offset(w * 0.1f, w * 0.9f), Offset(w * 0.9f, w * 0.1f), w * 0.1f, StrokeCap.Round)
    }
}

/** A curved arrow that says "spin this way". */
@Composable
fun SpinIcon(toRight: Boolean, color: Color = Brand.Ink, modifier: Modifier = Modifier.size(34.dp)) {
    Canvas(modifier) {
        val w = size.width
        val draw: DrawScope.() -> Unit = {
            drawArc(color, 200f, 220f, false, Offset(w * 0.14f, w * 0.14f), Size(w * 0.72f, w * 0.72f), style = stroke(w * 0.13f))
            val head = Path().apply { moveTo(w * 0.12f, w * 0.52f); lineTo(w * 0.34f, w * 0.42f); lineTo(w * 0.3f, w * 0.7f); close() }
            drawPath(head, color)
        }
        if (toRight) scale(-1f, 1f) { draw() } else draw()
    }
}

@Composable
fun PartIcon(id: PartId, size: Dp = 56.dp, modifier: Modifier = Modifier) {
    Canvas(modifier.size(size)) { unit { drawPartIcon(id) } }
}

private val BoneFill = Color(0xFFFFF4D6)
private val RedMuscle = Color(0xFFE8505B)

internal fun DrawScope.drawPartIcon(id: PartId) {
    when (id) {
        PartId.SKIN -> {
            ovalO(Offset(48f, 62f), 22f, 24f, Pal.Skin, 0f, 2.4f)
            for (i in 0 until 4) ovalO(Offset(30f + i * 12f, 32f - (if (i == 1 || i == 2) 4f else 0f)), 6f, 15f, Pal.Skin, (i - 1.5f) * 6f, 2.2f)
            ovalO(Offset(76f, 58f), 6f, 14f, Pal.Skin, -40f, 2.2f)
            ovalO(Offset(48f, 66f), 18f, 18f, Pal.Skin, 0f, 0.1f, Pal.Skin)
        }
        PartId.EYES -> {
            ovalO(Offset(50f, 50f), 40f, 26f, Color.White, 0f, 3f)
            discO(Offset(50f, 50f), 17f, Color(0xFF2FB5A0), 2.4f)
            discO(Offset(50f, 50f), 8f, Color(0xFF1B1B2F), 1f)
            drawCircle(Color.White, 4f, Offset(44f, 44f))
        }
        PartId.EARS -> {
            ovalO(Offset(50f, 50f), 24f, 38f, Pal.Skin, -8f, 3f)
            ovalO(Offset(52f, 54f), 11f, 24f, Pal.SkinDark, -8f, 2f)
        }
        PartId.NOSE -> {
            ovalO(Offset(50f, 54f), 24f, 32f, Pal.Skin, 0f, 3f)
            ovalO(Offset(40f, 70f), 5f, 3.4f, Color(0xFFB4172E), 0f, 1.4f)
            ovalO(Offset(60f, 70f), 5f, 3.4f, Color(0xFFB4172E), 0f, 1.4f)
            drawCircle(Color.White.copy(alpha = 0.6f), 4f, Offset(42f, 42f))
        }
        PartId.MOUTH -> {
            ovalO(Offset(50f, 54f), 40f, 26f, Color(0xFFE5484D), 0f, 3f)
            roundRectO(Offset(50f, 40f), 44f, 11f, 4f, Color.White, 0f, 2f)
            ovalO(Offset(50f, 68f), 16f, 9f, Color(0xFFFF8FA3), 0f, 2f)
        }
        PartId.BRAIN -> brainIcon(Offset(50f, 50f), 36f, 0f, 0f, mood = -1f)
        PartId.HEART -> {
            heart(Offset(50f, 48f), 32f, Outline)
            heart(Offset(50f, 48f), 28f, Pal.Red)
            drawOval(Color.White.copy(alpha = 0.5f), Offset(24f, 24f), Size(10f, 16f))
        }
        PartId.LUNGS -> lungsIcon(Offset(50f, 56f), 32f, 0f, Pal.Pink)
        PartId.STOMACH -> {
            val pts = listOf(Offset(26f, 30f), Offset(52f, 24f), Offset(78f, 44f), Offset(76f, 74f), Offset(46f, 84f), Offset(24f, 66f), Offset(20f, 46f))
            blob(pts, Color(0xFFFF9A9A), Outline, 3f)
            drawCircle(Color.White.copy(alpha = 0.5f), 6f, Offset(40f, 40f))
        }
        PartId.INTESTINES -> {
            val z = curve(listOf(Offset(20f, 22f), Offset(80f, 22f), Offset(80f, 40f), Offset(20f, 40f), Offset(20f, 58f), Offset(80f, 58f), Offset(80f, 76f), Offset(30f, 76f)), 8)
            tube(z, 12f, Color(0xFFFFB0A0), Outline, 2.4f)
        }
        PartId.SKULL -> {
            discO(Offset(50f, 42f), 30f, BoneFill, 3f)
            roundRectO(Offset(50f, 74f), 32f, 22f, 8f, BoneFill, 0f, 3f)
            ovalO(Offset(40f, 46f), 8f, 9f, Color(0xFF4B3A66), 0f, 1.2f)
            ovalO(Offset(60f, 46f), 8f, 9f, Color(0xFF4B3A66), 0f, 1.2f)
            for (i in 0 until 4) roundRectO(Offset(39f + i * 7.4f, 77f), 5.6f, 9f, 2f, Color.White, 0f, 1.4f)
        }
        PartId.RIBS -> {
            for (side in listOf(-1f, 1f)) for (i in 0 until 4) {
                val y = 22f + i * 17f
                polyline(bez(Offset(50f + side * 4f, y), Offset(50f + side * 40f, y - 6f), Offset(50f + side * 44f, y + 22f), Offset(50f + side * 6f, y + 14f), 12), 8.5f, Outline)
                polyline(bez(Offset(50f + side * 4f, y), Offset(50f + side * 40f, y - 6f), Offset(50f + side * 44f, y + 22f), Offset(50f + side * 6f, y + 14f), 12), 5f, BoneFill)
            }
            roundRectO(Offset(50f, 52f), 9f, 60f, 4f, BoneFill, 0f, 2.4f)
        }
        PartId.SPINE -> for (i in 0 until 5) {
            val y = 14f + i * 17f
            roundRectO(Offset(50f + (if (i % 2 == 0) -3f else 3f), y), 36f - i * 1.5f, 13f, 5f, BoneFill, 0f, 2.6f)
        }
        PartId.ARM_BONES -> { bone(Offset(24f, 24f), Offset(50f, 60f), 13f); bone(Offset(50f, 60f), Offset(82f, 36f), 11f) }
        PartId.LEG_BONES -> { bone(Offset(40f, 14f), Offset(56f, 54f), 14f); bone(Offset(56f, 54f), Offset(46f, 88f), 11f) }
        PartId.ARM_MUSCLES -> {
            drawLine(Color(0xFFFFF3E0), Offset(10f, 70f), Offset(30f, 60f), 7f, StrokeCap.Round)
            drawLine(Color(0xFFFFF3E0), Offset(70f, 40f), Offset(90f, 28f), 7f, StrokeCap.Round)
            ovalO(Offset(50f, 52f), 30f, 19f, RedMuscle, -26f, 3f)
            drawOval(Color.White.copy(alpha = 0.45f), Offset(38f, 38f), Size(18f, 8f))
        }
        PartId.LEG_MUSCLES -> {
            ovalO(Offset(44f, 38f), 15f, 28f, RedMuscle, 8f, 3f)
            ovalO(Offset(58f, 72f), 11f, 20f, Color(0xFFEA6A78), -6f, 3f)
        }
        PartId.CORE_MUSCLES -> for (r in 0 until 3) for (c in 0 until 2) {
            roundRectO(Offset(36f + c * 28f, 26f + r * 24f), 24f, 20f, 8f, if ((r + c) % 2 == 0) RedMuscle else Color(0xFFEA6A78), 0f, 2.6f)
        }
    }
}
