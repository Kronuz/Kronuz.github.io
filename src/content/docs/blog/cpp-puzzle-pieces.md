---
title: "Puzzle Pieces"
subtitle: "Small C++ libraries, and the systems they snap into."
description: "How Xapiand came apart into the Familiars, a growing catalog of standalone C++ libraries with no framework underneath, and how three systems (prism, Detent and Xapiand itself, on prospect and strata) were built from the same box, with pieces flowing back into it."
excerpt: "Pulling a search engine apart into small libraries only proves the code can move. The real test was building different systems from the same box, and watching the box get better for it."
date: 2026-12-03
series: "Familiars"
seriesOrder: 41
tags:
  - c++
  - familiars
  - architecture
---

For a decade, [Xapiand](/projects/xapiand/) was where my C++ went to live. Its parts grew up in one repository: a [libev](http://software.schmorp.de/pkg/libev.html) event loop, a Raft core, a Haystack-style storage log, geospatial indexing on a Hierarchical Triangular Mesh, and all the small utilities that hold a server together. Nothing was tangled on purpose. Everything could still reach everything else.

Over time I pulled those parts out into standalone libraries, the [Familiars](https://kronuz.com/cpp-libraries/), and kept writing new ones next to them. The catalog keeps growing, so I have stopped quoting a number. Extraction on its own proves very little, though: a library that compiles in its own repository has only shown that it can be moved. The test I cared about was whether *different* systems could be built from the same box, and whether the box got better for it. Three have been, and the pieces now travel in both directions.

## The framework trap

Most attempts to make a large C++ codebase reusable end in the same place: a `common` library. Someone moves the string type, the allocator hooks, a base class and a logging singleton into it, and from then on every project that wants one hash function swallows the whole universe to get it.

So the Familiars follow a short set of rules, and the [catalog's AGENTS.md](https://github.com/Kronuz/cpp-libraries/blob/main/AGENTS.md) spells them out for people and coding agents alike. Each library is one idea in its own repository, with a README, a test suite, usually a small demo, and one CMake target named after it. There is no umbrella header, no common runtime and no registration step. Most are header-only, and more than half pull in nothing first-party at all. A library brings its own dependencies through `FetchContent`, and builds its tests only when it is the top-level project, so you never compile a test suite you are not running.

Using one takes a few lines of CMake:

```cmake
# One library; its own dependencies come along.
include(FetchContent)
FetchContent_Declare(flat-map
  GIT_REPOSITORY https://github.com/Kronuz/flat-map.git
  GIT_TAG        main)
FetchContent_MakeAvailable(flat-map)

target_link_libraries(my_service PRIVATE flat_map::flat_map)
```

Every library runs the same [shared CI](https://github.com/Kronuz/cpp-libraries/blob/main/.github/workflows/cmake.yml): Linux on x86_64 with GCC and Clang and on arm64, macOS on arm64 and x86_64, FreeBSD, and separate AddressSanitizer, UndefinedBehaviorSanitizer and ThreadSanitizer builds. A piece that only builds on my laptop is not a piece anyone else can use.

## Three puzzles, one box

Here is what the same box has built so far. Each system on top links only the pieces it needs, and the shared ones in the middle are where the reuse actually happens.

```d2 alt="Three systems built from the same libraries: prism, Detent and Xapiand all use http and logger; Detent and Xapiand both use consensus, which runs on journal and completion; Xapiand also uses prospect, which runs on strata; Detent and strata both use task."
vars: {
  d2-config: {
    layout-engine: elk
  }
}
direction: down
prism: prism {style.bold: true}
detent: Detent {style.bold: true}
xapiand: Xapiand {style.bold: true}
web: "http, logger"
consensus: "consensus"
task: "task"
prospect: "prospect"
strata: "strata"
journal: "journal"
completion: "completion"
prism -> web
detent -> web
detent -> consensus
detent -> task
xapiand -> web
xapiand -> consensus
xapiand -> prospect -> strata
strata -> task
strata -> completion
consensus -> journal -> completion
```

**[prism](https://github.com/Kronuz/prism)** is the smallest: an HTTP application server with content negotiation, compression, colored logs and tracebacks. It is mostly glue. [`http`](https://github.com/Kronuz/http) brings the server, built on [`reactor`](https://github.com/Kronuz/reactor) (shared-nothing [Asio](https://think-async.com/Asio/) reactors, one per core), [`http-parser`](https://github.com/Kronuz/http-parser) and [`radix-router`](https://github.com/Kronuz/radix-router), and [`logger`](https://github.com/Kronuz/logger) and [`traceback`](https://github.com/Kronuz/traceback) bring the diagnostics. The catalog calls it the worked example: read it first if you are building a service.

**[Detent](https://kronuz.com/Detent/)** has nothing to do with search. It is runtime configuration (feature flags, kill switches and live settings, read without allocating), and it was the real test, because the pieces it started from had been written for other systems. Its authority serves HTTP with the same `http` stack, and every handler is a [`task`](https://github.com/Kronuz/task) coroutine. Its durable state replicates through Raft in [`consensus`](https://github.com/Kronuz/consensus), on top of [`journal`](https://github.com/Kronuz/journal) and [`completion`](https://github.com/Kronuz/completion). Rollout buckets come from [`sha256`](https://github.com/Kronuz/sha256) and [`endian`](https://github.com/Kronuz/endian), names are validated with [`char-classify`](https://github.com/Kronuz/char-classify), and the daemons log through `logger`. None of that is Detent's own code, so Detent's own code is about configuration. Every dependency is pinned by commit in one [`cmake/dependencies.json`](https://github.com/Kronuz/Detent/blob/main/cmake/dependencies.json), so a change to a shared piece reaches Detent only when Detent asks for it.

**[Xapiand](/projects/xapiand/)** closes the loop: the engine that gave the catalog its first pieces is now built from it. Its search runs on [prospect](https://github.com/Kronuz/prospect), which adds terms, postings, BM25 scoring and coroutine queries on top of [strata](https://github.com/Kronuz/strata), an LSM-style segment store: immutable segments, background merges under a memory budget, and commits verified against power loss, a full disk and media faults. strata never names a search type, and under it sit [`termdict`](https://github.com/Kronuz/termdict) for the sorted term table, [`fusefilter`](https://github.com/Kronuz/fusefilter) to answer "is this key here?" in three probes, `completion` for I/O and `task` for coroutines. Its replication groups run on the same `consensus` Raft as Detent, and it serves HTTP through the same `http` and `logger` as prism. Together, prospect and strata are built to replace Xapian inside it. [Store, Then Search](/blog/strata-prospect/) tells that half of the story in full.

## Pieces flow both ways

The part I did not expect is that Detent gave pieces back.

Its model keeps four tables that are built in bulk and merged in order, which is exactly what a sorted vector does well and what `std::map` does badly. So on October 23 I wrote a `flat_map` inside Detent, with a bulk builder and linear merges, and moved the four tables onto it. The next day it became [`flat-map`](https://github.com/Kronuz/flat-map), a library of its own, and Detent includes it from there. Its authority had a similar story: an immutable, versioned map whose versions share structure, living inside Detent since October 4. It became [`persistent-map`](https://github.com/Kronuz/persistent-map) on October 29, and Detent switched to the library on November 25.

```d2 alt="Xapiand gave the catalog htm and logger and now uses prospect and consensus from it; Detent gave it flat-map and persistent-map and uses http and consensus from it."
vars: {
  d2-config: {
    layout-engine: elk
  }
}
direction: down
xapiand: Xapiand
catalog: The catalog {style.bold: true}
detent: Detent
xapiand -> catalog: "gave htm, logger"
catalog -> xapiand: "uses prospect, consensus"
detent -> catalog: "gave flat-map, persistent-map"
catalog -> detent: "uses http, consensus"
```

That direction matters more than it looks. Once a piece lives in the catalog, a fix found while building one system lands in the library, and every other system picks it up on its next pin. The catalog's first rule is *never duplicate; extend*: if a library almost does the job, it gets extended at the source, never copied and patched. The second half of that bargain is that these libraries are used by applications that are not in front of me, so additions are welcome, and a breaking change to an API or an on-disk format has to be called out explicitly.

## What carries over

None of this needed a grand design up front. Many of the Familiars spent years inside Xapiand before their edges stopped moving, and `flat-map` needed a single day; in both cases the library came out *after* the boundary was obvious, not before.

What does need discipline is keeping leaves as leaves. A hash function never gets to pick up logging because it would be convenient, and a container never learns about I/O. That is the whole trick: if adding something would make a library harder to drop into an unrelated project, it belongs in the caller, or in a new library. Keep that one rule, and the pieces stay small enough to fit puzzles you have not thought of yet.

If you want to explore, start at [Meet the Familiars](https://kronuz.com/cpp-libraries/) to find the piece you need, the [catalog](https://github.com/Kronuz/cpp-libraries) for how they layer, and [Session Zero](/blog/session-zero/) for the series that opens them one at a time.
