package com.howitworks.body.ui

import android.content.Context
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue

/** The only things the app remembers, stored privately on the device. */
class Settings(context: Context) {
    private val prefs = context.applicationContext.getSharedPreferences("how_it_works_prefs", Context.MODE_PRIVATE)

    var readAloud by mutableStateOf(prefs.getBoolean(KEY_READ_ALOUD, true))
        private set
    var skinToneIndex by mutableIntStateOf(prefs.getInt(KEY_SKIN, 1).coerceIn(0, SKIN_TONES.lastIndex))
        private set

    var soundOn by mutableStateOf(prefs.getBoolean(KEY_SOUND, true))
        private set

    fun updateSound(value: Boolean) {
        soundOn = value
        prefs.edit().putBoolean(KEY_SOUND, value).apply()
    }

    /** Language tag the child picked in the app, or null to follow the device language. */
    var languageTag: String? by mutableStateOf(prefs.getString(KEY_LANGUAGE, null))
        private set

    fun updateLanguage(tag: String?) {
        languageTag = tag
        prefs.edit().apply { if (tag == null) remove(KEY_LANGUAGE) else putString(KEY_LANGUAGE, tag) }.commit()
    }

    fun toggleReadAloud() {
        readAloud = !readAloud
        prefs.edit().putBoolean(KEY_READ_ALOUD, readAloud).apply()
    }

    fun updateReadAloud(value: Boolean) {
        if (readAloud == value) return
        readAloud = value
        prefs.edit().putBoolean(KEY_READ_ALOUD, value).apply()
    }

    fun nextSkinTone() {
        skinToneIndex = (skinToneIndex + 1) % SKIN_TONES.size
        prefs.edit().putInt(KEY_SKIN, skinToneIndex).apply()
    }

    val skinColor: Int get() = SKIN_TONES[skinToneIndex]

    companion object {
        private const val KEY_READ_ALOUD = "read_aloud"
        private const val KEY_SKIN = "skin_tone"
        private const val KEY_LANGUAGE = "language"
        private const val KEY_SOUND = "sound"

        fun savedLanguage(context: Context): String? =
            context.applicationContext.getSharedPreferences("how_it_works_prefs", Context.MODE_PRIVATE).getString(KEY_LANGUAGE, null)
        val SKIN_TONES = intArrayOf(
            0xFFFFDDBE.toInt(), 0xFFFFCBA4.toInt(), 0xFFE8B48A.toInt(),
            0xFFC68642.toInt(), 0xFF8D5524.toInt(), 0xFF5C3A21.toInt(),
        )
    }
}
