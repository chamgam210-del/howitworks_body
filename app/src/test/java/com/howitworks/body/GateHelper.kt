package com.howitworks.body

import androidx.compose.ui.test.junit4.ComposeTestRule
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.performClick
import org.junit.Assert.fail

/** Solves whatever times-table question the parent gate shows right now, using the keypad like a grown-up would. */
internal fun ComposeTestRule.solveParentGate(question: (Int, Int) -> String, settle: () -> Unit) {
    for (a in 6..9) for (b in 6..9) {
        if (onAllNodesWithText(question(a, b)).fetchSemanticsNodes().isNotEmpty()) {
            (a * b).toString().forEach { onNodeWithContentDescription(it.toString()).performClick() }
            settle()
            return
        }
    }
    fail("The parent gate question was not on screen")
}
