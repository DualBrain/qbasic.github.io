# Font data attribution

Raw character-generator bitmap data for the virtual terminal's
hardware-accurate text rendering (Phase 5). Each file is a flat binary
array of 1-bit-per-pixel glyph rows, indexed by character code.

## coco3.bin

64 characters x 12 bytes (8x12 cell, 6-bit character code `chr & 0x3F`).

Extracted from `_mc6847_font` in [floooh/chips](https://github.com/floooh/chips)'s
`chips/mc6847.h`, itself sourced from MAME's `ntsc_square_fontdata8x12`
(`devices/video/mc6847.cpp`) -- a reverse-engineered dump of the MC6847
Video Display Generator's internal (hardwired, not a separate ROM chip)
character generator, which the CoCo3's GIME emulates in compatibility
mode. Licensed under the zlib/libpng license (see `chips` repository).

## trs80m4.bin

256 characters x 12 bytes (8x12 cell).

Extracted from the "CG 8" table in [TimothyPMann/xtrs](https://github.com/TimothyPMann/xtrs)'s
`trs_chars.c` -- "the newer CG with international alternate characters,"
sourced from the Reed M4 emulator and checked by the xtrs author against
real Model 4P hardware. xtrs is dual-licensed (1992 Clarendon Hill
Software License + MIT License, Timothy P. Mann 1996-2020).

Confirmed live as a real bug: xtrs's own table stores each row LSB-first
(bit 0 = leftmost pixel) -- the OPPOSITE convention from every other
font here (coco3.bin, msdos*.bin all MSB-first, bit 7 = leftmost) --
which rendered every asymmetric glyph as its own mirror image (e.g. 'F'
looked reversed) while symmetric ones ('A', 'H', space) looked fine,
letting the bug slip past an initial spot-check that happened to only
test symmetric glyphs. Every byte in this file has been bit-reversed
from xtrs's own source at extraction time so the renderer's single
MSB-first assumption (see terminal.ts's buildGlyphAtlas) holds for
every font uniformly -- re-extracting from trs_chars.c in the future
must repeat that bit-reversal.

Codes 128-191 have been overwritten with COMPUTED TRS-80 semigraphics
block patterns, replacing whatever xtrs's CG8 table actually has there
(a set of decorative dice/card/symbol icons -- real, but not what real
LS-DOS/BASIC software actually uses those codes for). Confirmed live
against a real reference screenshot (trs80gp) that CHR$(128) through
CHR$(191) render as a 2-column x 3-row grid of solid block cells, one
of the 64 (2^6) possible fill combinations directly selected by the
code's own low 6 bits (bit 0=top-left, bit 1=top-right, bit 2=mid-left,
bit 3=mid-right, bit 4=bottom-left, bit 5=bottom-right) -- the same
"semigraphics" convention as the MC6847's SG4/SG6 modes (coco3's own,
still-deferred graphics work), except TRS-80's version needs no special
mode switch: the character code alone produces the block, printable
through ordinary PRINT/CHR$ like any other character. This is why no
ROM/font-dump sourcing was needed for these 64 glyphs -- they're a
fixed, algorithmically generated pattern, not stored bitmap data at
all; only the visual "which corner is bit 0" mapping was empirically
checked against the reference screenshot, not literally extracted from
any file.

## msdos.bin

256 characters x 16 bytes (8x16 cell, standard CP437 code page order).
Used for text-only modes (SCREEN 0 and WIDTH's 40-column variant) --
real VGA-era 400-line 80x25 text.

Extracted from the "Modern DOS 8x16" font map in
[susam/pcface](https://github.com/susam/pcface) (`out/moderndos-8x16/fontmap.js`),
based on the "Modern DOS 8x16" font by Jayvee Enaguas, dedicated to the
public domain (CC0 1.0).

## msdos_cga8x8.bin

256 characters x 8 bytes (8x8 cell, CP437 order). Used for the text
overlay on every msdos graphics mode (SCREEN 1/2/7/8/9) -- all of them
are 200 or 350 scanlines tall, which divided by their real row counts
(25, or 43 for SCREEN 9) works out to an 8-line cell, not msdos.bin's
16-line one; using the VGA font there would render text roughly twice
too tall relative to the actual graphics.

Extracted from `out/oldschool-cga-8x8/fontmap.js` in
[susam/pcface](https://github.com/susam/pcface), part of VileR's
"Oldschool PC Font Pack" (int10h.org). Dual-licensed by pcface under
GPLv3 or CC-BY-SA 4.0 International for this content -- used here under
CC-BY-SA 4.0 (attribution: VileR / int10h.org's Oldschool PC Font Pack).

## msdos_ega8x14.bin

256 characters x 14 bytes (8x14 cell, CP437 order). NOT currently wired
into any active rendering -- SCREEN 0 was deliberately kept on the
VGA-style msdos.bin font (400-line/8x16) rather than switched to this
EGA-style one (350-line/8x14); see the virtual-terminal design
discussion. Sourced now anyway since a real EGA-era Tandy target is a
plausible future addition, and having the font already on hand avoids
re-doing this sourcing pass later.

Extracted from `out/oldschool-ega-8x14/fontmap.js` in
[susam/pcface](https://github.com/susam/pcface), same source/license as
msdos_cga8x8.bin above (CC-BY-SA 4.0, VileR / int10h.org).

## msdos_mda9x14.bin

256 characters x 14 rows, 2 bytes/row (9-bit-wide glyph left-aligned into
a 16-bit field: bit 15 is the leftmost pixel, bits 6-0 unused). Used for
SCREEN 3's Hercules-compatible 80x25 text -- the one msdos mode with a
genuinely 9-pixel-wide character cell (720/80 = 9), unlike every other
mode here's 8-pixel cells.

Extracted from `out/oldschool-mda-9x14/fontmap.js` in
[susam/pcface](https://github.com/susam/pcface), same source/license as
msdos_cga8x8.bin above (CC-BY-SA 4.0, VileR / int10h.org).

## coco3_gfx8x8.bin

96 characters (codes $20-$7F) x 8 bytes (8x8 cell, bit 7 = leftmost pixel, glyphs drawn in a 5x7 box).
The character table the Color Computer 3's Super Extended BASIC `HPRINT` command draws from on the high-resolution graphics
screens (ROM $F09D-$F39C, documented in Spectral Associates' "Super Extended BASIC Unravelled II", Appendix B). Used for the text
overlay on the coco3 graphics modes (SCREEN 1/7/2/6) and, byte for byte the same table, by the compiled coco3 runtime
(`src/Basic.CodeGen/Coco/CocoGfxFont8x8.bin`), so the debugger and a compiled program draw identical text.
