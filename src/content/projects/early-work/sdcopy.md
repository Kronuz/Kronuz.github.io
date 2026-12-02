---
title: SDCopy
tagline: A floppy disk imager in the style of HD-COPY
description: A DOS tool from 2000 that reads floppies sector by sector into image files, formats, verifies, and writes them back to disks of the same or a different geometry.
tech: [C++, Assembly, DOS]
status: completed
seriesOrder: 7
---

Written in 2000 for my Computer Architecture course with Borland C/C++ 3.1 and Turbo
Assembler 5.0, SDCopy reads a floppy sector by sector into memory or an image file, then
formats, writes and verifies it back onto another disk. It borrows its look from
[HD-COPY](https://en.wikipedia.org/wiki/HD-Copy), the tool everyone used for that at the time.

![SDCopy reading a 1.44 MB disk: the source track map filling with Rs, a buffer bar, an empty destination map, and a menu of read, write, verify and format commands.](/img/projects/early-work/sdcopy.png)

Its images start with an eight-byte header (the letters `GMB`, a disk type, then tracks,
heads and sectors per track), so changing the header is enough to write an image onto a disk
of a different geometry. With an image in hand, the boot sector and FAT were mine to edit.

Downloads: [SDCopy with its source](/files/early-work/sdcopy.zip).

Source and history on GitHub: [Kronuz/SDCopy](https://github.com/Kronuz/SDCopy), with the source and a few typos fixed.
