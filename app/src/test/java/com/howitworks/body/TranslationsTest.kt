package com.howitworks.body

import com.howitworks.body.i18n.AppLanguage
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import java.io.File
import java.util.Locale

/** Guards the translations: every language has every string, with the same placeholders, and is really translated. */
class TranslationsTest {
    private val res = File("src/main/res")

    private fun strings(dir: String): Map<String, String> {
        val text = File(res, "$dir/strings.xml").readText()
        return Regex("""<string name="([a-z0-9_]+)"[^>]*>(.*?)</string>""", RegexOption.DOT_MATCHES_ALL)
            .findAll(text).associate { it.groupValues[1] to it.groupValues[2] }
    }

    private val english = strings("values")
    private val placeholder = Regex("""%\d\$[sd]""")

    @Test
    fun everyLanguageHasAResourceFolderAndTheLocaleConfigListsIt() {
        val config = File(res, "xml/locales_config.xml").readText()
        for (lang in AppLanguage.entries) {
            if (lang != AppLanguage.ENGLISH) assertTrue("values-${lang.tag}", File(res, "values-${lang.tag}/strings.xml").exists())
            assertTrue("locales_config lists ${lang.tag}", config.contains("""android:name="${lang.tag}""""))
        }
    }

    @Test
    fun everyLanguageTranslatesEveryString() {
        for (lang in AppLanguage.entries.filter { it != AppLanguage.ENGLISH }) {
            val t = strings("values-${lang.tag}")
            assertEquals("${lang.tag}: keys", english.keys, t.keys)
            for ((key, value) in t) {
                assertTrue("${lang.tag}/$key is empty", value.isNotBlank())
                assertEquals(
                    "${lang.tag}/$key placeholders",
                    placeholder.findAll(english.getValue(key)).map { it.value }.sorted().toList(),
                    placeholder.findAll(value).map { it.value }.sorted().toList(),
                )
            }
        }
    }

    @Test
    fun captionsAndFactsAreActuallyTranslated() {
        val content = english.keys.filter { Regex("""^[a-z_]+_(1|2|3|fact)$""").matches(it) }
        assertEquals(18 * 4, content.size)
        for (lang in AppLanguage.entries.filter { it != AppLanguage.ENGLISH }) {
            val t = strings("values-${lang.tag}")
            content.forEach { assertTrue("${lang.tag}/$it still English", t.getValue(it) != english.getValue(it)) }
        }
    }

    @Test
    fun captionsStayShortForSmallChildren() {
        for (lang in AppLanguage.entries) {
            val t = if (lang == AppLanguage.ENGLISH) english else strings("values-${lang.tag}")
            t.filterKeys { Regex("""^[a-z_]+_(1|2|3)$""").matches(it) }.forEach { (k, v) ->
                assertTrue("${lang.tag}/$k is ${v.length} characters", v.length <= 90)
            }
        }
    }

    @Test
    fun languageLookup() {
        assertEquals(AppLanguage.SPANISH, AppLanguage.resolve(Locale("es", "MX")))
        assertEquals(AppLanguage.CHINESE, AppLanguage.resolve(Locale.TRADITIONAL_CHINESE))
        assertEquals(AppLanguage.ENGLISH, AppLanguage.resolve(Locale("sv")))
        assertEquals(AppLanguage.ARABIC, AppLanguage.fromTag("ar"))
        assertTrue(AppLanguage.ARABIC.rtl && AppLanguage.entries.count { it.rtl } == 1)
        assertEquals(AppLanguage.entries.size, AppLanguage.entries.map { it.tag }.toSet().size)
    }
}
