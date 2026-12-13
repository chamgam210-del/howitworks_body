package com.howitworks.body.ui

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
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
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.howitworks.body.R
import com.howitworks.body.content.PartCatalog
import com.howitworks.body.engine.Layer
import com.howitworks.body.engine.Part3D
import com.howitworks.body.engine.PartId
import kotlinx.coroutines.launch

private data class LayerStyle(val layer: Layer, val emoji: String, val color: Color, val label: Int)

private val layerStyles = listOf(
    LayerStyle(Layer.BODY, "\uD83E\uDDD2", Color(0xFFFFB02E), R.string.layer_body),
    LayerStyle(Layer.INSIDE, "\u2764\uFE0F", Color(0xFFFF5C8A), R.string.layer_inside),
    LayerStyle(Layer.BONES, "\uD83E\uDDB4", Color(0xFF7C6CF2), R.string.layer_bones),
    LayerStyle(Layer.MUSCLES, "\uD83D\uDCAA", Color(0xFF19B5A5), R.string.layer_muscles),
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


/**
 * The home screen. Designed for 3 to 11 year olds: no text to read to get started, big picture buttons, every part
 * also reachable from a strip of pictures (so a missed tap on the 3D body never leaves a child stuck), visible turn
 * buttons instead of a hidden drag, and the grown-up settings tucked behind a gate.
 */
@OptIn(ExperimentalLayoutApi::class)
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
    onOpenSettings: () -> Unit,
    onPartTap: (PartId) -> Unit,
    viewerActive: Boolean,
    modifier: Modifier = Modifier,
) {
    val scope = rememberCoroutineScope()
    BoxWithConstraints(modifier.fillMaxSize()) {
        val landscape = maxWidth > maxHeight
        SkyBackground(Modifier.fillMaxSize())
        val bar: @Composable () -> Unit = { TopBar(readAloud, onToggleReadAloud, skinColor, onNextSkin, onOpenSettings) }
        val viewer: @Composable (Modifier) -> Unit = { mod ->
            Box(mod) {
                if (parts == null) {
                    Text(stringResource(R.string.loading), Modifier.align(Alignment.Center), fontSize = 20.sp, fontWeight = FontWeight.Bold, color = Brand.Ink)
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
                // turn buttons are always drawn on the physical left and right, whatever the language direction
                CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Ltr) {
                    RoundButton(
                        description = stringResource(R.string.cd_rotate_left),
                        onClick = { scope.launch { camera.animateYawBy(-0.8f) } },
                        modifier = Modifier.align(Alignment.CenterStart).padding(4.dp),
                        size = 68.dp,
                        color = Color.White.copy(alpha = 0.92f),
                    ) { SpinIcon(false, Brand.Violet) }
                    RoundButton(
                        description = stringResource(R.string.cd_rotate_right),
                        onClick = { scope.launch { camera.animateYawBy(0.8f) } },
                        modifier = Modifier.align(Alignment.CenterEnd).padding(4.dp),
                        size = 68.dp,
                        color = Color.White.copy(alpha = 0.92f),
                    ) { SpinIcon(true, Brand.Violet) }
                }
                RoundButton(
                    description = stringResource(R.string.cd_reset_view),
                    onClick = { scope.launch { camera.animateReset() } },
                    modifier = Modifier.align(Alignment.BottomCenter).padding(4.dp),
                    size = 56.dp,
                    color = Color.White.copy(alpha = 0.85f),
                ) { HomeIcon(Brand.Violet, Modifier.size(28.dp)) }
            }
        }
        val tiles = PartCatalog.partsIn(layer)
        val strip: @Composable (Modifier) -> Unit = { mod ->
            Row(mod, horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterHorizontally)) {
                tiles.forEach { PartTile(it, pressed == it, { onPartTap(it) }, Modifier.weight(1f).heightIn(max = 84.dp)) }
            }
        }
        if (landscape) {
            Row(Modifier.fillMaxSize().padding(horizontal = 12.dp, vertical = 8.dp)) {
                Column(Modifier.weight(1f).fillMaxSize()) {
                    bar()
                    viewer(Modifier.weight(1f).fillMaxWidth())
                }
                Spacer(Modifier.width(12.dp))
                Column(Modifier.width(250.dp).fillMaxHeight(), verticalArrangement = Arrangement.spacedBy(10.dp, Alignment.CenterVertically)) {
                    for (pair in layerStyles.chunked(2)) {
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            pair.forEach { LayerButton(it, it.layer == layer, { onLayerChange(it.layer) }, Modifier.weight(1f).height(76.dp)) }
                        }
                    }
                    FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp), maxItemsInEachRow = 3) {
                        tiles.forEach { PartTile(it, pressed == it, { onPartTap(it) }, Modifier.size(74.dp)) }
                    }
                }
            }
        } else {
            Column(Modifier.fillMaxSize().padding(horizontal = 12.dp, vertical = 8.dp)) {
                bar()
                viewer(Modifier.weight(1f).fillMaxWidth())
                Spacer(Modifier.height(8.dp))
                strip(Modifier.fillMaxWidth())
                Spacer(Modifier.height(8.dp))
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    layerStyles.forEach { LayerButton(it, it.layer == layer, { onLayerChange(it.layer) }, Modifier.weight(1f).height(84.dp)) }
                }
            }
        }
    }
}

