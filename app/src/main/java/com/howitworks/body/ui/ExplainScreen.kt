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
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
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
import com.howitworks.body.content.PartInfo
import com.howitworks.body.speech.Speaker

/** Slow the scenes down a little so each caption can be read out loud before the next appears. */
private const val SLOW_DOWN = 1.15f

@Composable
fun ExplainScreen(
    info: PartInfo,
    speaker: Speaker,
    readAloud: Boolean,
    onReadAloudChange: (Boolean) -> Unit,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val context = LocalContext.current
    val steps = info.steps
    var time by remember(info.id) { mutableFloatStateOf(0f) }
    var playing by rememberSaveable(info.id) { mutableStateOf(true) }
    var showFact by rememberSaveable(info.id) { mutableStateOf(false) }

    LaunchedEffect(info.id, playing) {
        if (!playing) return@LaunchedEffect
        var last = withFrameNanosCompat()
        while (true) {
            val now = withFrameNanosCompat()
            val dt = (now - last) / 1_000_000f
            last = now
            time = (time + dt / (info.scene.durationMs * SLOW_DOWN)) % 1f
        }
    }
    val step by remember(info.id) { derivedStateOf { (time * steps.size).toInt().coerceIn(0, steps.lastIndex) } }

    val captions = steps.map { stringResource(it) }
    val name = stringResource(info.name)
    val fact = stringResource(info.fact)

    LaunchedEffect(readAloud, step, info.id, speaker.ready) {
        if (readAloud && speaker.ready) speaker.speak(captions[step])
    }
    LaunchedEffect(showFact, readAloud, speaker.ready) {
        if (showFact && readAloud && speaker.ready) speaker.speak(fact)
    }
    LaunchedEffect(readAloud) { if (!readAloud) speaker.stop() }

    val bg = Brush.verticalGradient(listOf(info.tint, Color.White))
    BoxWithConstraints(modifier.fillMaxSize().background(bg)) {
        val landscape = maxWidth > maxHeight
        val header: @Composable () -> Unit = {
            Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                RoundButton(stringResource(R.string.cd_close), onBack, size = 64.dp) { BackArrowIcon() }
                Text(
                    name,
                    Modifier.weight(1f).padding(horizontal = 12.dp),
                    fontSize = 34.sp,
                    fontWeight = FontWeight.ExtraBold,
                    color = info.accent,
                    textAlign = TextAlign.Center,
                    maxLines = 1,
                )
                RoundButton(
                    description = stringResource(if (readAloud) R.string.cd_stop_speaking else R.string.cd_say_it),
                    onClick = {
                        if (!speaker.ready) {
                            android.widget.Toast.makeText(context, R.string.tts_unavailable, android.widget.Toast.LENGTH_SHORT).show()
                        } else {
                            if (!readAloud) time = 0f
                            onReadAloudChange(!readAloud)
                        }
                    },
                    size = 64.dp,
                    color = if (readAloud) Brand.Sun else Color.White,
                ) { Text(if (readAloud) "\uD83D\uDD0A" else "\uD83D\uDD08", fontSize = 30.sp) }
            }
        }
        val sceneCard: @Composable (Modifier) -> Unit = { mod ->
            Box(
                mod
                    .shadow(8.dp, RoundedCornerShape(32.dp))
                    .clip(RoundedCornerShape(32.dp))
                    .background(Color.White)
                    .border(4.dp, info.accent.copy(alpha = 0.5f), RoundedCornerShape(32.dp))
                    .semantics { contentDescription = context.getString(R.string.cd_animation, name) },
            ) {
                Canvas(Modifier.fillMaxSize().background(Brush.verticalGradient(listOf(info.tint, Color.White)))) {
                    info.scene.draw(this, time)
                }
                RoundButton(
                    description = stringResource(if (playing) R.string.cd_pause else R.string.cd_play),
                    onClick = { playing = !playing },
                    modifier = Modifier.align(Alignment.BottomEnd).padding(10.dp),
                    size = 56.dp,
                ) { PlayPauseIcon(playing) }
            }
        }
        val captionPanel: @Composable (Modifier) -> Unit = { mod ->
            Column(mod, horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Row(horizontalArrangement = Arrangement.spacedBy(14.dp), verticalAlignment = Alignment.CenterVertically) {
                    steps.indices.forEach { i ->
                        val active = i == step
                        Box(
                            Modifier
                                .size(48.dp)
                                .semantics { contentDescription = context.getString(R.string.cd_step, i + 1, steps.size); role = Role.Button }
                                .clickable { time = i.toFloat() / steps.size + 0.001f; playing = true },
                            contentAlignment = Alignment.Center,
                        ) {
                            Box(
                                Modifier
                                    .size(if (active) 40.dp else 30.dp)
                                    .clip(CircleShape)
                                    .background(if (active) info.accent else info.accent.copy(alpha = 0.25f)),
                                contentAlignment = Alignment.Center,
                            ) {
                                Text("${i + 1}", color = if (active) Color.White else info.accent, fontWeight = FontWeight.ExtraBold, fontSize = if (active) 20.sp else 16.sp)
                            }
                        }
                    }
                }
                Box(
                    Modifier
                        .fillMaxWidth()
                        .heightIn(min = 112.dp)
                        .shadow(6.dp, RoundedCornerShape(28.dp))
                        .clip(RoundedCornerShape(28.dp))
                        .background(Color.White)
                        .padding(horizontal = 18.dp, vertical = 14.dp),
                    contentAlignment = Alignment.Center,
                ) {
                    Text(captions[step], fontSize = 25.sp, lineHeight = 32.sp, fontWeight = FontWeight.ExtraBold, color = Brand.Ink, textAlign = TextAlign.Center)
                }
                FactChip(showFact, fact, info.accent) { showFact = !showFact }
            }
        }
        if (landscape) {
            Column(Modifier.fillMaxSize().padding(12.dp)) {
                header()
                Spacer(Modifier.height(8.dp))
                Row(Modifier.weight(1f).fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                    sceneCard(Modifier.weight(1f).fillMaxHeight())
                    captionPanel(Modifier.weight(1f).fillMaxHeight())
                }
            }
        } else {
            Column(Modifier.fillMaxSize().padding(14.dp)) {
                header()
                Spacer(Modifier.height(10.dp))
                sceneCard(Modifier.weight(1f).fillMaxWidth())
                Spacer(Modifier.height(12.dp))
                captionPanel(Modifier.fillMaxWidth())
            }
        }
    }
}

@Composable
private fun FactChip(open: Boolean, fact: String, accent: Color, onToggle: () -> Unit) {
    Column(
        Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(24.dp))
            .background(if (open) accent.copy(alpha = 0.14f) else Color.Transparent)
            .clickable(onClick = onToggle)
            .padding(horizontal = 14.dp, vertical = 6.dp)
            .heightIn(min = 52.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center,
    ) {
        Text(
            "\uD83D\uDCA1 " + stringResource(R.string.did_you_know),
            fontSize = 20.sp,
            fontWeight = FontWeight.ExtraBold,
            color = accent,
        )
        if (open) {
            Text(fact, fontSize = 19.sp, lineHeight = 25.sp, fontWeight = FontWeight.Bold, color = Brand.Ink, textAlign = TextAlign.Center, modifier = Modifier.padding(top = 4.dp, bottom = 4.dp))
        }
    }
}

private suspend fun withFrameNanosCompat(): Long = androidx.compose.runtime.withFrameNanos { it }
