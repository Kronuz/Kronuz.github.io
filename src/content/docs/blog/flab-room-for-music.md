---
title: "Room for Music"
subtitle: "Back inside the 640K labyrinth"
description: "I returned to Fantástico Laberinto, my first DOS game, to recover conventional memory, add AdLib music, and finish some of the things I left in 1998."
excerpt: "The room buffer in my first game weighed 300 kilobytes. I took it out, found room for music, and started playing the game again. That's when I noticed how many little things I still wanted to change."
date: 2026-12-06
authors: kronuz
series: "Opening Boxes"
seriesOrder: 4.5
project: early-work
tags:
  - opening-boxes
  - retrocomputing
  - games
---

My first game finally makes a sound. I wrote [Fantástico Laberinto](/projects/early-work/flab/)
in 1998 and left it silent because I had run out of conventional memory. When I wrote
[The 640K Labyrinth](/blog/the-640k-labyrinth/), I was still thinking about the DOS extender
that would have let me use more. This time I found 333,072 bytes inside the same 640K. Most
of them were pixels I already had the art to draw again.

![The hero begins in a forest clearing, with boots, a blue elixir, and a shield on the ground.](/img/blog/flab-room-for-music/start.png)

## The room I kept twice

In 1998 the game kept a second copy of the whole room in memory: the floor, walls, trees and
items, everything on the screen except the characters. A picture of 640 by 480 pixels, one byte
each, is 307,200 bytes, almost half of the 640K a DOS game gets. That copy is where most of my
memory went.

