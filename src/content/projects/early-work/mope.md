---
title: Mope
tagline: A multitasking kernel, proven by five hungry philosophers
description: A preemptive multitasking kernel for DOS, written from scratch for my Operating Systems course in 2000, with semaphores and mailboxes, demonstrated by the Dining Philosophers rendered in 3D Studio Max.
tech: [C++, DOS, Borland C++]
status: completed
seriesOrder: 6
---

Mope (also called Mtask) is the kernel I wrote for my Operating Systems course in 2000, with
Borland C/C++ 3.1. It is preemptive: it hooks the PC's timer interrupt, `INT 8`, and on every
tick of the quantum it saves the running task's stack segment and pointer and loads the next
task's, which is the whole trick of a context switch in 625 lines. Tasks move between six
states (delayed, running, suspended, blocked, ready and dead), and synchronize through
semaphores or through mailboxes of up to 1,024 messages.

![The semaphore build running in DOSBox: five philosophers around the table, four thinking under floating equations and Zs, one in red reaching for the noodles.](/img/projects/early-work/mope-running.png)

![The dining table, rendered in 3D Studio Max: five bowls on a marble table over a wooden floor, under a legend reading pensando, hambriento, comiendo (thinking, hungry, eating).](/img/projects/early-work/mope-table.png)

To prove it works, it seats the **Dining Philosophers** at this table: five philosophers, five
chopsticks, and the classic risk that everyone grabs one and starves. I rendered them in
3D Studio Max in three poses, colored by state: white while thinking, yellow when hungry,
red while eating. It ships twice, once solved with semaphores and once with messages, both
from the textbook, both running on the kernel.

![Three renders of a philosopher: thinking, in white, with e equals m c squared floating overhead; hungry, in yellow; and eating, in red.](/img/projects/early-work/mope-philosophers.png)

My professor, Hugo Fernando Hernández, told me it was the best kernel anyone had handed him
in all his years teaching Operating Systems, and the course used it as the model for final
projects afterward.

Downloads: [both builds with source](/files/early-work/mope.zip).

Source and history on GitHub: [Kronuz/Mope](https://github.com/Kronuz/Mope), with the kernel and both demos.
