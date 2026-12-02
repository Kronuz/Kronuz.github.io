---
title: FANSolver
tagline: A numerical methods solver in a skinned Windows UI
description: The numerical analysis course project I refused to make boring, an MFC program with five root-finding methods, symbolic derivatives, matrices and regressions behind a custom bitmap-skinned interface.
tech: [C++, MFC, Windows]
status: completed
seriesOrder: 4
---

My Numerical Analysis professor asked us to implement the methods from the course. That
seemed too boring to stop at, so FANSolver (1998 to 1999, Visual C++ 6.0 and MFC) wraps them
in a dark, bitmap-skinned interface that looked like nothing else on a Windows 98 desktop.

![FANSolver's equation solver: a configuration panel, a plot of a function and its derivative, the expression, and a table of iterations converging on a root.](/img/projects/early-work/fansolver.png)

It solves equations five ways (Newton-Raphson, secant, bisection, fixed point and false
position), plotting the function and its derivative with zoom and pan. It differentiates the
expression you type symbolically, which the assignment never mentioned. A second screen
solves matrices and draws Lagrange interpolations and linear and polynomial regressions
through points you click onto the plot.

Downloads: [the program](/files/early-work/fansolver.zip) and [its source](/files/early-work/fansolver_src.zip).
The matrix screen needs Microsoft's FlexGrid control (`MSFLXGRD.OCX`) registered. My 1999
download bundled it, but it is Microsoft's to distribute, so it is not included here. It runs
under Wine on a Mac.

Source and history on GitHub: [Kronuz/FANSolver](https://github.com/Kronuz/FANSolver), with the source and the 1999 build.
