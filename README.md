# SLF63
**S**ingle **L**ine **F**ont code/data for pen-plotter text output.

*(trivia:  the **63** in the name comes from an internal 7x9 design grid)*

Copyright (C) 2026 David Bollinger (davebollinger at gmail dot com)

MIT license

This repo contains an assortment of simple/minimalist/utilitarian single-line
fonts intended for use with a pen-plotter to produce simple and cleanly-stroked
text rendering, particularly at relatively small font sizes.
This type of font differs markedly from TrueType/OpenType/etc *outline* fonts that
will typically produce "doubled" lines when rendered by a pen plotter.  Laser cutters
and CNC machines also often benefit from this type of font.  These fonts are
similar (at least in purpose) to the various "Hershey" fonts, but are even simpler
in general, and even more truly single-line.

Sample code using p5.js for support is included, but this repo is
primarily about the font data itself, and only secondarily about
the included "layout engine" that converts a string of text into
polylines based on the font's glyphs.  The font data could be used
in any number of ways in various coding environments, without any
other inherent code dependencies.

![Example](SLF63_example.png)

These fonts consist of intentionally "simple" geometry - no Bezier,
cubic or other curves are supported, only polylines.  This is so that
the vector output can be directly usable by a pen plotter without
having to first decimate any curves into linear segments.

Font data is stored in "code-ready" form as JSON, no "path encoding"
is used\*, just simple arrays for all geometry, and a dictionary for the
font itself (keyed by character), for example:
- A point is an array of coordinates: `[x,y]`
- A polyline is an array of points: `[ [x,y], [x,y], .. ]`
- A glyph is an array of polylines: `[ [ [x,y], [x,y], .. ], [ [x,y], [x,y], .. ], .. ]`
- A font is a dictionary of glyphs: `{ 'A':<glyph>, 'B':<glyph>, .. }`

\* *The storage is thus a bit "verbose", not optimized for size - intentional.*

Each glyph also contains an array `"xspan":[minx,maxx]` indicating the
intended width of the glyph, and may be used for proportional
spacing if desired, and is also used to specify the width of the
space character (which wouldn't typically contain any measurable strokes).

All font coordinates are referenced to a common 7x9 unitless grid.  Scaling
to a desired output size simply involves normalizing these grid coordinates
then multiplying by the desired output size and units.

Included fonts:
- SANS - A sans-serif font loosely based on Arial
- SMCAP - Another sans-serif font with small-capital lowercase letters
- SERIF - A serif font loosely based on Courier
- COMIC - A block font loosely based on Comic Sans
- HANDY - A block hand-printed style font loosely based on AutoCAD's ARCHITXT
- CURVY - A cursive hand-written style font loosely based on Lucida Handwriting
- OCRY - A block font loosely based on OCRA
- GEOMY - A dingbat style font with geometric shapes and box-drawing glyphs
- EUROY - A "squarer" sans-serif font loosely based on Eurostile

All fonts contain glyphs for each of the 95 printable ASCII characters (32-126).
The font format is capable of handling any Unicode character, but a more
complete set of glyphs (i.e. a more extensive "character set") hasn't been
created for each.  A method of "monkey-patching" several unicode diacritical
glyphs is demonstrated in the sample code for the "SANS" font, using additional
glyph data from the partial font "SANSi18n".

If you find this useful/helpful, consider buying me a coffee - thanks!
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-orange?logo=buy-me-a-coffee)](https://www.buymeacoffee.com/davebollinger)
