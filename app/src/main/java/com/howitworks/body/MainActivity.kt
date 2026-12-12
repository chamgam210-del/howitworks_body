package com.howitworks.body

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
import com.howitworks.body.speech.Speaker
import com.howitworks.body.ui.ExplainScreen
import com.howitworks.body.ui.HomeScreen
import com.howitworks.body.ui.HowItWorksTheme
import com.howitworks.body.ui.Settings
import com.howitworks.body.ui.ViewerCamera
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

class MainActivity : ComponentActivity() {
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
    val speaker = remember { Speaker(context) }
    DisposableEffect(Unit) { onDispose { speaker.shutdown() } }

    val parts by produceState<List<Part3D>?>(null) { value = withContext(Dispatchers.Default) { BodyModel.build() } }
    val camera = remember { ViewerCamera() }
    val scope = rememberCoroutineScope()

    var layerName by rememberSaveable { mutableStateOf(Layer.BODY.name) }
    var selectedName by rememberSaveable { mutableStateOf(initialPart?.name) }
    var pressed by remember { mutableStateOf<PartId?>(null) }
    var lastShown by remember { mutableStateOf(selectedName?.let { PartId.valueOf(it) }) }
    val selected = selectedName?.let { PartId.valueOf(it) }
    if (selected != null) lastShown = selected

    BackHandler(enabled = selected != null) { selectedName = null; pressed = null }

    LaunchedEffect(selected) { if (selected == null) speaker.stop() }

    Box(Modifier.fillMaxSize()) {
        HomeScreen(
            layer = Layer.valueOf(layerName),
            onLayerChange = { layerName = it.name },
            parts = parts,
            camera = camera,
            skinColor = settings.skinColor,
            pressed = pressed,
            readAloud = settings.readAloud,
            onToggleReadAloud = {
                settings.toggleReadAloud()
                if (!settings.readAloud) speaker.stop()
            },
            onNextSkin = settings::nextSkinTone,
            onPartTap = { id ->
                pressed = id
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
                    readAloud = settings.readAloud,
                    onReadAloudChange = { settings.updateReadAloud(it) },
                    onBack = { selectedName = null; pressed = null },
                    modifier = Modifier.safeDrawingPadding(),
                )
            }
        }
    }
}
