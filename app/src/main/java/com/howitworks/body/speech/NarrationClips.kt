package com.howitworks.body.speech

import android.content.Context
import android.content.res.AssetManager
import android.media.AudioAttributes
import android.media.MediaPlayer
import java.security.MessageDigest
import java.util.Locale

/**
 * The pre-recorded narrator: one short Ogg Opus clip per caption, fact and cheer, in `assets/narration/<language>/`.
 *
 * A clip is found by the text it says, not by a resource name: the file name is [clipId] of the exact string the
 * screen shows. If a caption is edited and its clip has not been regenerated yet, the text no longer matches any
 * clip and the app quietly falls back to the phone's text-to-speech for that line.
 */
class NarrationClips private constructor(private val language: String, private val available: Set<String>) {
    /** True when this language has any bundled narration at all. */
    val isAvailable: Boolean get() = available.isNotEmpty()

    /** Asset path of the clip that says [text], or null if there is none. */
    fun pathFor(text: String): String? =
        clipId(text).takeIf { it in available }?.let { "$DIR/$language/$it.ogg" }

    companion object {
        const val DIR = "narration"

        /** Tests switch the bundled narration off to exercise the text-to-speech fallback. */
        @Volatile
        internal var enabled = true

        /** First 10 hex digits of the SHA-1 of the trimmed UTF-8 text. `tools/narration/narration_text.py` computes the same id. */
        fun clipId(text: String): String =
            MessageDigest.getInstance("SHA-1").digest(text.trim().toByteArray(Charsets.UTF_8))
                .joinToString("") { "%02x".format(it) }.take(10)

        fun load(context: Context, locale: Locale): NarrationClips {
            val language = locale.language
            if (!enabled) return NarrationClips(language, emptySet())
            val names = runCatching { context.assets.list("$DIR/$language") }.getOrNull().orEmpty()
            return NarrationClips(language, names.filter { it.endsWith(".ogg") }.map { it.removeSuffix(".ogg") }.toSet())
        }
    }
}

/** Plays one or more bundled clips back to back. Everything stays on the device. */
internal class ClipPlayer(private val assets: AssetManager, private val onSpeaking: (Boolean) -> Unit) {
    private var player: MediaPlayer? = null
    private var generation = 0

    /** Starts [paths] in order, replacing whatever is playing. Returns false if the first clip could not be started. */
    fun play(paths: List<String>): Boolean {
        stop()
        if (paths.isEmpty()) return false
        val mine = ++generation
        return startNext(paths, 0, mine)
    }

    private fun startNext(paths: List<String>, index: Int, mine: Int): Boolean {
        if (index >= paths.size || mine != generation) {
            if (mine == generation) { release(); onSpeaking(false) }
            return true
        }
        val mp = MediaPlayer()
        try {
            assets.openFd(paths[index]).use { fd -> mp.setDataSource(fd.fileDescriptor, fd.startOffset, fd.length) }
            mp.setAudioAttributes(
                AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build(),
            )
            mp.setOnCompletionListener { done ->
                done.release()
                if (player === done) player = null
                startNext(paths, index + 1, mine)
            }
            mp.setOnErrorListener { bad, _, _ ->
                bad.release()
                if (player === bad) player = null
                if (mine == generation) onSpeaking(false)
                true
            }
            mp.prepare()
            player = mp
            mp.start()
            onSpeaking(true)
            return true
        } catch (_: Exception) {
            runCatching { mp.release() }
            if (index == 0 && mine == generation) onSpeaking(false)
            return index > 0
        }
    }

    fun stop() {
        generation++
        release()
        onSpeaking(false)
    }

    private fun release() {
        player?.let { runCatching { it.stop() }; runCatching { it.release() } }
        player = null
    }
}
