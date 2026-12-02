---
title: Text User Interface
label: TUI
tagline: Windows, menus and shadows in DOS text mode
description: A windowing text user interface for DOS, written in 1997 for my school projects before I knew Borland had already given Turbo Vision away.
tech: [C++, DOS, Borland C++]
status: completed
seriesOrder: 2
---

In 1997 I wanted my school projects to look like Borland's own DOS tools, so I wrote the
windowing system myself: overlapping windows with z-order and shadows, resizing and moving,
menus, and common dialogs, all in 80 by 25 text mode with Borland C/C++ 3.0.

![A data-structures course project built on the TUI: a structure window, a memory window showing bytes in binary, a stack window, and an open Ventana (Window) menu with move, zoom and close commands.](/img/projects/early-work/tui.png)

Just as it worked, I got a telephone line, found the Internet, and learned that Borland had
already written one, [Turbo Vision](https://en.wikipedia.org/wiki/Turbo_Vision), and had made
it free that same year. I was disappointed for about a week. Then I kept using mine, in nearly
every project for the rest of my degree, and what it taught me about how a user interface
actually works (redrawing, focus, what a window owes the windows under it) was worth more than
the time.

Downloads: [four course projects built on it](/files/early-work/tui-projects.zip), with source:
two field editors, a stack and queue visualizer, and a tree visualizer.

Source and history on GitHub: [Kronuz/TUI](https://github.com/Kronuz/TUI), with the four projects unpacked.
