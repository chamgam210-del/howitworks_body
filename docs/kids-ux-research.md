# Kids UX research and what we changed

The app is for children of about 3 to 11. Before redesigning the navigation we read published guidance on how children use touch screens. This page lists what we found, the sources, and what each finding changed in the app.

## What the research says

| # | Finding | Source |
| --- | --- | --- |
| 1 | Young children (about 3 to 5) cannot read, so a UI that depends on labels fails them. Icons and pictures must carry the meaning, and the text is only a support. Older kids (6 to 11) read but still skim; long text is ignored. | NN/g, [Children's UX: Usability Issues in Designing for Young People](https://www.nngroup.com/articles/childrens-websites-usability-issues/); NN/g, [Designing for Kids: Cognitive Considerations](https://www.nngroup.com/articles/kids-cognition/) |
| 2 | Small fingers and immature motor control cause many missed taps and accidental touches. Targets should be large (NN/g suggests about 2 cm x 2 cm for young children), with space between them, and a miss should never be punished. | NN/g, [Design for Kids Based on Their Stage of Physical Development](https://www.nngroup.com/articles/children-ux-physical-development/); NN/g, [Touch Targets on Touchscreens](https://www.nngroup.com/articles/touch-target-size/) |
| 3 | Android's own minimum is 48 dp x 48 dp for any touch target. | [Android accessibility help: touch target size](https://support.google.com/accessibility/android/answer/7101858); [Material accessibility](https://m1.material.io/usability/accessibility.html) |
| 4 | Kids get lost in deep menus and scrolling pages, and often cannot find the way back. Keep navigation shallow, avoid redundant paths, and make Back / Home large and always visible. | NN/g, Children's UX (above) |
| 5 | Kids rely on real-world metaphors and on seeing things move. Gestures they were not shown (long press, edge swipes, pinch) are rarely discovered. Visible buttons beat hidden gestures. | NN/g, Cognitive Considerations (above) |
| 6 | Kids love animation and sound, but unexpected motion or sound that they cannot control is stressful. Give them play / pause / replay. | NN/g, Children's UX (above) |
| 7 | Anything leading outside the child experience (settings, links, purchases, data) must be behind a gate that only an adult can pass. A "hold for 3 seconds" gate is too easy; a maths question aimed at an adult-level task is the commonly recommended pattern. | [Apple App Review Guidelines 1.3 and 5.1.4](https://developer.apple.com/app-store/review/guidelines/#kids-category); Apple, [Developer: kids](https://developer.apple.com/kids/); [Google Play Families Policies](https://support.google.com/googleplay/android-developer/answer/9893335) |
| 8 | Families apps must not show ads that are not child-appropriate, must not collect personal data without strict rules, and should be clear about what is for adults. | Google Play Families Policies (above) |

## What we changed in the app

| Problem in the first version | Change |
| --- | --- |
| The only way to open a part was to find and tap a small sparkle on the 3D model. Misses were silent. | A **picture strip** of big part icons (74 dp tiles, a coloured border per layer) under the model opens any part with one tap. The sparkles still work, and the snap radius for a tap on the model grew from 34 to 52 dp. |
| Rotating relied on a hidden drag gesture. | Two big **turn buttons** (68 dp) on the left and right of the body, plus a **home / reset-view** button. Dragging still works but is no longer the only way. |
| A hint bubble and long sentences on the home screen. | Removed. The home screen has only the title, four big layer buttons with a picture and a one-word label, and icon buttons. |
| A small close button on the explanation screen. | A **big yellow home button** (68 dp) at the top left, always visible, plus the Android Back gesture. |
| Three tiny step dots were the only way to move in time. | Step dots are 52 dp touch targets, and there are **previous, pause/play, replay and next** buttons (64 to 80 dp). Everything loops, and the child can stop, repeat or step at any time. |
| Language, voice installer and sound options were reachable by any child, and a dialog popped up unprompted when a voice was missing. | A **gear** button opens a **parent gate** (a times-table question, for example "What is 9 x 7?", with a big number pad and a close button). Settings, the language picker and the voice installer are only behind this gate. Nothing pops up on its own any more. |
| Switches in settings were 32 dp tall. | Whole rows are toggles (72 dp tall). A unit test checks that every button on the home, explanation and settings screens is at least 48 dp. |
| Emoji icons risk showing as empty boxes on older Android. | All app icons are drawn in code. Only the four layer buttons and the "Did you know?" lamp use emoji, which exist on Android 10 and later. |

## How the gate works

* Two numbers from 6 to 9 are multiplied (answer 36 to 81), so a 3 to 7 year old cannot guess it and an older child needs a moment.
* A wrong answer shows a friendly message and a **new** question, so brute-forcing one question does not help.
* Closing the gate (the X) never changes anything.

## Limits of this work

* No children took part in testing. The redesign follows the guidance above and was checked with automated UI tests and screenshots, not with real kids. A short test with a few children of each age band is the next step.
* The gate difficulty (times tables from 6 to 9) is a judgement call. Parents of children who already know their tables may want a harder one.
* Everything was verified on the JVM with Robolectric, not on a device.
