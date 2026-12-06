---
title: Calendar
tagline: A perpetual Julian-Gregorian calendar for DOS
description: Two recovered versions of a Spanish text-mode calendar for DOS, with the original source, executables and holiday file.
tech: [C, C++, DOS]
repo: https://github.com/Kronuz/Calendar
status: completed
seriesOrder: 9
---

Pick October 1582 and the calendar goes from Thursday the 4th to Friday the 15th. Both
versions make the same jump. Those ten dates were skipped in the first Gregorian
cutover. [NASA's calendar notes](https://eclipse.gsfc.nasa.gov/SEhelp/calendar.html)

![The DOS calendar shows October 1582, with Thursday the 4th followed by Friday the 15th.](/img/projects/early-work/calendar.png)

There are two versions in the recovered files. `CALEND.C` asks for a month and year and
prints the grid. `CALE3.CPP` opens on the current month, estimates lunar dates, and
works out Easter. It also reads `FESTIVOS.DAT`, a text file with dates such as May 5
and September 16. The code uses the same 1582 cutover everywhere, even though countries
adopted the Gregorian calendar at different times.

Run `CALE3.EXE` in [DOSBox Staging](https://www.dosbox-staging.org/) with `FESTIVOS.DAT`
in the same directory. Use the arrow keys to move around or press F3 to enter a month
and year. `CALEND.EXE` starts the simpler version.

[Download both versions with source and executables](https://github.com/Kronuz/Calendar/archive/refs/heads/main.zip).
