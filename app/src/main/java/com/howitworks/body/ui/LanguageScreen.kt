package com.howitworks.body.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.howitworks.body.R
import com.howitworks.body.i18n.AppLanguage

/**
 * Full-screen, kid-friendly language picker: one big flag button per language, each labelled in its own
 * language, plus an "Auto" button that follows the phone's language ([selected] == null).
 */
@Composable
fun LanguageScreen(
    selected: AppLanguage?,
    onPick: (AppLanguage?) -> Unit,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val bg = Brush.verticalGradient(listOf(Brand.SkyTop, Brand.SkyMid, Brand.SkyBottom))
    BoxWithConstraints(modifier.fillMaxSize().background(bg).pointerInput(Unit) { detectTapGestures { } }) {
        val columns = if (maxWidth > 560.dp) 4 else 2
        Column(Modifier.fillMaxSize().padding(horizontal = 14.dp, vertical = 8.dp)) {
            Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                RoundButton(stringResource(R.string.cd_close), onBack, size = 64.dp) { BackArrowIcon() }
                Text(
                    stringResource(R.string.language_title),
                    Modifier.weight(1f).padding(horizontal = 12.dp),
                    fontSize = 28.sp,
                    fontWeight = FontWeight.ExtraBold,
                    color = Brand.Pink,
                    textAlign = TextAlign.Center,
                    lineHeight = 32.sp,
                )
                Box(Modifier.padding(horizontal = 32.dp))
            }
            Column(
                Modifier.weight(1f).fillMaxWidth().verticalScroll(rememberScrollState()).padding(top = 8.dp, bottom = 12.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                val items: List<AppLanguage?> = listOf(null) + AppLanguage.entries
                items.chunked(columns).forEach { row ->
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        row.forEach { lang ->
                            LanguageButton(lang, lang == selected, { onPick(lang) }, Modifier.weight(1f))
                        }
                        repeat(columns - row.size) { Box(Modifier.weight(1f)) }
                    }
                }
            }
        }
    }
}

@Composable
private fun LanguageButton(language: AppLanguage?, selected: Boolean, onClick: () -> Unit, modifier: Modifier) {
    val label = language?.nativeName ?: stringResource(R.string.language_auto)
    val flag = language?.flag ?: "\uD83D\uDCF1"
    val shape = RoundedCornerShape(28.dp)
    val color = if (language == null) Brand.Teal else Brand.Violet
    Column(
        modifier
            .heightIn(min = 96.dp)
            .shadow(if (selected) 2.dp else 6.dp, shape)
            .clip(shape)
            .background(if (selected) color else Color.White)
            .border(3.dp, color, shape)
            .semantics { contentDescription = label; role = Role.RadioButton; this.selected = selected }
            .clickable(onClick = onClick)
            .padding(8.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center,
    ) {
        Text(flag, fontSize = 40.sp)
        Text(
            label,
            fontSize = 20.sp,
            fontWeight = FontWeight.ExtraBold,
            color = if (selected) Color.White else Brand.Ink,
            textAlign = TextAlign.Center,
            maxLines = 2,
        )
    }
}
