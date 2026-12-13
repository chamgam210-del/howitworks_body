package com.howitworks.body.ui

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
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
import kotlin.random.Random

/**
 * A "grown-ups only" check in front of the settings: a times-table question that needs the number pad and
 * more arithmetic than a young child can do. (It deliberately does not rely on reading or on holding a button.)
 */
@Composable
fun ParentGate(onPass: () -> Unit, onClose: () -> Unit, modifier: Modifier = Modifier, random: Random = Random.Default) {
    var round by rememberSaveable { mutableIntStateOf(0) }
    val (a, b) = remember(round) { (6 + random.nextInt(4)) to (6 + random.nextInt(4)) }
    val answer = (a * b).toString()
    var typed by remember(round) { mutableStateOf("") }
    var wrong by rememberSaveable { mutableStateOf(false) }

    fun press(d: String) {
        if (typed.length >= answer.length) return
        typed += d
        wrong = false
        if (typed.length == answer.length) {
            if (typed == answer) onPass() else { round++; wrong = true }
        }
    }

    BoxWithConstraints(modifier.fillMaxSize().background(Color(0xCC2B2D42)).clickable(enabled = false) {}, contentAlignment = Alignment.Center) {
        val wide = maxWidth > maxHeight
        val card = Modifier.widthIn(max = if (wide) 640.dp else 380.dp).padding(14.dp).shadow(12.dp, RoundedCornerShape(32.dp)).clip(RoundedCornerShape(32.dp)).background(Color.White).padding(18.dp)
        val question: @Composable (Modifier) -> Unit = { mod ->
            Column(mod, horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(8.dp)) {
                LockIcon(Brand.Violet, Modifier.size(44.dp))
                Text(stringResource(R.string.gate_title), fontSize = 24.sp, fontWeight = FontWeight.ExtraBold, color = Brand.Violet, textAlign = TextAlign.Center)
                Text(stringResource(R.string.gate_question, a, b), fontSize = 28.sp, fontWeight = FontWeight.ExtraBold, color = Brand.Ink, textAlign = TextAlign.Center)
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    for (i in 0 until answer.length) {
                        Box(
                            Modifier.size(width = 52.dp, height = 60.dp).clip(RoundedCornerShape(16.dp)).background(Brand.SkyTop.copy(alpha = 0.35f)).border(2.dp, Brand.Violet, RoundedCornerShape(16.dp)),
                            contentAlignment = Alignment.Center,
                        ) { Text(typed.getOrNull(i)?.toString() ?: "", fontSize = 30.sp, fontWeight = FontWeight.ExtraBold, color = Brand.Ink) }
                    }
                }
                Text(if (wrong) stringResource(R.string.gate_wrong) else "", fontSize = 16.sp, fontWeight = FontWeight.Bold, color = Brand.Pink, modifier = Modifier.height(22.dp))
            }
        }
        val pad: @Composable (Modifier) -> Unit = { mod ->
            Column(mod, verticalArrangement = Arrangement.spacedBy(8.dp)) {
                for (row in listOf(listOf("1", "2", "3"), listOf("4", "5", "6"), listOf("7", "8", "9"))) {
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) { row.forEach { Key(it, Modifier.weight(1f)) { press(it) } } }
                }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Key("\u232B", Modifier.weight(1f), stringResource(R.string.cd_gate_delete)) { typed = typed.dropLast(1); wrong = false }
                    Key("0", Modifier.weight(1f)) { press("0") }
                    Key("\u2715", Modifier.weight(1f), stringResource(R.string.cd_gate_close), Brand.Pink.copy(alpha = 0.25f)) { onClose() }
                }
            }
        }
        if (wide) {
            Row(card, horizontalArrangement = Arrangement.spacedBy(18.dp), verticalAlignment = Alignment.CenterVertically) {
                question(Modifier.weight(1f))
                pad(Modifier.weight(1f))
            }
        } else {
            Column(card, horizontalAlignment = Alignment.CenterHorizontally) {
                question(Modifier.fillMaxWidth())
                Spacer(Modifier.height(10.dp))
                pad(Modifier.fillMaxWidth())
            }
        }
    }
}

@Composable
private fun Key(label: String, modifier: Modifier, description: String = label, color: Color = Color(0xFFF1F0FF), onClick: () -> Unit) {
    Box(
        modifier
            .height(60.dp)
            .clip(RoundedCornerShape(18.dp))
            .background(color)
            .border(BorderStroke(2.dp, Color(0x226C5CE7)), RoundedCornerShape(18.dp))
            .semantics { contentDescription = description; role = Role.Button }
            .clickable(onClick = onClick),
        contentAlignment = Alignment.Center,
    ) { Text(label, fontSize = 28.sp, fontWeight = FontWeight.ExtraBold, color = Brand.Ink) }
}
