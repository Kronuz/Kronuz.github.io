---
title: Fantástico Laberinto
label: Flab
tagline: A VESA labyrinth game for a first programming course
description: The 1998 Programming I final project that took months of demos to convince my professors I had written it, a 640x480 256-color DOS game in one 3,189-line C file.
tech: [C, DOS, VESA]
status: completed
seriesOrder: 3
---

*Fantástico Laberinto* ("Fantastic Labyrinth", Flab on the old site) was my final project for Programming I in
1998, my first year at the Instituto Tecnológico de Morelia. The assignment expected a
program. I handed in a game, with a title screen, a pencil-sketch menu, mouse and keyboard
control, combat, save and load, and a user manual nobody had asked for. I made the artwork together with Cesar Romero, my friend from high school. It was far enough past
the curriculum that it took months of demos before a few professors accepted I had written it. It was
also my first shot at a real game, simple as it is, and it was hard for me: I finished it over a
lot of long nights.

![Playing it in DOSBox today: the armored hero in a clearing of the forest, three silvery creatures around him, and the energy bar on the left.](/img/projects/early-work/flab-gameplay.png)

The manual tells the story. On **Tuuron**, a small planet with three moons, life depends on a
stone of power fed by four elemental gems. A false wizard named **Hantrox** pried them loose
for more wishes than he deserved, found each gem cursed in its own way (one grew to 35 kilos,
one melted through his fingers, one burned, one vanished), and spellbound the labyrinth's
inhabitants into guardians. You have three years left to put the gems back.

![The title screen: "Fantastico Laberinto" (Fantastic Labyrinth) in green stone letters over a castle on a rocky peak, signed GMBSoft 1998.](/img/projects/early-work/flab-title.png)

![The main menu backdrop: pencil sketches of a horned warrior and a winged knight over a reaching hand, on sepia paper.](/img/projects/early-work/flab-menu.png)

Under the art it is one C file of **3,189 lines**. It drives the video card directly: VESA
mode `101h`, 640 by 480 in 256 colors, which in real mode means switching 64K banks of video
memory by hand, five of them per screen. It replaces the keyboard (`INT 9`) and clock
(`INT 1Ch`) interrupt handlers with its own, fades palettes through the VGA DAC, and stores
its art as raw 640x480 dumps with the palette appended.

It has no sound, and the 2002 project page says why: the 640K of real-mode memory was gone,
eaten by the graphics. The fix had been in front of me all along: every time I started *Doom* I saw the DOS/4GW
banner. The day I realized what it meant, that id had built *Doom* with Watcom C and a DOS
extender, I was thrilled, and a little stung, because I had paid for that 640K ceiling in this
game and nearly everything else I had written. From then on I wanted Watcom everywhere, which
is why [Emu6802](/projects/early-work/emu6802/) runs on it. It came a little late: most of
my school projects were done by then, and Watcom itself was on its way out.

The manual's troubleshooting section ends with my favorite FAQ entry. *Problem: I cannot
finish the game. Answer: You are not trying hard enough. Solution: Play Fantástico Laberinto
longer.*

Downloads: [the game with its source](/files/early-work/flab.zip) and
[the user manual](/files/early-work/flab-manual.doc) (in Spanish).

Source and history on GitHub: [Kronuz/Flab](https://github.com/Kronuz/Flab), including the one-instruction fix that lets it start in DOSBox.
