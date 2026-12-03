---
title: "The Card That Never Ran Out"
subtitle: "A telephone card I built to call anywhere in the world, and used to call my cousin."
description: "Around 1997 I built a circuit that a public telephone took for a phone card, one whose units never ran out. It could have called anywhere in the world. I used it a handful of times, twice to call my cousin Victor, because the calls were never the point."
excerpt: "I built a phone card that never ran out. It could have called anywhere in the world, and I was too scared to use it. A handful of calls, two of them to my cousin, and that was all. This is the card, and why it worked."
date: 2026-12-02
series: "Opening Boxes"
seriesOrder: 3
project: early-work
tags:
  - opening-boxes
  - hardware
  - reverse-engineering
---

*A box from [The Boy Who Opened Boxes](/blog/the-boy-who-kept-opening-the-box/), and like [The Forbidden Layer](/blog/the-forbidden-layer/), one I am going to tell carefully.*

Mexico's public phones took Telmex's Ladatel cards: a plastic card with a small gold chip,
sold with a fixed number of units, and the phone's display counted them down as you talked.
Long distance ate them fast. It was around 1997 or 1998, I was in Morelia, and I didn't have a
telephone line at home yet, so the phones in the street were my phones. Mine was a
used card with a fan of hair-thin wires soldered to its gold contacts, running to a little
board of logic chips. I slid it in, the display showed its units, and I dialed Mexico City.
My cousin **Victor** answered. The units never went down.

![The card: a used phone card with thin wires soldered to the contacts of its chip, held under clear tape.](/img/projects/early-work/phone-card-chip.jpg)

## What a phone card is

A phone card is less than it looks. Inside the chip is a tiny memory, 128 or 256 bits, read
one bit at a time. The first bits are the factory's: who made the card and what it is worth,
locked by a fuse burned at the factory. The rest are the units, and spending a unit means
the phone burns one more bit, for good. That is why a card can't be refilled: erasing that
kind of memory takes ultraviolet light, and the chip sits under a resin that blocks it.

So the whole system rested on one fact of physics, that a burned bit stays burned. The phone
checked who the card was and how many unburned bits it had left, burned them as you talked,
and never doubted that what it burned would still be burned tomorrow.

The circuit's whole job was to make that doubt worth having. It answered the phone the way a
real card would, and it forgot every unit the phone spent.

![The board: logic chips on a perforated prototyping board, wired point to point with blue wire.](/img/projects/early-work/phone-card-board.jpg)

## Someone else's schematic

I didn't design it. The design came from an article in Spanish, from Spain judging by the
parts list priced in pesetas: a schematic and a careful explanation of how these cards work.
It went around the same BBS boards and GeoCities pages as everything else in [The Forbidden
Layer](/blog/the-forbidden-layer/), and I found it there. My part was building it:
a handful of chips on perforated board, wired point to point, and the patience to solder
wires the thickness of a hair onto a chip the size of a fingernail.

When I put the article on my first website in 2002, I wrapped it in a page about how chip
cards work and a warning I find funny now: *"don't think that you are easily going to be
making phone calls for free in a near future, in fact this is illegal in most countries."*
The second half was true. The first half, I knew from experience, was not quite.

## Anywhere in the world

It could call anywhere. Any city, any country, for as long as I wanted, from any phone on any
corner. I dreamt about that, all the places I could call, and I didn't call any of them.

I was too scared to use it. I used it a handful of times, and two of them were to call Victor,
from Morelia to Mexico City, long distance on a card that never ran out.

The calls were never the point. I wanted to know if it would work, and the first time the
display showed its units and the line rang, I knew. Everything after that was a risk without
a question attached, and the question was the only part I had wanted.

## Reading it again

There is no source to read this time, only the idea, and the idea is the part that lasted.
The cards weren't badly made. Burning a bit really is permanent, and the resin really does
stop the light. The weakness was in what the phone trusted: it asked the card what it was and
believed the answer, and it trusted physics to keep score instead of checking the score
itself. Later phone cards fixed exactly that. They answered a challenge from the phone with
a secret only a real card could know, and a board like mine had nothing to say back.

It was not the last circuit I built from a schematic somebody posted. Later, my
teammates on [Mope](/projects/early-work/mope/) watched satellite TV thanks to the next one.
