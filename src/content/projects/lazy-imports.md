---
title: Lazy Imports
tagline: Python Imports on Demand
description: Deferring Python imports until first use. Built in Cinder at Meta, proposed as PEP 690, and accepted as PEP 810, the lazy import keyword in Python 3.15.
tech: [Python, C]
logo: /img/about/python.svg
repo: https://github.com/facebookincubator/cinder
website: https://peps.python.org/pep-0810/
status: shipped
featured: true
order: 0
related:
  - the-large-black-ball
  - twice-to-the-steering-council
---

Lazy imports defer loading a Python module until something actually reaches for it. An
`import` binds the name right away, but the module only runs on first use, so a program
stops paying at startup for code it may never touch.

I built the first version inside [Cinder](https://github.com/facebookincubator/cinder),
Meta's performance-oriented fork of CPython, to tame Instagram Server's import graph, a
tangle so dense it rendered as a solid black ball. The mechanism lives in the dictionary
internals, where a deferred object stands in for the module until the first lookup
resolves it. By early 2022 a server reload took about **70% less time at the median**,
startup loaded roughly **12 times fewer modules**, and a class of circular-import error that
engineers hit about **80 times a day** dropped to **zero**.

Taking it upstream took two tries. [PEP 690](https://peps.python.org/pep-0690/), which I
wrote with Carl Meyer, proposed a global switch and was rejected by the Python Steering
Council in 2022. [PEP 810](https://peps.python.org/pep-0810/), which I co-authored with
Pablo Galindo Salgado, Thomas Wouters, Dino Viehland, Brittany Reynoso, Noah Kim and Tim
Stumbaugh, proposed an explicit `lazy import` keyword instead. The Steering Council
accepted it in November 2025, for Python 3.15:

```python
lazy import json  # bound now, loaded on first use

def dump(data):
    return json.dumps(data)  # json is imported here
```
