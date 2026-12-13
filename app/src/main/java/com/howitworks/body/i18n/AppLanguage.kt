package com.howitworks.body.i18n

import android.content.Context
import android.content.res.Configuration
import java.util.Locale

/**
 * The languages the app is translated into. [tag] matches the `values-<tag>` resource folder,
 * [speechTag] is the voice we ask the text-to-speech engine for, [nativeName] is always shown in the
 * language itself so children (and parents) can find theirs.
 */
enum class AppLanguage(
    val tag: String,
    val speechTag: String,
    val nativeName: String,
    val flag: String,
    val rtl: Boolean = false,
    val cursive: Boolean = false,
) {
    ENGLISH("en", "en-US", "English", "\uD83C\uDDEC\uD83C\uDDE7"),
    SPANISH("es", "es-ES", "Espa\u00F1ol", "\uD83C\uDDEA\uD83C\uDDF8"),
    FRENCH("fr", "fr-FR", "Fran\u00E7ais", "\uD83C\uDDEB\uD83C\uDDF7"),
    GERMAN("de", "de-DE", "Deutsch", "\uD83C\uDDE9\uD83C\uDDEA"),
    PORTUGUESE("pt", "pt-BR", "Portugu\u00EAs", "\uD83C\uDDE7\uD83C\uDDF7"),
    ITALIAN("it", "it-IT", "Italiano", "\uD83C\uDDEE\uD83C\uDDF9"),
    ARABIC("ar", "ar", "\u0627\u0644\u0639\u0631\u0628\u064A\u0629", "\uD83C\uDDF8\uD83C\uDDE6", rtl = true, cursive = true),
    HINDI("hi", "hi-IN", "\u0939\u093F\u0928\u094D\u0926\u0940", "\uD83C\uDDEE\uD83C\uDDF3", cursive = true),
    CHINESE("zh", "zh-CN", "\u4E2D\u6587", "\uD83C\uDDE8\uD83C\uDDF3"),
    JAPANESE("ja", "ja-JP", "\u65E5\u672C\u8A9E", "\uD83C\uDDEF\uD83C\uDDF5"),
    KOREAN("ko", "ko-KR", "\uD55C\uAD6D\uC5B4", "\uD83C\uDDF0\uD83C\uDDF7"),
    RUSSIAN("ru", "ru-RU", "\u0420\u0443\u0441\u0441\u043A\u0438\u0439", "\uD83C\uDDF7\uD83C\uDDFA");

    val locale: Locale get() = Locale.forLanguageTag(tag)
    val speechLocale: Locale get() = Locale.forLanguageTag(speechTag)

    /** Scripts that must not get extra letter spacing (letters join up) and are written without capitals. */
    val usesLetterSpacing: Boolean get() = !cursive && this != CHINESE && this != JAPANESE && this != KOREAN

    companion object {
        fun fromTag(tag: String?): AppLanguage? = entries.firstOrNull { it.tag == tag }

        /** The language the UI is actually shown in for [locale]; unsupported device languages fall back to English. */
        fun resolve(locale: Locale): AppLanguage = entries.firstOrNull { it.tag == locale.language } ?: ENGLISH

        fun current(context: Context): AppLanguage = resolve(context.resources.configuration.primaryLocale())

        /** The voice locale to ask the speech engine for: the device's own region when it speaks this language. */
        fun speechLocaleFor(context: Context): Locale {
            val ui = context.resources.configuration.primaryLocale()
            val lang = resolve(ui)
            return if (ui.language == lang.tag && ui.country.isNotEmpty() && lang != CHINESE) ui else lang.speechLocale
        }

        /** Wraps [base] so every resource lookup uses the language the child picked (null means follow the device). */
        fun wrap(base: Context, tag: String?): Context {
            val lang = fromTag(tag) ?: return base
            val locale = lang.locale
            Locale.setDefault(locale)
            val config = Configuration(base.resources.configuration)
            config.setLocale(locale)
            config.setLayoutDirection(locale)
            return base.createConfigurationContext(config)
        }
    }
}

private fun Configuration.primaryLocale(): Locale = locales.get(0) ?: Locale.ENGLISH
