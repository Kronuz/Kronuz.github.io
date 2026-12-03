---
title: "How to Emulate a 6802"
subtitle: "A CPU emulator I wrote as a student, and the source I thought was lost."
description: "Emu6802, the Motorola 6802 emulator I wrote in C++ with Watcom and PMODE/W, taught computer architecture at ITM to more than a thousand students. I believed its source was gone. It turned up on an old backup, so this is the real code: a range-tree decoder, flags settled after dark, a real 6821 PIA wired to LPT1, and the bugs a test harness found 27 years later."
excerpt: "As a student I wrote an emulator for the Motorola 6802, and the school adopted it to teach computer architecture to more than a thousand students. I wrote here that its source was lost. It was not. This is the real code, and the bugs I can finally see in it."
date: 2026-07-01
series: "Opening Boxes"
seriesOrder: 4
tags:
  - opening-boxes
  - emulation
  - assembly
---

*An early box from [The Boy Who Opened Boxes](/blog/the-boy-who-kept-opening-the-box/), and one with a happy correction: the first version of this post said the source code did not survive. It did.*

When I first wrote this post, I wrote it from memory. The binary and the documentation had survived, the source archive had not, or so I thought, and I closed with a small lament about wanting to read my own decode table again and find the corners I got wrong.

Then an old Mac backup turned up a folder named `School`. Inside, next to a philosophers' dinner table and a game about a labyrinth, sat `Emu6802`: **4,838 lines** of C++, the 2002 release, the build scripts, even the `emu6802_src.zip` I had once posted on my first website. So here is the real thing, corners included.

## What it was

