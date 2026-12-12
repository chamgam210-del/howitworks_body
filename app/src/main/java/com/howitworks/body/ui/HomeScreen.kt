package com.howitworks.body.ui

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.howitworks.body.R
import com.howitworks.body.engine.Layer
import com.howitworks.body.engine.Part3D
import com.howitworks.body.engine.PartId
import kotlinx.coroutines.launch

private data class LayerStyle(val layer: Layer, val emoji: String, val color: Color, val label: Int, val hint: Int)

private val layerStyles = listOf(
    LayerStyle(Layer.BODY, "\uD83E\uDDD2", Color(0xFFFFB02E), R.string.layer_body, R.string.hint_body),
    LayerStyle(Layer.INSIDE, "\u2764\uFE0F", Color(0xFFFF5C8A), R.string.layer_inside, R.string.hint_inside),
    LayerStyle(Layer.BONES, "\uD83E\uDDB4", Color(0xFF7C6CF2), R.string.layer_bones, R.string.hint_bones),
    LayerStyle(Layer.MUSCLES, "\uD83D\uDCAA", Color(0xFF19B5A5), R.string.layer_muscles, R.string.hint_muscles),
)

@Composable
fun SkyBackground(modifier: Modifier = Modifier) {
    Canvas(modifier) {
        drawRect(Brush.verticalGradient(listOf(Brand.SkyTop, Brand.SkyMid, Brand.SkyBottom)))
        fun cloud(x: Float, y: Float, s: Float) {
            val c = Color.White.copy(alpha = 0.75f)
            drawCircle(c, s * 0.5f, Offset(x, y))
            drawCircle(c, s * 0.7f, Offset(x + s * 0.6f, y - s * 0.15f))
            drawCircle(c, s * 0.5f, Offset(x + s * 1.2f, y))
            drawRoundRect(c, Offset(x - s * 0.3f, y), androidx.compose.ui.geometry.Size(s * 2f, s * 0.5f), androidx.compose.ui.geometry.CornerRadius(s * 0.25f))
        }
        cloud(size.width * 0.04f, size.height * 0.22f, size.minDimension * 0.07f)
        cloud(size.width * 0.72f, size.height * 0.12f, size.minDimension * 0.06f)
        cloud(size.width * 0.78f, size.height * 0.52f, size.minDimension * 0.05f)
        drawCircle(Brand.Sun.copy(alpha = 0.9f), size.minDimension * 0.07f, Offset(size.width * 0.9f, size.height * 0.05f))
        // soft stage under the body
        drawOval(Color.White.copy(alpha = 0.55f), Offset(size.width * 0.12f, size.height * 0.1f), androidx.compose.ui.geometry.Size(size.width * 0.76f, size.height * 0.8f))
    }
}

@Composable
fun HomeScreen(
    layer: Layer,
    onLayerChange: (Layer) -> Unit,
    parts: List<Part3D>?,
    camera: ViewerCamera,
    skinColor: Int,
    pressed: PartId?,
    readAloud: Boolean,
    onToggleReadAloud: () -> Unit,
    onNextSkin: () -> Unit,
    languageFlag: String,
    onOpenLanguage: () -> Unit,
    letterSpacing: Boolean,
    onPartTap: (PartId) -> Unit,
    viewerActive: Boolean,
    modifier: Modifier = Modifier,
) {
    val scope = rememberCoroutineScope()
    val style = layerStyles.first { it.layer == layer }
    BoxWithConstraints(modifier.fillMaxSize()) {
        val landscape = maxWidth > maxHeight
        SkyBackground(Modifier.fillMaxSize())
        val bar: @Composable () -> Unit = {
            TopBar(readAloud, onToggleReadAloud, skinColor, onNextSkin, languageFlag, onOpenLanguage, letterSpacing)
        }
        val viewer: @Composable (Modifier) -> Unit = { mod ->
            Box(mod) {
                if (parts == null) {
                    Text(stringResource(R.string.loading), Modifier.align(Alignment.Center), fontSize = 20.sp, fontWeight = androidx.compose.ui.text.font.FontWeight.Bold, color = Brand.Ink)
                } else {
                    BodyViewer(
                        layer = layer,
                        parts = parts,
                        camera = camera,
                        skinColor = skinColor,
                        pressed = pressed,
                        describe = stringResource(R.string.cd_viewer),
                        onPartTap = onPartTap,
                        onEmptyTap = {},
                        active = viewerActive,
                    )
                }
                HintBubble(stringResource(style.hint), Modifier.align(Alignment.TopCenter).padding(top = 6.dp))
                RoundButton(
                    description = stringResource(R.string.cd_reset_view),
                    onClick = { scope.launch { camera.animateReset() } },
                    modifier = Modifier.align(Alignment.BottomEnd).padding(8.dp),
                    size = 56.dp,
                ) { Text("\uD83E\uDDED", fontSize = 26.sp) }
            }
        }
        if (landscape) {
            Row(Modifier.fillMaxSize().padding(horizontal = 12.dp, vertical = 8.dp)) {
                Column(Modifier.weight(1f).fillMaxSize()) {
                    bar()
                    viewer(Modifier.weight(1f).fillMaxWidth())
                }
                Spacer(Modifier.width(12.dp))
                Column(Modifier.width(190.dp).fillMaxSize(), verticalArrangement = Arrangement.spacedBy(10.dp, Alignment.CenterVertically)) {
                    layerStyles.forEach { LayerButton(it, it.layer == layer, { onLayerChange(it.layer) }, Modifier.fillMaxWidth().height(76.dp)) }
                }
            }
        } else {
            Column(Modifier.fillMaxSize().padding(horizontal = 12.dp, vertical = 8.dp)) {
                bar()
                viewer(Modifier.weight(1f).fillMaxWidth())
                Spacer(Modifier.height(8.dp))
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    layerStyles.forEach { LayerButton(it, it.layer == layer, { onLayerChange(it.layer) }, Modifier.weight(1f).height(84.dp)) }
                }
            }
        }
    }
}

