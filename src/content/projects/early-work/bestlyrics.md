---
title: BestLyrics
tagline: A Winamp plugin that found the lyrics for you
description: A Winamp 2 plugin, from 2001 to 2006, that searched lyrics sites for the song playing, cached them, and was taught new sites through its own scripting language.
tech: [C++, Winamp, Windows]
logo: /img/projects/early-work/bestlyrics-logo.png
status: completed
seriesOrder: 8
---

BestLyrics showed the lyrics of whatever Winamp was playing in Winamp's built-in browser
window, and kept them in a local cache so the second time was instant. It began in 2001 as my
improved take on an existing plugin, pureLYRICS, and its last release, 2.8, shipped at the
end of 2006.

![BestLyrics in Winamp, from my old website: the playlist on the left and the lyrics of The Cure's "Boys Don't Cry" in the browser window on the right.](/img/projects/early-work/bestlyrics-winamp.png)

The part I am proudest of arrived in version 2.6: instead of hard-coding each lyrics site,
BestLyrics learned them from small scripts in its own language, interpreted by a parser I
built with flex++ and bison++. A script said how to query a site, how to pick the lyrics out of
the HTML, and how to judge whether the result was the right song (by a fuzzy
Ratcliff-Obershelp match). Certified scripts shipped compressed with Ross Williams' LZRW3-A
and checksummed with CRC-32. It shipped with three: pureLYRICS, Lyrics-World.de, and LocalNet,
which searched other machines on your local network. Each install also ran a small HTTP
server that answered lyrics requests from its own cache.

It spoke thirteen languages, every one translated by a volunteer, and a peer-to-peer lyrics
network, BLySP, got as far as a working prototype in 2002 and never shipped.

Downloads: [the final 2.8 installer](/files/early-work/BestLyrics_plugin_v28.exe), for
Winamp 2.x and 5.x.

Source and history on GitHub: [Kronuz/BestLyrics](https://github.com/Kronuz/BestLyrics), with the full plugin source, its scripting language and the site scripts.