**Emu6802** emulates the Motorola 6802, an 8-bit microprocessor from 1977 (a member of the 6800 family, which dates to 1974) clocked at 1 MHz. I wrote it in 1999 with the [Watcom C/C++](https://en.wikipedia.org/wiki/Watcom_C/C%2B%2B) 11.0 compiler and the [PMODE/W](https://en.wikipedia.org/wiki/PMODE) DOS extender, so a plain DOS program could run in 32-bit protected mode and hold the chip's whole **64K** address space as one flat array. Watcom was a choice with a story: once I realized it was what id had built *Doom* with, after paying for the 640K ceiling in [Fantástico Laberinto](/projects/early-work/flab/) and most of my school projects, I wanted it for everything.

![Emu6802 running: registers and bus state on the left, a memory dump at the top, the disassembled program in the middle with the current instruction highlighted, and the function keys along the bottom, all in Spanish.](/img/projects/early-work/emu6802.png)

It speaks Spanish throughout: *Ayuda* (help), *Ejecuta* (run), *Animar* (animate), *Guardar* (save). It ships a built-in assembler and disassembler, single-step tracing, an "animate" mode that runs while you watch every register change, ten breakpoints, memory editing, and saving and loading whole memory images. Its `FILE_ID.DIZ`, the little blurb BBSes showed next to a download, promised it was *"Totalmente en español y GRATIS"* (entirely in Spanish, and FREE).

From 1999 the Instituto Tecnológico de Morelia used it in every Computer Architecture I and Digital Systems II course. Over seven semesters, more than **a thousand students** in two degree programs learned how a processor thinks on it, and most of them had no idea a classmate wrote it.

![The 2026 build's splash screen in DOSBox: "Emu6802 v1.11 Beta por German Mendez Bravo", a simulator-interpreter and assembler for Motorola's MC6802, licensed to the Instituto Tecnológico de Morelia, over a stern paragraph of copyright warnings.](/img/projects/early-work/emu6802-splash.png)

The splash claims ©1992 to 1999, though Emu6802 was born in 1999. The 1992 most likely belongs to GMBSoft, the "brand" I signed everything with: GMB for German Mendez Bravo, plus a *Soft* borrowed from Microsoft. It's on the title screen of [Fantástico Laberinto](/blog/the-640k-labyrinth/) and in the boot sector of [SDCopy](/projects/early-work/sdcopy/), too.

## A decoder shaped like a tree

My reconstruction showed the textbook design: one big `switch` on the opcode. The real one has no switch. I wrote a tree of ranges, splitting the 256 opcodes in half and in half again until a chain of `if`s picked out the instruction:

```cpp
// PROCESA.CPP, the real decoder: ranges first, then one opcode at a time.
if(op<=0x3f) {
	if(op<=0x1f) {
		...
	} else if(op<=0x2f) {
		if(op==0x20) { Micro.PC+=(signed char)(operando&0xff);                 //BRA
		} else if(op==0x27) { if(Z==1) Micro.PC+=(signed char)(operando&0xff);    //BEQ
		...
```

It is a binary search written by hand, and it found all **197** of the 6800's valid opcodes. Today I would trust the compiler to turn a dense `switch` into a jump table, which costs one indexed jump instead of half a dozen comparisons. In 1999 I did not know compilers did that, so I did the compiler's job myself.

## Flags, after dark

The part I had forgotten completely, and the part I like most, is how it handled the condition codes. Every arithmetic instruction on the 6802 touches some subset of six flags (half-carry, interrupt mask, negative, zero, overflow, carry), each by its own rule. Writing those rules inside every one of 197 cases is how emulators get buggy.

So I did not compute flags in the instructions at all. Each instruction only *described* what should happen to them, by OR-ing bits into a word I had named, for reasons lost to history, `AfterDark`:

```cpp
// ADDA immediate: do the add, then describe the flags for later.
} else if(op==0x8b) { if((A&0x80)&&(operando&0x80)) VCF=TRUE;
A+=operando;                AfterDark|=HCa|NCa|ZCa|VCa|CCa;  //ADD A
```

The low bits of `AfterDark` say *what* to do to each flag: set it, clear it, or compute it. The top four bits say *where* to look when computing: accumulator A, accumulator B, the memory operand, the indexed memory operand, or a scratch value. `HCa|NCa|ZCa` reads as "compute H, N and Z from A". After the instruction body runs, one block at the bottom of the function settles every flag in a single pass.

It is a small instruction-set compiler hiding inside an emulator: 197 instructions reduced to a vocabulary of a few dozen flag verbs, and one place where each verb is defined. It is the design I would still choose today.

## A real PIA on a real port

My reconstruction redirected two port addresses straight to the parallel port. The real one did better: it emulated a [Motorola 6821 PIA](https://en.wikipedia.org/wiki/Peripheral_Interface_Adapter), the chip a 6802 board actually uses for I/O, mapped at `4000h` through `4003h`. Bit 2 of each control register decides whether the data address reads the data-direction register or the data itself, exactly as on the real chip. Port A goes to the PC's LPT1 data lines at `378h`, port B to its control lines at `37Ah`, both configurable in `MC6802.INI`.

Before every instruction, the emulator merges the two worlds, bit by bit, according to the direction register:

```cpp
// Bits set in DDRA drive the real port; the rest are read back from it.
c=readByteA();
c&=~DDRA;     // quien entra (who comes in)
DRA&=DDRA;    // quien sale (who goes out)
DRA|=c;       // mezcla (mix them)
sendByteA(DRA&DDRA);
```

That is what let a student's program, typed into the built-in assembler and single-stepped one instruction at a time, drive whatever was wired to the parallel port of a real PC.

## The rest of the box

A few more things I had forgotten. The emulator could pace itself to the real chip with **busy-wait loops** scaled by each instruction's cycle count, calibrated by a `VELOCIDAD` (speed) setting. It reprogrammed the VGA text-mode font through BIOS `INT 10h` (by way of a DPMI call, since it lived in protected mode), which is why the screenshot has glyphs no DOS font ever had, and it shipped fifteen of those fonts. And the build script squeezed the result with [UPX](https://upx.github.io), down to a 65,697-byte executable.

## The corners I got wrong

I had wanted to find my mistakes, so I went looking for them properly. I took `PROCESA.CPP`, untouched, compiled it on a modern Mac with three tiny shims for the DOS headers and Watcom's unsigned `char`, and ran it against results computed by hand from Motorola's programming manual.

The harness ran eleven cases. The two plain ones (a small add, a load) came out right; the other nine did not. In the table, the flags are H (half-carry), N, Z, V (overflow) and C, with a dash for a clear flag.

| Instruction | Emu6802 | Real 6800 |
|---|---|---|
| `ADDA #$01` with A = `$FF` | `---Z-C` | `H--Z-C` |
| `ADDA #$01` with A = `$7F` | `--N---` | `H-N-V-` |
| `ADDA #$00` with A = `$10` | `H-----` | `------` |
| `ADDA #$08`, `DAA` with A = `$09` | A = `$11` | A = `$17` |
| `NEGA` with A = `$01` | `--N-VC` | `--N--C` |
| `CBA` with A = B = `$01` | `------` | `---Z--` |
| `BVS`, not taken, A = B = `$01` | `---Z--` | `------` |
| `WAI` | pushes 8 bytes | pushes 7 bytes |
| `ASL $0200` with M = `$80` | `---Z--` | `---ZVC` |

None of these broke a classroom exercise that I know of. Students mostly loaded, stored, added and branched, and the values those produced were right; what went wrong was mostly in the flags, in the corners:

- **Half-carry was the wrong bit.** H is supposed to record a carry out of bit 3, which is what decimal arithmetic needs. I read bit 4 of the result instead, which agrees with the real flag only by coincidence.
- **Overflow only counted one way.** It was computed only when both operands were negative, so a positive plus a positive that wrapped negative (`$7F + 1`) never set V. And `NEGA` set V for any negative result instead of only for `$80`.
- **`DAA` ignored the flags it exists for.** Decimal adjust has to look at the half-carry and carry; this one only looked at the digits, so 9 + 8 stayed `$11` instead of becoming `$17`.
- **A line landed in the wrong case.** The compare that belongs to `CBA` sits inside `BVS`. So `CBA` compares nothing, and every `BVS`, taken or not, quietly runs a compare and changes the flags.
- **`WAI` pushes one byte too many**, the program counter's low byte twice, so an `RTI` after an interrupt returns to the wrong place.
- **Memory shifts lost their carry.** The carry test checks bit 8 of the operand, but a memory operand is a byte, so bit 8 is always zero.
- **One bug the harness could not see** sits in the pacing code: `if((op&0xf==7)&&op>=0x90)`. In C, `==` binds tighter than `&`, so that reads `op & 0`, and the line never fires.

You can [read the harness](snippet:emu6802-harness.cpp) and run it yourself; it needs nothing but a C++ compiler and the original source. The source now lives at [Kronuz/Emu6802](https://github.com/Kronuz/Emu6802), where the harness grew to 25 cases and each bug above got its own pull request. All 25 now match the real chip, and the executable is rebuilt with [Open Watcom 2](https://github.com/open-watcom/open-watcom-v2), so the fixes run in DOSBox too. The source needed only two changes to build: a `repnz` that newer Watcom spells `rep`, and two functions that never said they return nothing.

![The rebuilt emulator five F10 presses in. Memory starts out full of noise, and the emulator disassembles whatever is there, so `???` marks bytes that aren't 6800 opcodes; the green bar is the program counter, at 0008.](/img/projects/early-work/emu6802-trace.png)

It is an odd feeling to code-review myself from 1999. The decoder is naive, the flags are clever, and the bugs sit exactly where the clever part met an edge case I never tested.

For 1999, what stands out is what a student wasn't expected to know: a DOS extender for a flat address space, a peripheral chip emulated register by register, the flags reduced to a small vocabulary. What stands out the other way needed nothing from the future. Motorola's manual, with every flag of every instruction, was on my desk, and checking the emulator against it case by case is all the harness did 27 years later. Testing as a habit was only then being popularized, with JUnit and Kent Beck's *Extreme Programming Explained*, and it hadn't reached me.

## The archive that saved it

The old version of this post ended with a lesson about shipping the source and archiving it somewhere that outlives the floppy. The source survived anyway, and not because of any discipline of mine. It survived because in December 2002 I zipped it up to post on a personal website, and that website's files were copied, untouched, from one machine to the next for twenty years.

So the lesson is smaller and kinder than I thought. Publish the thing. A copy you gave away has more ways to survive than the one you kept.

---

*The code excerpts are from the original `PROCESA.CPP` (1999 to 2002). The harness compiles that file unmodified, with three one-line shims for the DOS headers. The emulator and its source are on the [Emu6802 project page](/projects/early-work/emu6802/).*