The copy did two jobs. The game drew characters straight on the screen, and on each step it put
back, from the copy, only the floor pixels the character no longer covered, so nothing blinked.
When a menu closed, it copied the whole room back to the screen. Reading pixels back from the copy
was much faster than drawing them again, because drawing was slow in that code: slow enough that
every room opened with *"Espere por favor... Dibujando cuarto..."* ("Please wait... drawing
room...").

Still, the copy held nothing the game couldn't make again. The map says which tile sits in each
of the room's 19 by 15 squares, and the art for every tile was already loaded. With a fast way to
draw one tile, the game can redraw any part of the room instead of keeping it.

Now it keeps no copy. When a character moves off a piece of floor, the game looks up which tile
was there and redraws just those pixels. It keeps eight tiles ready, 8 kilobytes in all, and
builds any other tile again from its layers. The sidebar keeps a thin strip of its own, and the
title and menu pictures go from disk straight to the screen, one line at a time, without a stop
in memory.

That only works because drawing got faster. My old `PutSprite` asked, for every single pixel,
what kind of tile it was on and whether to flip or darken it. The new code asks once per tile,
which is once for every 1,024 pixels, and a room now appears without the "Please wait" message.

`MENU.RAW` starts with a screenful of pixel indices, followed by 256 colors. Each pixel is
one byte. Index 12, for example, looks up the red, green, and blue values at entry 12.
An F12 dump keeps the screen's indices. To turn it into a PNG I use the game's palette.

```d2 alt="The menu RAW file stores 307,200 pixel indices followed by 256 RGB entries. A pixel with index 12 uses palette entry 12."
vars: { d2-config: { layout-engine: elk } }
direction: down
file: "MENU.RAW" { style.bold: true }
pixels: "First 307,200 bytes\n640 by 480 pixel indices"
palette: "Last 768 bytes\n256 RGB triplets"
lookup: "Pixel index 12 uses palette entry 12\nVGA red 63, green 63, blue 50"
file -> pixels
file -> palette
pixels -> lookup
palette -> lookup
```

I went back to Turbo C++ 3.0 in [DOSBox Staging](https://www.dosbox-staging.org/). The build
keeps the 1998 data layout, so the old maps and saves still load.

Then I timed the old way against the new one. I ran both versions in the same emulator, set to
the same speed so neither got a faster computer, and with only the 640K of memory a DOS game of
1998 could count on. The old version is the 1998 code with just the fixes it needed to build and
to stop writing past the end of video memory.

The table compares the two on the two things the change was for: how much memory the game still
has free once the graphics are loaded, and how long it takes to draw and show all 25 rooms, one
after another.

| What I measured | Before: a copy of the whole room | After: eight tiles and no copy |
| --- | ---: | ---: |
| Memory still free after loading the graphics (more is better) | 85,072 bytes | 418,144 bytes |
| Time to draw and show all 25 rooms, in clock ticks (less is better) | 5,052 | 814 |

The new version needs 333,072 fewer bytes, which leaves almost five times as much memory free,
and it draws the rooms in about a sixth of the time.

DOS sees video memory through one 64 KiB window. A row can cross a bank boundary because
640 bytes does not divide evenly into 64 KiB. Counting from zero, row 102 starts just
256 bytes before the first boundary. Copy the first piece, switch banks, and carry on
through the same window.

```d2 alt="The first 256 pixels of row 102 go in bank zero and the remaining 384 go in bank one, through the same VGA window."
vars: { d2-config: { layout-engine: elk } }
direction: down
row: "Row 102 starts at video byte 65,280" { style.bold: true }
part_a: "First copy to bank 0\nPixels 0 to 255"
part_b: "Switch to bank 1\nPixels 256 to 639"
aperture: "Same 64 KiB window\nA000:0000"
row -> part_a
row -> part_b
part_a -> aperture
part_b -> aperture
```

The row table supplies the starting bank and offset. If adding a column wraps the 16-bit
offset, the pixel belongs to the next bank. The table now has space for all 1,920 bytes it
writes, and the screen copy stops after the 45,056 bytes in the last VGA bank. The pixel
routines clip coordinates before looking up the row. F12 sets a flag in the keyboard
interrupt, and the main loop writes the screenshot. It took coming back to the game to
make that interrupt as short as it should have been the first time.

## Three voices

Two voices on the AdLib chip play a melody and a bass line. A third plays the little sounds
for a hit, a door, a pickup, or a gem. The score is a table of notes, stepped by the game's
timer. The chip makes the sound. The whole thing runs without loading a sample. Press M
and it goes quiet again.

The melody advances every 18 ticks, the bass changes every fourth melody step, and an
active sound effect advances every five ticks. All three use the same note routine to
write pitch, octave, and key state to the chip.

```d2 alt="The game timer steps melody, bass, and active sound effects at different rates, and each voice sends note commands to the AdLib chip."
vars: { d2-config: { layout-engine: elk } }
direction: down
clock: "Game timer\nAbout 60 ticks per second" { style.bold: true }
melody: "Melody\n18 ticks"
bass: "Bass\n72 ticks"
effects: "Active effect\n5 ticks"
chip: "AdLib chip\nPitch, octave, and key state"
clock -> melody
clock -> bass
clock -> effects
melody -> chip
bass -> chip
effects -> chip
```

<audio controls preload="none" src="/img/blog/flab-room-for-music/adlib.mp3"></audio>

The clip is one loop from the DOSBox mixer, trimmed and turned up for playback. I had imagined
adding sound as one more large thing to fit in memory. This one is a few short tables and
some register writes.

## A way around

I wanted to click on a square and have the hero walk there. A* finds a route through the
room, and the hero takes it one tile at a time. He can still turn to face a creature at an
angle. Walking is north, south, east, or west.

In the old map the first gem was behind a corner you could squeeze through diagonally.
Taking diagonal steps away cut off 295 of the old reachable squares. A handful of openings
put them back. I took the cap off an inner wall to make one of the gaps, then saw in play
that I had left the wall looking sawed off. There were two rooms like that. I opened the
matching side in each one and moved the original caps to the new ends.

![The hero passes through the left opening in a stone room with matching wall caps at the right opening and a green gem beyond the next wall.](/img/blog/flab-room-for-music/wall-passage.png)

An enemy in a doorway exposed a different mistake. If I gave the search the occupied tiles
as walls, the hero gave up on the click. Now he tries an open detour first. If the only route
is temporarily occupied, he keeps the destination and waits. The walking code still reserves
cells. The comment about two sprites in one place violating the Pauli exclusion principle
can stay.

## Who stands and who runs

The clerics back away when the hero gets near, including a few of the spectral ones. A wounded
hunter may run. A guardian can come after you when you hit it, and some of the wandering
specters retaliate. Giving the timid enemies a route to safety mattered as much as giving
them an urge to flee. A cleric boxed into a corner needs to be able to step sideways before
it can get farther away.

Enter now looks at the enemy you are facing first. I could still hit someone who was already
fleeing, because the attack was looking at the tile the sprite was leaving. Now it checks the
positions of the sprites on screen. At a distance of one tile a hit can connect. One pixel
farther along that axis and it misses.

I had named two sprite files `S4.RAW` and `S5.RAW`, but they were byte-for-byte copies of the
second and third sheets. I looked back at the Open Legends sheets, with their walking, hit,
and falling states. In Flab I kept the art Cesar Romero and I had made. The guardian changes
shape and wears green armor, and the specter floats in a tapered violet cloak. The new
silhouettes reuse the old direction and attack frames, with two one-kilobyte work buffers.

![The hero swings at a guardian in a forest clearing, with a spectral cleric nearby and both energy bars visible.](/img/blog/flab-room-for-music/fight.png)

## The black box

There was a black box above the energy bars in the old sidebar art. I tried putting a ward
there that absorbed one hit. It was gone so quickly that it barely gave you a choice. The
box now holds one piece of gear. A shield halves damage on every hit, a sword adds five points,
and boots get you across a square sooner. A shackle slows you down and weakens your swing.
A veil makes the hero partly transparent and brings down the distance at which enemies
notice him.

Pick up a second piece and the first goes on the square you just left. That square was yours
until the move finished, and you can reach it again with one step back. Eleven of the 84
enemies leave something when defeated. The spare space in an old map header was enough to
save what the hero is wearing. Dropped gear lives on the map like any other pickup.

![The hero has picked up a sword in a stone room. The sword appears in the sidebar and the shield he was carrying rests on the tile behind him.](/img/blog/flab-room-for-music/gear-swap.png)

There are also blue healing elixirs, purple poison, gold amulets for sword damage, and green
hearts for extra lives. Their icons grew from 13 to 17 pixels per side after I played with
them on the floor. The four quest gems got a small increase too. F1 now brings up help,
where the original manual used to say the help button was disabled.

![The Spanish help panel explains movement, combat, saving, sound, pickup colors, and equipment.](/img/blog/flab-room-for-music/help.png)

## A forest of its own

The trees in the original rooms stood apart, each with its own outline. The grass already
joined into larger patches. I wanted the thick stands of trees to feel like a forest you
were walking around, with a shared canopy and individual crowns still showing through.

Each corner of a tree tile looks at its two side neighbors and the diagonal. The canopy
joins across shared edges and leaves a notch where a diagonal tree is missing. The original
red berries, bright pines, and dark crowns stay where Cesar and I drew them. The renderer
fills the gaps with foliage sampled from the trees that meet there.

![Two captures of the same room show individual trees on the left and a joined forest canopy on the right, with the original pines, dark crowns, and red berries still visible.](/img/blog/flab-room-for-music/forest.png)

The cursor had its own bit of flicker. The lives display used to hide it even when there
was nothing to draw. Sprites hid it whenever they crossed it. A draw beneath the cursor now
updates the little patch of background the cursor saves. The cursor stays on screen during
those redraws and moves once when its position or shape changes.

## Back to Daniel

The four-way tour in DOSBox crossed 27 room boundaries, collected the four gems, and reached
the dedication. I ran that tour with the enemies held still so it would test the map. The
combat, retreat, pickup, and drop checks ran separately. The screenshots here come from
the DOS build, with the rooms and combat setups scripted so I could capture repeatable frames.

![The original dedication screen says the game is finished and tells Daniel he is cool.](/img/blog/flab-room-for-music/ending.png)

My brothers Jesús and Daniel were my first playtesters. The last screen still says *Daniel
es chido*. This time I could walk through the game that led up to it, hear the music, and
see the trees Cesar and I drew. I am glad I kept those files.