@Composable
private fun TopBar(readAloud: Boolean, onToggleReadAloud: () -> Unit, skinColor: Int, onNextSkin: () -> Unit, onOpenSettings: () -> Unit) {
    Row(Modifier.fillMaxWidth().heightIn(min = 64.dp), verticalAlignment = Alignment.CenterVertically) {
        Text(
            stringResource(R.string.title),
            Modifier.weight(1f),
            fontSize = 24.sp, fontWeight = FontWeight.ExtraBold, color = Brand.Pink, lineHeight = 26.sp, maxLines = 2,
        )
        RoundButton(stringResource(R.string.cd_skin_tone), onNextSkin, size = 60.dp) {
            Box(Modifier.size(38.dp).clip(CircleShape).background(Color(skinColor)).border(3.dp, Color.White, CircleShape).border(1.dp, Color(0x33000000), CircleShape))
        }
        Spacer(Modifier.width(8.dp))
        RoundButton(
            description = stringResource(if (readAloud) R.string.cd_read_aloud_on else R.string.cd_read_aloud_off),
            onClick = onToggleReadAloud,
            size = 60.dp,
            color = if (readAloud) Brand.Sun else Color.White,
        ) { SpeakerIcon(readAloud, Brand.Ink, Modifier.size(32.dp)) }
        Spacer(Modifier.width(8.dp))
        RoundButton(stringResource(R.string.cd_settings), onOpenSettings, size = 60.dp) { GearIcon(Brand.Violet, Modifier.size(32.dp)) }
    }
}

@Composable
private fun PartTile(id: PartId, pressed: Boolean, onClick: () -> Unit, modifier: Modifier) {
    val info = PartCatalog[id]
    val name = stringResource(info.name)
    val shape = RoundedCornerShape(24.dp)
    Box(
        modifier
            .shadow(if (pressed) 1.dp else 5.dp, shape)
            .clip(shape)
            .background(if (pressed) info.accent.copy(alpha = 0.35f) else Color.White)
            .border(3.dp, info.accent, shape)
            .semantics { contentDescription = name; role = Role.Button }
            .clickable(onClick = onClick),
        contentAlignment = Alignment.Center,
    ) { PartIcon(id, 56.dp) }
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
        Text(style.emoji, fontSize = 34.sp)
        Text(label, fontSize = 15.sp, fontWeight = FontWeight.ExtraBold, color = if (selected) Color.White else Brand.Ink, maxLines = 1)
    }
}
