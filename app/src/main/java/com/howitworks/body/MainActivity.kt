package com.howitworks.body

import android.app.Activity
import android.content.Context
import android.content.ContextWrapper
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.scaleOut
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import com.howitworks.body.content.PartCatalog
import com.howitworks.body.engine.BodyModel
import com.howitworks.body.engine.Layer
import com.howitworks.body.engine.Part3D
import com.howitworks.body.engine.PartId
import com.howitworks.body.i18n.AppLanguage
import com.howitworks.body.speech.Speaker
import com.howitworks.body.speech.VoiceState
import com.howitworks.body.ui.LanguageScreen
import com.howitworks.body.ui.MissingVoiceDialog
import com.howitworks.body.ui.ExplainScreen
import com.howitworks.body.ui.HomeScreen
import com.howitworks.body.ui.HowItWorksTheme
import androidx.compose.ui.res.stringResource
import com.howitworks.body.ui.ParentGate
import com.howitworks.body.ui.Settings
import com.howitworks.body.ui.SettingsScreen
import com.howitworks.body.speech.SoundFx
import com.howitworks.body.ui.ViewerCamera
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

class MainActivity : ComponentActivity() {
    override fun attachBaseContext(newBase: Context) {
        super.attachBaseContext(AppLanguage.wrap(newBase, Settings.savedLanguage(newBase)))
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            HowItWorksTheme {
                AppRoot(initialPart = intent?.getStringExtra(EXTRA_PART)?.let { runCatching { PartId.valueOf(it) }.getOrNull() })
            }
        }
    }

    companion object {
        /** Debug/testing hook: `adb shell am start -n ... --es part HEART` opens a part directly. */
        const val EXTRA_PART = "part"
    }
}

