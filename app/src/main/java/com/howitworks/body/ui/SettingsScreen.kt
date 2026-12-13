package com.howitworks.body.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.selection.toggleable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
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

/** Grown-up settings: language, read aloud (and its voice), fun sounds. Only reachable through the parent gate. */
@Composable
fun SettingsScreen(
    languageFlag: String,
    languageName: String,
    readAloud: Boolean,
    voiceMissing: Boolean,
    soundOn: Boolean,
    onReadAloud: (Boolean) -> Unit,
    onSound: (Boolean) -> Unit,
    onOpenLanguage: () -> Unit,
    onGetVoice: () -> Unit,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val languageDescription = stringResource(R.string.cd_language)
    Box(modifier.fillMaxSize().background(Brush.verticalGradient(listOf(Brand.SkyTop, Color.White)))) {
        Column(Modifier.fillMaxSize().padding(14.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                RoundButton(stringResource(R.string.cd_home), onBack, size = 68.dp) { HomeIcon() }
                Text(
                    stringResource(R.string.settings_title),
                    Modifier.weight(1f).padding(horizontal = 12.dp),
                    fontSize = 30.sp, fontWeight = FontWeight.ExtraBold, color = Brand.Violet, textAlign = TextAlign.Center,
                )
                Spacer(Modifier.size(68.dp))
            }
            Column(
                Modifier.weight(1f).widthIn(max = 560.dp).verticalScroll(rememberScrollState()).padding(top = 14.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                SettingRow(
                    title = stringResource(R.string.settings_language),
                    modifier = Modifier.clickable(onClick = onOpenLanguage).semantics { role = Role.Button; contentDescription = languageDescription },
                    leading = { Text(languageFlag, fontSize = 32.sp) },
                ) { Text(languageName, fontSize = 20.sp, fontWeight = FontWeight.ExtraBold, color = Brand.Violet) }
                SettingRow(
                    title = stringResource(R.string.settings_read_aloud),
                    modifier = Modifier.toggleable(readAloud, role = Role.Switch, onValueChange = onReadAloud),
                    leading = { SpeakerIcon(readAloud, Brand.Violet, Modifier.size(34.dp)) },
                ) { Switch(readAloud, null) }
                if (voiceMissing) {
                    Box(
                        Modifier.fillMaxWidth().heightIn(min = 56.dp).clip(RoundedCornerShape(20.dp)).background(Brand.Sun).clickable(onClick = onGetVoice).padding(14.dp),
                        contentAlignment = Alignment.Center,
                    ) { Text(stringResource(R.string.tts_get_voice), fontSize = 20.sp, fontWeight = FontWeight.ExtraBold, color = Brand.Ink, textAlign = TextAlign.Center) }
                }
                SettingRow(
                    title = stringResource(R.string.settings_sounds),
                    modifier = Modifier.toggleable(soundOn, role = Role.Switch, onValueChange = onSound),
                    leading = { NoteIcon(soundOn, Brand.Violet, Modifier.size(34.dp)) },
                ) { Switch(soundOn, null) }
                Text(
                    stringResource(R.string.settings_privacy),
                    Modifier.fillMaxWidth().padding(top = 8.dp, bottom = 12.dp),
                    fontSize = 17.sp, lineHeight = 23.sp, fontWeight = FontWeight.Bold, color = Brand.Ink.copy(alpha = 0.75f), textAlign = TextAlign.Center,
                    style = androidx.compose.ui.text.TextStyle(lineBreak = KidLineBreak),
                )
            }
        }
    }
}

@Composable
private fun SettingRow(title: String, modifier: Modifier = Modifier, leading: @Composable () -> Unit, trailing: @Composable () -> Unit) {
    Row(
        modifier.fillMaxWidth().heightIn(min = 72.dp).shadow(4.dp, RoundedCornerShape(24.dp)).clip(RoundedCornerShape(24.dp)).background(Color.White).padding(horizontal = 16.dp, vertical = 8.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        leading()
        Text(title, Modifier.weight(1f), fontSize = 21.sp, fontWeight = FontWeight.ExtraBold, color = Brand.Ink)
        trailing()
    }
}
