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
import androidx.compose.foundation.layout.aspectRatio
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
import com.howitworks.body.speech.SoundFx
import com.howitworks.body.speech.Speaker

/** Slow the scenes down a little so each caption can be heard before the next step starts. */
private const val SLOW_DOWN = 1.15f

private val cheerIds = listOf(R.string.cheer_a, R.string.cheer_b, R.string.cheer_c, R.string.cheer_d, R.string.cheer_e, R.string.cheer_f)

/**
 * One animated, looping cutaway with three steps. The picture does the teaching: the caption and the voice only
 * support it. The child can pause, replay, or jump to the previous or next step, and the big house button always
 * leads back.
 */
@Composable
fun ExplainScreen(
    info: PartInfo,
    speaker: Speaker,
    readAloud: Boolean,
    onToggleReadAloud: () -> Unit,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
    sfx: SoundFx? = null,
    onHome: (() -> Unit)? = null,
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
    fun seek(i: Int) {
        time = ((i + steps.size) % steps.size).toFloat() / steps.size + 0.002f
        playing = true
    }

    val captions = steps.map { stringResource(it) }
    val name = stringResource(info.name)
    val fact = stringResource(info.fact)
    val cheers = cheerIds.map { stringResource(it) }

    LaunchedEffect(readAloud, step, info.id, speaker.ready) {
        if (readAloud && speaker.ready) {
            val cheer = if (step == 1) null else cheers[(info.id.ordinal + step) % cheers.size]
            speaker.speak(captions[step], info.voice, cheer)
        }
    }
    LaunchedEffect(showFact, readAloud, speaker.ready) {
        if (showFact && readAloud && speaker.ready) speaker.speak(fact, info.voice)
    }
    LaunchedEffect(readAloud) { if (!readAloud) speaker.stop() }
    LaunchedEffect(info.id) { sfx?.play(SoundFx.Kind.POP) }
    LaunchedEffect(step) { if (time > 0.01f) sfx?.play(SoundFx.Kind.WHOOSH) }

    val bg = Brush.verticalGradient(listOf(info.tint, Color.White))
    BoxWithConstraints(modifier.fillMaxSize().background(bg)) {
        val landscape = maxWidth > maxHeight
        val header: @Composable () -> Unit = {
            Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                if (onHome != null) {
                    RoundButton(stringResource(R.string.cd_back), onBack, size = 62.dp, color = Brand.Sun) { BackArrowIcon(Brand.Ink, Modifier.size(34.dp)) }
                } else {
                    RoundButton(stringResource(R.string.cd_close), onBack, size = 68.dp, color = Brand.Sun) { HomeIcon(Brand.Ink, Modifier.size(36.dp)) }
                }
                Text(
                    name,
                    Modifier.weight(1f).padding(horizontal = 6.dp),
                    fontSize = if (onHome != null) 26.sp else 32.sp,
                    fontWeight = FontWeight.ExtraBold,
                    color = info.accent,
                    textAlign = TextAlign.Center,
                    maxLines = 1,
                )
                if (onHome != null) {
                    RoundButton(stringResource(R.string.cd_home), onHome, size = 62.dp, color = Color.White) { HomeIcon(Brand.Violet, Modifier.size(34.dp)) }
                    Spacer(Modifier.width(6.dp))
                }
                RoundButton(
                    description = stringResource(if (readAloud) R.string.cd_read_aloud_on else R.string.cd_read_aloud_off),
                    onClick = {
                        if (!readAloud) time = 0f
                        onToggleReadAloud()
                    },
                    size = if (onHome != null) 62.dp else 68.dp,
                    color = if (readAloud) Brand.Sun else Color.White,
                ) { SpeakerIcon(readAloud, Brand.Ink, Modifier.size(36.dp)) }
            }
        }
        val sceneCard: @Composable (Modifier) -> Unit = { mod ->
            Box(
                mod
                    .shadow(8.dp, RoundedCornerShape(32.dp))
                    .clip(RoundedCornerShape(32.dp))
                    .background(Color.White)
                    .border(4.dp, info.accent.copy(alpha = 0.55f), RoundedCornerShape(32.dp))
                    .semantics { contentDescription = context.getString(R.string.cd_animation, name) },
            ) {
                Canvas(Modifier.fillMaxSize().background(Brush.verticalGradient(listOf(info.tint, Color(0xFFFFFBF2))))) {
                    info.scene.draw(this, time)
                }
            }
        }
        val dots: @Composable () -> Unit = {
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp), verticalAlignment = Alignment.CenterVertically) {
                steps.indices.forEach { i ->
                    val active = i == step
                    Box(
                        Modifier
                            .size(52.dp)
                            .semantics { contentDescription = context.getString(R.string.cd_step, i + 1, steps.size); role = Role.Button }
                            .clickable { seek(i) },
                        contentAlignment = Alignment.Center,
                    ) {
                        Box(
                            Modifier
                                .size(if (active) 44.dp else 34.dp)
                                .clip(CircleShape)
                                .background(if (active) info.accent else info.accent.copy(alpha = 0.22f)),
                            contentAlignment = Alignment.Center,
                        ) {
                            Text("${i + 1}", color = if (active) Color.White else info.accent, fontWeight = FontWeight.ExtraBold, fontSize = if (active) 22.sp else 17.sp)
                        }
                    }
                }
            }
        }
        val controls: @Composable () -> Unit = {
            Row(horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.CenterVertically) {
                RoundButton(stringResource(R.string.cd_prev_step), { seek(step - 1) }, size = 64.dp) { StepIcon(back = true) }
                RoundButton(
                    description = stringResource(if (playing) R.string.cd_pause else R.string.cd_play),
                    onClick = { playing = !playing },
                    size = 80.dp,
                    color = info.accent,
                ) { PlayPauseIcon(playing, Color.White, Modifier.size(38.dp)) }
                RoundButton(stringResource(R.string.cd_replay), { time = 0.002f; playing = true; sfx?.play(SoundFx.Kind.TICK) }, size = 64.dp) { ReplayIcon() }
                RoundButton(stringResource(R.string.cd_next_step), { seek(step + 1) }, size = 64.dp) { StepIcon(back = false) }
            }
        }
        val captionPanel: @Composable () -> Unit = {
            Box(
                Modifier
                    .fillMaxWidth()
                    .heightIn(min = 96.dp)
                    .shadow(6.dp, RoundedCornerShape(28.dp))
                    .clip(RoundedCornerShape(28.dp))
                    .background(Color.White)
                    .clickable(onClickLabel = stringResource(R.string.cd_say_it)) { if (speaker.ready) speaker.speak(captions[step], info.voice) }
                    .padding(horizontal = 18.dp, vertical = 12.dp),
                contentAlignment = Alignment.Center,
            ) {
                Text(captions[step], fontSize = 23.sp, lineHeight = 30.sp, fontWeight = FontWeight.ExtraBold, color = Brand.Ink, textAlign = TextAlign.Center, style = androidx.compose.ui.text.TextStyle(lineBreak = KidLineBreak))
            }
        }
        if (landscape) {
            Row(Modifier.fillMaxSize().padding(12.dp), horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                Box(Modifier.weight(1f).fillMaxHeight(), contentAlignment = Alignment.Center) { sceneCard(Modifier.aspectRatio(1f)) }
                Column(Modifier.weight(1f).fillMaxHeight(), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterVertically)) {
                    header()
                    dots()
                    captionPanel()
                    controls()
                    FactChip(showFact, fact, info.accent) { showFact = !showFact }
                }
            }
        } else {
            Column(Modifier.fillMaxSize().padding(14.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                header()
                Spacer(Modifier.height(10.dp))
                Box(Modifier.weight(1f).fillMaxWidth(), contentAlignment = Alignment.Center) { sceneCard(Modifier.aspectRatio(1f)) }
                Spacer(Modifier.height(6.dp))
                dots()
                Spacer(Modifier.height(4.dp))
                captionPanel()
                Spacer(Modifier.height(10.dp))
                controls()
                FactChip(showFact, fact, info.accent) { showFact = !showFact }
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
            Text(fact, fontSize = 19.sp, lineHeight = 25.sp, fontWeight = FontWeight.Bold, color = Brand.Ink, textAlign = TextAlign.Center, style = androidx.compose.ui.text.TextStyle(lineBreak = KidLineBreak), modifier = Modifier.padding(top = 4.dp, bottom = 4.dp))
        }
    }
}

internal suspend fun withFrameNanosCompat(): Long = androidx.compose.runtime.withFrameNanos { it }
