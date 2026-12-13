package com.howitworks.body.ui

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp

object Brand {
    val Ink = Color(0xFF2B2D42)
    val SkyTop = Color(0xFF9EE0FF)
    val SkyMid = Color(0xFFD9F4FF)
    val SkyBottom = Color(0xFFFFF4CF)
    val Sun = Color(0xFFFFC93C)
    val Pink = Color(0xFFFF5C8A)
    val Violet = Color(0xFF7C6CF2)
    val Teal = Color(0xFF19B5A5)
    val Orange = Color(0xFFFF9A3C)
}

private val colors = lightColorScheme(
    primary = Brand.Orange,
    secondary = Brand.Violet,
    tertiary = Brand.Teal,
    background = Brand.SkyMid,
    surface = Color.White,
    onSurface = Brand.Ink,
    onBackground = Brand.Ink,
)

private val rounded = FontFamily.SansSerif
private val typography = Typography(
    titleLarge = TextStyle(fontFamily = rounded, fontWeight = FontWeight.ExtraBold, fontSize = 32.sp, lineHeight = 36.sp),
    titleMedium = TextStyle(fontFamily = rounded, fontWeight = FontWeight.ExtraBold, fontSize = 20.sp),
    bodyLarge = TextStyle(fontFamily = rounded, fontWeight = FontWeight.Bold, fontSize = 24.sp, lineHeight = 31.sp),
    labelLarge = TextStyle(fontFamily = rounded, fontWeight = FontWeight.ExtraBold, fontSize = 16.sp),
)

/** The app is deliberately always bright and cheerful, so there is no dark theme. */
@Composable
fun HowItWorksTheme(content: @Composable () -> Unit) {
    MaterialTheme(colorScheme = colors, typography = typography, content = content)
}

/** Balanced, phrase-aware line breaking so short captions wrap evenly (and Japanese breaks between phrases, not mid-word). */
val KidLineBreak = androidx.compose.ui.text.style.LineBreak(
    strategy = androidx.compose.ui.text.style.LineBreak.Strategy.Balanced,
    strictness = androidx.compose.ui.text.style.LineBreak.Strictness.Normal,
    wordBreak = androidx.compose.ui.text.style.LineBreak.WordBreak.Phrase,
)
