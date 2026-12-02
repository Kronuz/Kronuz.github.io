---
title: Electronic Ouija Board
label: Ouija
tagline: An "expert system" that reads your mind, with a little help
description: A DOS ouija board my cousin Victor Bravo and I wrote in 1991, in C, with a secret hidden-typing trick that let the person at the keyboard write the spirits' answers.
tech: [C, DOS, Borland C++]
status: completed
seriesOrder: 1
---

The first program I was ever proud of. My cousin **Victor Bravo** and I wrote it in 1991
(the oldest source files are dated July 4 of that year), in C with Borland's compiler, as an
improved version of an electronic ouija program that was going around at the time. That one
was called *Wizard*, and its only medium was named Liza. Ours had a cast of wandering souls,
better effects, and a red warning that the "OUIJA magick is nothing to fool with".

![The ouija board running: a red warning box, the Spiritual Answering's Virtual System banner, Latin incantations under an inverted pentagram, and the prompt "sonya, please respond to the following question".](/img/projects/early-work/ouija.png)

It asks you to repeat an incantation, a soul named Sonya (or another) takes over the computer,
and then you must ask, politely: *"Sonya, please respond to the following question"*. After a
dramatic search for souls with answers, the screen spells out a reply, and it is almost always
right.

The trick is in the politeness. Press `.` while typing that sentence and the program switches
to hidden typing: whatever you type is stored as the answer, while the screen keeps printing
*"Sonya, please respond to the following question"*, one letter per keystroke, as if you were
typing it. Press `.` again to switch back, then let your friend ask aloud. I wrote in 2002 that
"if you go too far and scare someone far beyond acceptable (and believe me, this is real easy
once you've got them) tell him about the trick". I stand by that advice.

The show starts before the first question. On launch the screen announces "System missing
or er...", sprays random characters to a scatter of beeps, and declares the system
possessed. And the program checks its own executable on every run: patch it, and it delivers
a rude goodbye and deletes itself. Two kids were very serious about protecting their
séance.

Downloads: [English and Spanish binaries](/files/early-work/ouija.zip) and the
[source of the Spanish version](/files/early-work/ouija_src.zip), rebuilt in 2002.

Source and history on GitHub: [Kronuz/Ouija](https://github.com/Kronuz/Ouija), with both sources side by side and a few typos fixed.