@Composable
private fun TopBar(
    readAloud: Boolean,
    onToggleReadAloud: () -> Unit,
    skinColor: Int,
    onNextSkin: () -> Unit,
    languageFlag: String,
    onOpenLanguage: () -> Unit,
    letterSpacing: Boolean,
) {
    Row(Modifier.fillMaxWidth().heightIn(min = 64.dp), verticalAlignment = Alignment.CenterVertically) {
        Column(Modifier.weight(1f)) {
            Text(stringResource(R.string.title), fontSize = 24.sp, fontWeight = androidx.compose.ui.text.font.FontWeight.ExtraBold, color = Brand.Pink, lineHeight = 26.sp, maxLines = 2)
            Text(
                stringResource(R.string.subtitle).uppercase(),
                fontSize = 17.sp,
                fontWeight = androidx.compose.ui.text.font.FontWeight.ExtraBold,
                color = Brand.Violet,
                letterSpacing = if (letterSpacing) 4.sp else 0.sp,
                lineHeight = 20.sp,
                maxLines = 1,
            )
        }
        RoundButton(stringResource(R.string.cd_language), onOpenLanguage, size = 56.dp) { Text(languageFlag, fontSize = 28.sp) }
        Spacer(Modifier.width(8.dp))
        RoundButton(stringResource(R.string.cd_skin_tone), onNextSkin, size = 56.dp) {
            Box(Modifier.size(36.dp).clip(CircleShape).background(Color(skinColor)).border(3.dp, Color.White, CircleShape).border(1.dp, Color(0x33000000), CircleShape))
        }
        Spacer(Modifier.width(8.dp))
        RoundButton(
            description = stringResource(if (readAloud) R.string.cd_read_aloud_on else R.string.cd_read_aloud_off),
            onClick = onToggleReadAloud,
            size = 56.dp,
            color = if (readAloud) Brand.Sun else Color.White,
        ) { Text(if (readAloud) "\uD83D\uDD0A" else "\uD83D\uDD07", fontSize = 26.sp) }
    }
}

@Composable
private fun HintBubble(text: String, modifier: Modifier = Modifier) {
    Box(
        modifier
            .shadow(4.dp, RoundedCornerShape(24.dp))
            .clip(RoundedCornerShape(24.dp))
            .background(Color.White.copy(alpha = 0.95f))
            .padding(horizontal = 16.dp, vertical = 8.dp),
    ) {
        Text(text, fontSize = 17.sp, fontWeight = androidx.compose.ui.text.font.FontWeight.Bold, color = Brand.Ink, textAlign = TextAlign.Center, style = androidx.compose.ui.text.TextStyle(lineBreak = KidLineBreak))
    }
}

@Composable
private fun LayerButton(style: LayerStyle, selected: Boolean, onClick: () -> Unit, modifier: Modifier) {
    val label = stringResource(style.label)
    val shape = RoundedCornerShape(26.dp)
    Column(
        modifier
            .shadow(if (selected) 2.dp else 6.dp, shape)
            .clip(shape)
            .background(if (selected) style.color else Color.White)
            .border(3.dp, style.color, shape)
            .semantics { contentDescription = label; role = Role.Tab; this.selected = selected }
            .clickable(onClick = onClick),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center,
    ) {
        Text(style.emoji, fontSize = 30.sp)
        Text(label, fontSize = 16.sp, fontWeight = androidx.compose.ui.text.font.FontWeight.ExtraBold, color = if (selected) Color.White else Brand.Ink, maxLines = 1)
    }
}
