package com.howitworks.body.ui

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

/** Big round, friendly button (at least 56dp so small fingers can hit it). */
@Composable
fun RoundButton(
    description: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    size: Dp = 64.dp,
    color: Color = Color.White,
    borderColor: Color = Color(0x22000000),
    content: @Composable () -> Unit,
) {
    Box(
        modifier
            .size(size)
            .shadow(6.dp, CircleShape)
            .clip(CircleShape)
            .background(color)
            .border(BorderStroke(2.dp, borderColor), CircleShape)
            .semantics { contentDescription = description; role = Role.Button }
            .clickable(interactionSource = remember { MutableInteractionSource() }, indication = androidx.compose.material3.ripple(), onClick = onClick),
        contentAlignment = Alignment.Center,
    ) { content() }
}

@Composable
fun BackArrowIcon(color: Color = Brand.Ink, modifier: Modifier = Modifier.size(30.dp)) {
    val flip = androidx.compose.ui.platform.LocalLayoutDirection.current == androidx.compose.ui.unit.LayoutDirection.Rtl
    Canvas(if (flip) modifier.scale(-1f, 1f) else modifier) {
        val w = size.width
        val p = Path().apply {
            moveTo(w * 0.85f, w * 0.5f); lineTo(w * 0.15f, w * 0.5f)
            moveTo(w * 0.45f, w * 0.18f); lineTo(w * 0.15f, w * 0.5f); lineTo(w * 0.45f, w * 0.82f)
        }
        drawPath(p, color, style = Stroke(w * 0.16f, cap = StrokeCap.Round, join = StrokeJoin.Round))
    }
}

@Composable
fun PlayPauseIcon(playing: Boolean, color: Color = Brand.Ink, modifier: Modifier = Modifier.size(26.dp)) {
    Canvas(modifier) {
        val w = size.width
        if (playing) {
            drawRoundRect(color, Offset(w * 0.2f, w * 0.12f), androidx.compose.ui.geometry.Size(w * 0.22f, w * 0.76f), androidx.compose.ui.geometry.CornerRadius(w * 0.06f))
            drawRoundRect(color, Offset(w * 0.58f, w * 0.12f), androidx.compose.ui.geometry.Size(w * 0.22f, w * 0.76f), androidx.compose.ui.geometry.CornerRadius(w * 0.06f))
        } else {
            val p = Path().apply { moveTo(w * 0.25f, w * 0.12f); lineTo(w * 0.88f, w * 0.5f); lineTo(w * 0.25f, w * 0.88f); close() }
            drawPath(p, color)
        }
    }
}

fun pillShape() = RoundedCornerShape(50)
