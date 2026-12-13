package com.howitworks.body.ui

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.howitworks.body.R
import com.howitworks.body.content.RegionInfo
import com.howitworks.body.content.SystemId
import com.howitworks.body.content.SystemInfo
import com.howitworks.body.scenes.InsideArt
import com.howitworks.body.scenes.Outline
import com.howitworks.body.scenes.insideScene
import com.howitworks.body.scenes.ovalO
import com.howitworks.body.scenes.unit
import com.howitworks.body.speech.SoundFx
import kotlinx.coroutines.delay

private const val LOOP_MS = 3600f
private const val CYCLE_MS = 1700L

/**
 * What is inside a body part. One big cartoon picture where every system (muscles, blood, nerves...) is its own
 * clickable thing, plus a big button for each system underneath so nobody has to hunt for the right spot. The
 * system that is "next to try" glows in turn. Back and home are always the two big round buttons at the top.
 */
@Composable
fun InsideScreen(
    info: RegionInfo,
    onBack: () -> Unit,
    onHome: () -> Unit,
    onSystem: (SystemInfo) -> Unit,
    modifier: Modifier = Modifier,
    sfx: SoundFx? = null,
) {
    var time by remember(info.region) { mutableFloatStateOf(0f) }
    var cycle by remember(info.region) { mutableStateOf(0) }
    var flash by remember(info.region) { mutableStateOf<SystemId?>(null) }

    LaunchedEffect(info.region) {
        var last = withFrameNanosCompat()
        while (true) {
            val now = withFrameNanosCompat()
            time = (time + (now - last) / 1_000_000f / LOOP_MS) % 1f
            last = now
        }
    }
    LaunchedEffect(info.region, flash) {
        if (flash != null) return@LaunchedEffect
        while (true) { delay(CYCLE_MS); cycle++ }
    }
    LaunchedEffect(info.region) { sfx?.play(SoundFx.Kind.POP) }

    val systems = info.systems
    val attract = systems[cycle % systems.size]
    val active = flash ?: attract.id
    val strength = if (flash != null) 1f else 0.5f + 0.5f * kotlin.math.sin(((cycle * CYCLE_MS) % CYCLE_MS) / CYCLE_MS.toFloat() * 3.1416f)

    fun open(system: SystemInfo) {
        if (flash != null) return
        flash = system.id
        sfx?.play(SoundFx.Kind.BOING)
    }
    LaunchedEffect(flash) {
        val id = flash ?: return@LaunchedEffect
        delay(380)
        onSystem(systems.first { it.id == id })
        delay(300)
        flash = null
    }

    val name = stringResource(info.name)
    val insideDescription = stringResource(R.string.cd_inside, name)
    val bg = Brush.verticalGradient(listOf(info.tint, Color.White))
    BoxWithConstraints(modifier.fillMaxSize().background(bg)) {
        val landscape = maxWidth > maxHeight
        val header: @Composable () -> Unit = {
            Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                RoundButton(stringResource(R.string.cd_back), onBack, size = 68.dp, color = Brand.Sun) { BackArrowIcon(Brand.Ink, Modifier.size(36.dp)) }
                Row(Modifier.weight(1f), horizontalArrangement = Arrangement.Center, verticalAlignment = Alignment.CenterVertically) {
                    PartIcon(info.icon, 44.dp)
                    Spacer(Modifier.width(8.dp))
                    Text(name, fontSize = 32.sp, fontWeight = FontWeight.ExtraBold, color = info.accent, textAlign = TextAlign.Center, maxLines = 1)
                }
                RoundButton(stringResource(R.string.cd_home), onHome, size = 68.dp, color = Color.White) { HomeIcon(Brand.Violet, Modifier.size(36.dp)) }
            }
        }
        val card: @Composable (Modifier) -> Unit = { mod ->
            val shape = RoundedCornerShape(32.dp)
            Box(
                mod
                    .aspectRatio(1f)
                    .shadow(8.dp, shape)
                    .clip(shape)
                    .background(Brush.verticalGradient(listOf(Color.White, info.tint)))
                    .border(4.dp, info.accent, shape)
                    .semantics { contentDescription = insideDescription }
                    .pointerInput(info.region) {
                        detectTapGestures { pos ->
                            val s = minOf(size.width, size.height) / 100f
                            val p = Offset((pos.x - (size.width - 100f * s) / 2f) / s, (pos.y - (size.height - 100f * s) / 2f) / s)
                            InsideArt.hit(info.region, p)?.let { id -> systems.firstOrNull { it.id == id }?.let(::open) }
                        }
                    },
            ) {
                Canvas(Modifier.fillMaxSize()) { insideScene(info.region, time, active, strength) }
            }
        }
        val chips: @Composable (Boolean) -> Unit = { vertical ->
            val one: @Composable (SystemInfo, Modifier) -> Unit = { sys, mod ->
                SystemChip(sys, selected = active == sys.id, onClick = { open(sys) }, modifier = mod)
            }
            if (vertical) {
                Column(Modifier.width(150.dp), verticalArrangement = Arrangement.spacedBy(10.dp, Alignment.CenterVertically)) {
                    systems.forEach { one(it, Modifier.fillMaxWidth().height(88.dp)) }
                }
            } else {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp, Alignment.CenterHorizontally)) {
                    systems.forEach { one(it, Modifier.weight(1f).height(104.dp)) }
                }
            }
        }
        if (landscape) {
            Column(Modifier.fillMaxSize().padding(horizontal = 14.dp, vertical = 8.dp)) {
                header()
                Spacer(Modifier.height(8.dp))
                Row(Modifier.weight(1f).fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(16.dp, Alignment.CenterHorizontally), verticalAlignment = Alignment.CenterVertically) {
                    card(Modifier.fillMaxHeight())
                    chips(true)
                }
            }
        } else {
            Column(Modifier.fillMaxSize().padding(horizontal = 14.dp, vertical = 8.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                header()
                Spacer(Modifier.height(10.dp))
                Box(Modifier.weight(1f).fillMaxWidth(), contentAlignment = Alignment.Center) { card(Modifier.fillMaxWidth()) }
                Spacer(Modifier.height(10.dp))
                chips(false)
                Spacer(Modifier.height(4.dp))
            }
        }
    }
}

