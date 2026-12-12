package com.howitworks.body.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import com.howitworks.body.R

/** Shown when read-aloud is wanted but this phone has no offline voice for the chosen language. */
@Composable
fun MissingVoiceDialog(languageName: String, onGetVoice: () -> Unit, onDismiss: () -> Unit) {
    Dialog(onDismissRequest = onDismiss) {
        val shape = RoundedCornerShape(32.dp)
        Column(
            Modifier
                .fillMaxWidth()
                .clip(shape)
                .background(Color.White)
                .border(4.dp, Brand.Sun, shape)
                .padding(20.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            Text("\uD83D\uDDE3\uFE0F", fontSize = 48.sp)
            Text(languageName, fontSize = 22.sp, fontWeight = FontWeight.ExtraBold, color = Brand.Violet)
            Text(
                stringResource(R.string.tts_no_voice),
                fontSize = 20.sp,
                fontWeight = FontWeight.Bold,
                color = Brand.Ink,
                textAlign = TextAlign.Center,
            )
            DialogButton(stringResource(R.string.tts_get_voice), Brand.Teal, Color.White, onGetVoice)
            DialogButton(stringResource(R.string.not_now), Color(0xFFEFEFF5), Brand.Ink, onDismiss)
        }
    }
}

@Composable
private fun DialogButton(text: String, background: Color, textColor: Color, onClick: () -> Unit) {
    Box(
        Modifier
            .fillMaxWidth()
            .heightIn(min = 60.dp)
            .clip(RoundedCornerShape(30.dp))
            .background(background)
            .semantics { role = Role.Button }
            .clickable(onClick = onClick)
            .padding(horizontal = 16.dp, vertical = 10.dp),
        contentAlignment = Alignment.Center,
    ) {
        Text(text, fontSize = 20.sp, fontWeight = FontWeight.ExtraBold, color = textColor, textAlign = TextAlign.Center)
    }
}
