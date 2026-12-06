---
title: "Room for Music"
subtitle: "Back inside the 640K labyrinth"
description: "I returned to Fantástico Laberinto, my first DOS game, to recover conventional memory, add AdLib music, and finish some of the things I left in 1998."
excerpt: "The room buffer in my first game weighed 300 kilobytes. I took it out, found room for music, and started playing the game again. That's when I noticed how many little things I still wanted to change."
date: 2026-12-06
authors: kronuz
draft: true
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

A screen at 640 by 480 in 256 colors takes 307,200 bytes. I kept that much conventional
memory for a copy of the background. When an actor moved, I copied back the pixels it left
behind. When a menu closed, I copied back the whole room. The map already knew which tiles
made up that same picture.

The room now keeps a cache of eight 32-by-32 tiles. When a sprite exposes part of the floor,
the renderer looks up the tile and restores those pixels. On a cache miss it builds the tile
from its layers. The sidebar keeps its own strip, and title and menu art go from disk to
video memory one scanline at a time. The renderer also picks each tile's art and reflection
once per tile. My old `PutSprite` was asking what kind of tile it was on every pixel.

I went back to Turbo C++ 3.0 in [DOSBox Staging](https://www.dosbox-staging.org/). The build
still uses byte-packed records, unsigned plain `char`, and a 21-byte actor record, so the
old maps and saves load. In a matched run at 30,000 emulated cycles with extended memory
disabled, I measured free conventional memory after loading the graphics and timed one
draw and VGA copy of each of the 25 rooms. The baseline already includes the fixes needed
to build it and keep the VGA accesses in bounds.

| Measurement | With the room buffer | With the tile cache |
| --- | ---: | ---: |
| Free conventional memory after graphics load | 85,072 bytes | 418,144 bytes |
| Timer ticks to draw and display all 25 rooms | 5,052 | 814 |

The bank table now has space for all 1,920 bytes it writes. The screen copy stops after the
45,056 bytes in the last VGA bank. The pixel routines clip coordinates before using them
to index the bank table. F12 sets a flag in the keyboard interrupt, and the main loop writes
the screenshot. It took coming back to the game to make that interrupt as short as it
should have been the first time.

## Three voices

Two voices on the AdLib chip play a melody and a bass line. A third plays the little sounds
for a hit, a door, a pickup, or a gem. The score is a table of notes, stepped by the game's
timer. The chip makes the sound. The whole thing runs without loading a sample. Press M
and it goes quiet again.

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