@Composable
private fun SystemChip(system: SystemInfo, selected: Boolean, onClick: () -> Unit, modifier: Modifier) {
    val label = stringResource(system.name)
    val description = stringResource(R.string.cd_open_system, label)
    val shape = RoundedCornerShape(26.dp)
    Column(
        modifier
            .shadow(if (selected) 2.dp else 6.dp, shape)
            .clip(shape)
            .background(if (selected) system.accent.copy(alpha = 0.22f) else Color.White)
            .border(if (selected) 4.dp else 3.dp, system.accent, shape)
            .semantics { contentDescription = description; role = Role.Button }
            .clickable(onClick = onClick),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center,
    ) {
        SystemIcon(system.id, 52.dp)
        Text(label, fontSize = 16.sp, fontWeight = FontWeight.ExtraBold, color = Brand.Ink, maxLines = 1)
    }
}

@Composable
fun SystemIcon(id: SystemId, size: androidx.compose.ui.unit.Dp = 52.dp) {
    when (id) {
        SystemId.MUSCLES -> PartIcon(com.howitworks.body.engine.PartId.ARM_MUSCLES, size)
        SystemId.BONES -> PartIcon(com.howitworks.body.engine.PartId.ARM_BONES, size)
        SystemId.SEEING -> PartIcon(com.howitworks.body.engine.PartId.EYES, size)
        SystemId.PUMP -> PartIcon(com.howitworks.body.engine.PartId.HEART, size)
        SystemId.LUNGS -> PartIcon(com.howitworks.body.engine.PartId.LUNGS, size)
        SystemId.BLOOD -> Canvas(Modifier.size(size)) {
            unit {
                val drop = androidx.compose.ui.graphics.Path().apply {
                    moveTo(50f, 10f)
                    cubicTo(62f, 32f, 80f, 46f, 80f, 64f)
                    cubicTo(80f, 80f, 66f, 90f, 50f, 90f)
                    cubicTo(34f, 90f, 20f, 80f, 20f, 64f)
                    cubicTo(20f, 46f, 38f, 32f, 50f, 10f)
                    close()
                }
                drawPath(drop, Color(0xFFEF3E55))
                drawPath(drop, Outline, style = androidx.compose.ui.graphics.drawscope.Stroke(4f))
                ovalO(Offset(38f, 62f), 5f, 9f, Color.White.copy(alpha = 0.7f), 20f, 0f)
            }
        }
        SystemId.NERVES -> Canvas(Modifier.size(size)) {
            unit {
                val bolt = androidx.compose.ui.graphics.Path().apply {
                    moveTo(58f, 8f); lineTo(24f, 54f); lineTo(46f, 54f); lineTo(38f, 92f); lineTo(76f, 42f); lineTo(54f, 42f); close()
                }
                drawPath(bolt, Color(0xFFFFD33D))
                drawPath(bolt, Outline, style = androidx.compose.ui.graphics.drawscope.Stroke(4f, join = androidx.compose.ui.graphics.StrokeJoin.Round))
            }
        }
    }
}