@Composable
internal fun AppRoot(initialPart: PartId?) {
    val context = LocalContext.current
    val settings = remember { Settings(context) }
    val language = remember { AppLanguage.current(context) }
    val speaker = remember { Speaker(context, AppLanguage.speechLocaleFor(context)) }
    DisposableEffect(Unit) { onDispose { speaker.shutdown() } }

    val parts by produceState<List<Part3D>?>(null) { value = withContext(Dispatchers.Default) { BodyModel.build() } }
    val camera = remember { ViewerCamera() }
    val scope = rememberCoroutineScope()

    var layerName by rememberSaveable { mutableStateOf(Layer.BODY.name) }
    var selectedName by rememberSaveable { mutableStateOf(initialPart?.name) }
    var showLanguages by rememberSaveable { mutableStateOf(false) }
    var showSettings by rememberSaveable { mutableStateOf(false) }
    var gateFor by rememberSaveable { mutableStateOf<String?>(null) }
    var voiceDialog by remember { mutableStateOf(false) }
    var pressed by remember { mutableStateOf<PartId?>(null) }
    var lastShown by remember { mutableStateOf(selectedName?.let { PartId.valueOf(it) }) }
    val selected = selectedName?.let { PartId.valueOf(it) }
    if (selected != null) lastShown = selected
    val sfx = remember { SoundFx(settings.soundOn) }
    sfx.enabled = settings.soundOn

    BackHandler(enabled = gateFor != null) { gateFor = null }
    BackHandler(enabled = showLanguages) { showLanguages = false }
    BackHandler(enabled = showSettings && !showLanguages && gateFor == null) { showSettings = false }
    BackHandler(enabled = selected != null && !showSettings && !showLanguages && gateFor == null) { selectedName = null; pressed = null }

    val readAloudOn = settings.readAloud && (speaker.state == VoiceState.Ready || speaker.state == VoiceState.Loading)
    val toggleReadAloud: () -> Unit = {
        when {
            readAloudOn -> { settings.updateReadAloud(false); speaker.stop() }
            speaker.state == VoiceState.Unavailable ->
                android.widget.Toast.makeText(context, R.string.tts_unavailable, android.widget.Toast.LENGTH_SHORT).show()
            speaker.state == VoiceState.MissingVoice -> gateFor = GATE_VOICE
            else -> settings.updateReadAloud(true)
        }
    }
    if (voiceDialog) {
        MissingVoiceDialog(
            languageName = language.nativeName,
            onGetVoice = {
                voiceDialog = false
                if (!speaker.openVoiceInstaller(context)) {
                    android.widget.Toast.makeText(context, R.string.tts_unavailable, android.widget.Toast.LENGTH_SHORT).show()
                }
            },
            onDismiss = { voiceDialog = false },
        )
    }

    LaunchedEffect(selected) { if (selected == null) speaker.stop() }

    Box(Modifier.fillMaxSize()) {
        HomeScreen(
            layer = Layer.valueOf(layerName),
            onLayerChange = { layerName = it.name; sfx.play(SoundFx.Kind.TICK) },
            parts = parts,
            camera = camera,
            skinColor = settings.skinColor,
            pressed = pressed,
            readAloud = readAloudOn,
            onToggleReadAloud = toggleReadAloud,
            onNextSkin = { settings.nextSkinTone(); sfx.play(SoundFx.Kind.POP) },
            onOpenSettings = { gateFor = GATE_SETTINGS },
            onPartTap = { id ->
                pressed = id
                sfx.play(SoundFx.Kind.BOING)
                scope.launch {
                    delay(200)
                    selectedName = id.name
                }
            },
            viewerActive = selected == null,
            modifier = Modifier.safeDrawingPadding(),
        )
        AnimatedVisibility(
            visible = selected != null,
            enter = fadeIn(tween(220)) + scaleIn(tween(260), initialScale = 0.88f),
            exit = fadeOut(tween(160)) + scaleOut(tween(200), targetScale = 0.92f),
        ) {
            lastShown?.let { id ->
                ExplainScreen(
                    info = PartCatalog[id],
                    speaker = speaker,
                    readAloud = readAloudOn,
                    onToggleReadAloud = toggleReadAloud,
                    onBack = { selectedName = null; pressed = null },
                    sfx = sfx,
                    modifier = Modifier.safeDrawingPadding(),
                )
            }
        }
        AnimatedVisibility(
            visible = showSettings,
            enter = fadeIn(tween(200)) + scaleIn(tween(240), initialScale = 0.92f),
            exit = fadeOut(tween(140)),
        ) {
            SettingsScreen(
                languageFlag = if (settings.languageTag == null) "\uD83C\uDF10" else language.flag,
                languageName = if (settings.languageTag == null) stringResource(R.string.language_auto) else language.nativeName,
                readAloud = readAloudOn,
                voiceMissing = speaker.state == VoiceState.MissingVoice,
                soundOn = settings.soundOn,
                onReadAloud = { on -> if (on && speaker.state == VoiceState.MissingVoice) voiceDialog = true else settings.updateReadAloud(on) },
                onSound = settings::updateSound,
                onOpenLanguage = { showLanguages = true },
                onGetVoice = { voiceDialog = true },
                onBack = { showSettings = false },
                modifier = Modifier.safeDrawingPadding(),
            )
        }
        AnimatedVisibility(
            visible = showLanguages,
            enter = fadeIn(tween(200)) + scaleIn(tween(240), initialScale = 0.92f),
            exit = fadeOut(tween(140)),
        ) {
            LanguageScreen(
                selected = AppLanguage.fromTag(settings.languageTag),
                onPick = { picked ->
                    showLanguages = false
                    showSettings = false
                    if (picked?.tag != settings.languageTag) {
                        settings.updateLanguage(picked?.tag)
                        context.findActivity()?.recreate()
                    }
                },
                onBack = { showLanguages = false },
                modifier = Modifier.safeDrawingPadding(),
            )
        }
        if (gateFor != null) {
            ParentGate(
                onPass = {
                    val target = gateFor
                    gateFor = null
                    if (target == GATE_VOICE) voiceDialog = true else showSettings = true
                },
                onClose = { gateFor = null },
                modifier = Modifier.safeDrawingPadding(),
            )
        }
    }
}

private const val GATE_SETTINGS = "settings"
private const val GATE_VOICE = "voice"

private fun Context.findActivity(): Activity? {
    var c: Context? = this
    while (c is ContextWrapper) {
        if (c is Activity) return c
        c = c.baseContext
    }
    return null
}
