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
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.ui.graphics.graphicsLayer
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
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.howitworks.body.R
import com.howitworks.body.content.BodyRegion
import com.howitworks.body.content.Exploration
import com.howitworks.body.content.RegionInfo
import com.howitworks.body.engine.Part3D
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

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
 * The home screen: one rotatable body, no tabs. Parts the child can open wear a glowing picture badge and also have
 * a big button in the dock, so a missed tap on the 3D body never leaves anyone stuck. Turn buttons replace hidden
 * drag-only gestures, and the grown-up settings stay behind a gate.
 */
@Composable
fun HomeScreen(
    parts: List<Part3D>?,
    camera: ViewerCamera,
    skinColor: Int,
    pressed: BodyRegion?,
    focusing: Boolean,
    readAloud: Boolean,
    onToggleReadAloud: () -> Unit,
    onNextSkin: () -> Unit,
    onOpenSettings: () -> Unit,
    onRegionTap: (BodyRegion, Int) -> Unit,
    viewerActive: Boolean,
    modifier: Modifier = Modifier,
) {
    val scope = rememberCoroutineScope()
    var soon by remember { mutableStateOf<Offset?>(null) }
    LaunchedEffect(soon) { if (soon != null) { delay(1700); soon = null } }
    val chrome by animateFloatAsState(if (focusing) 0f else 1f, tween(350), label = "chrome")

    BoxWithConstraints(modifier.fillMaxSize()) {
        val landscape = maxWidth > maxHeight
        SkyBackground(Modifier.fillMaxSize())
        val bar: @Composable () -> Unit = { Box(Modifier.graphicsLayer { alpha = chrome }) { TopBar(readAloud, onToggleReadAloud, skinColor, onNextSkin, onOpenSettings) } }
        val viewer: @Composable (Modifier) -> Unit = { mod ->
            Box(mod) {
                if (parts == null) {
                    Text(stringResource(R.string.loading), Modifier.align(Alignment.Center), fontSize = 20.sp, fontWeight = FontWeight.Bold, color = Brand.Ink)
                } else {
                    BodyViewer(
                        parts = parts,
                        camera = camera,
                        skinColor = skinColor,
                        pressed = pressed,
                        describe = stringResource(R.string.cd_viewer),
                        onRegionTap = { r, side, _ -> soon = null; onRegionTap(r, side) },
                        onElsewhere = { soon = it },
                        active = viewerActive,
                    )
                }
                Box(Modifier.fillMaxSize().graphicsLayer { alpha = chrome }) {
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
                soon?.let { SoonBubble(it) }
            }
        }
        val dock: @Composable (Modifier, Boolean) -> Unit = { mod, vertical ->
            val tiles: @Composable () -> Unit = {
                Exploration.ordered.forEach { info ->
                    RegionTile(info, pressed == info.region, { onRegionTap(info.region, 1) }, Modifier.size(width = 92.dp, height = 96.dp))
                }
            }
            Box(mod.graphicsLayer { alpha = chrome }) {
                if (vertical) Column(verticalArrangement = Arrangement.spacedBy(10.dp), horizontalAlignment = Alignment.CenterHorizontally) { tiles() }
                else Row(horizontalArrangement = Arrangement.spacedBy(14.dp, Alignment.CenterHorizontally), modifier = Modifier.fillMaxWidth()) { tiles() }
            }
        }
        if (landscape) {
            Row(Modifier.fillMaxSize().padding(horizontal = 12.dp, vertical = 8.dp)) {
                Column(Modifier.weight(1f).fillMaxSize()) {
                    bar()
                    viewer(Modifier.weight(1f).fillMaxWidth())
                }
                Spacer(Modifier.width(12.dp))
                Box(Modifier.width(110.dp).fillMaxHeight(), contentAlignment = Alignment.Center) { dock(Modifier, true) }
            }
        } else {
            Column(Modifier.fillMaxSize().padding(horizontal = 12.dp, vertical = 8.dp)) {
                bar()
                viewer(Modifier.weight(1f).fillMaxWidth())
                Spacer(Modifier.height(8.dp))
                dock(Modifier.fillMaxWidth(), false)
                Spacer(Modifier.height(4.dp))
            }
        }
    }
}

/** A cartoon speech bubble for body parts that cannot be opened yet. */
@Composable
private fun SoonBubble(at: Offset) {
    val density = androidx.compose.ui.platform.LocalDensity.current
    val w = 170.dp; val h = 56.dp
    val shape = RoundedCornerShape(28.dp)
    Box(
        Modifier
            .offset { androidx.compose.ui.unit.IntOffset((at.x - with(density) { w.toPx() } / 2f).toInt().coerceAtLeast(4), (at.y - with(density) { h.toPx() } - 28.dp.roundToPx()).toInt().coerceAtLeast(4)) }
            .size(w, h)
            .shadow(6.dp, shape)
            .clip(shape)
            .background(Color.White)
            .border(3.dp, Brand.Violet, shape),
        contentAlignment = Alignment.Center,
    ) {
        Text("\uD83D\uDE34 " + stringResource(R.string.coming_soon), fontSize = 18.sp, fontWeight = FontWeight.ExtraBold, color = Brand.Violet, maxLines = 1)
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
private fun RegionTile(info: RegionInfo, pressed: Boolean, onClick: () -> Unit, modifier: Modifier) {
    val name = stringResource(info.name)
    val description = stringResource(R.string.cd_open_part, name)
    val shape = RoundedCornerShape(26.dp)
    Column(
        modifier
            .shadow(if (pressed) 1.dp else 6.dp, shape)
            .clip(shape)
            .background(if (pressed) info.accent.copy(alpha = 0.3f) else Color.White)
            .border(3.dp, info.accent, shape)
            .semantics { contentDescription = description; role = Role.Button }
            .clickable(onClick = onClick),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center,
    ) {
        PartIcon(info.icon, 54.dp)
        Text(name, fontSize = 15.sp, fontWeight = FontWeight.ExtraBold, color = Brand.Ink, maxLines = 1)
    }
}
