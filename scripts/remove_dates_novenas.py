#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
remove_dates_novenas.py

Removes all dates and date-related words from novenas_collection.txt:
  - numeric date strings & years
  - the word "tarehe"
  - month names (Swahili + English)
  - the 7 day-of-week labels used as calendar annotations
  - date annotations on SIKU YA headers
Keeps prayer text intact (generic words like siku / mwaka / mwezi are NOT dates
unless joined to a month name).

Prints a detailed report of everything removed.
"""
import io
import os
import re

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PATH = os.path.join(BASE, "novenas_collection.txt")

with io.open(PATH, encoding="utf-8") as f:
    text = f.read()


def note(message):
    print(message)


def delete_stripped_lines(lines, wanted):
    """Remove every line whose stripped content is exactly in `wanted`."""
    counts = {w: 0 for w in wanted}
    kept = []
    removed = []
    for ln in lines:
        s = ln.strip()
        if s in counts:
            counts[s] += 1
            removed.append(s)
        else:
            kept.append(ln)
    for w, c in counts.items():
        assert c > 0, "Expected line not found: %r" % w
        note("  line-removed : %s  (x%d)" % (w, c))
    return kept


def delete_startswith(lines, prefix, label):
    """Delete whole lines whose stripped content starts with `prefix`."""
    counts = {"hits": 0}
    kept = []
    removed = []
    for ln in lines:
        s = ln.strip()
        if s.startswith(prefix):
            counts["hits"] += 1
            removed.append(s)
        else:
            kept.append(ln)
    assert counts["hits"] > 0, "No line starting with %r found" % prefix
    note("  line-removed (%s) : %d line(s)" % (label, counts["hits"]))
    for r in removed:
        note("      -> %s" % r)
    return kept


def delete_containing(lines, needle, label):
    """Delete whole lines that contain `needle`."""
    kept = []
    removed = []
    for ln in lines:
        if needle in ln:
            removed.append(ln.strip())
        else:
            kept.append(ln)
    assert removed, "No line containing %r found" % needle
    note("  line-removed (%s) : %d line(s)" % (label, len(removed)))
    for r in removed:
        note("      -> %s" % r)
    return kept


def replace_exact(txt, old, new, expected):
    n = txt.count(old)
    assert n == expected, "Expected %d occurrence(s) of %r, found %d" % (expected, old, n)
    note("  in-line replace  : %s" % old)
    note("      -> %s   (x%d)" % (new, n))
    return txt.replace(old, new)


def replace_regex(txt, pattern, repl, expected, desc):
    pat = re.compile(pattern)
    n = len(pat.findall(txt))
    assert n == expected, "Expected %d match(es) for %r, found %d" % (expected, desc, n)
    note("  regex replace    : %s   (x%d)" % (desc, n))
    note("      -> %s" % repl)
    return pat.sub(repl, txt)


print("=" * 72)
print("REPORT - EVERYTHING REMOVED FROM novenas_collection.txt")
print("\n[1] WHOLE DATE LINES REMOVED")
lines = text.split("\n")

exact_lines = [
    "Tarehe ya kukusanywa (Collected): Septemba 6, 2026",   # collection date header
    "10-MARCH-18-MARCH",                                     # NOVENA 06 date range
    # NOVENA 08 per-day headers (weekday + date)
    "(Jumatano) 22/04/2020",
    "(Alhamis) 23/04/2020",
    "(Ijumaa) 24/04/2020",
    "(Jumamosi) 25/04/2020",
    "(Jumapili) 26/04/2020",
    "(Jumatatu) 27/04/2020",
    "(Jumanne) 28/04/2020",
    "(Jumatano) 29/04/2020",
    "(Alhamis) 30/04/2020",
    # NOVENA 09 & 22 per-day headers (identical in both copies)
    "04/05/2022 (JUMATANO)",
    "05/05/2022(ALHAMIS)",
    "06/05/2022 (IJUMAA)",
    "07/05/2022 (JUMAMOSI)",
    "08/05/2022 (JUMAPILI)",
    "09/05/2022 (JUMATATU)",
    "10/05/2022 (JUMANNE)",
    "11/05/2022 (JUMATANO)",
    "12/05/2022 (ALHAMIS)",
    # NOVENA 10 weekday labels (calendar annotations)
    ", IJUMAA",
    ", JUMAMOSI",
    ", JUMAPILI",
    ", JUMATATU",
    ", JUMANNE",
    ", JUMATANO",
    ", ALHAMISI",
    # NOVENA 12 per-day dates
    "29/05/2021",
    "30/05/2021",
    "31/05/2021",
    "01/06/2021",
    "02/06/2021",
    "03/06/2021",
    "04/06/2021",
    "05/06/2021",
    "06/06/2021",
    # NOVENA 18 run dates
    "03/08/2020- 11/08/2021",
]

lines = delete_stripped_lines(lines, exact_lines)
# any standalone TAREHE line (NOVENA 08, 09, 11, 22)
lines = delete_startswith(lines, "TAREHE", "standalone TAREHE lines")
# NOVENA 20 / NOVENA 23 date lines
lines = delete_containing(lines, "August", "NOVENA 20 date line")
lines = delete_startswith(lines, "KUANZA TAREHE", "NOVENA 23 date line")

text = "\n".join(lines)
print("\n[2] MONTH LABELS + DATE RANGES IN NOVENA HEADERS")
# NOVENA 06 - 09
text = replace_exact(text,
    "NOVENA 06  |  MARCH  |  NOVENA KWA MT. YOSEFU MUME WA BIKIRA MARIA",
    "NOVENA 06  |  NOVENA KWA MT. YOSEFU MUME WA BIKIRA MARIA", 1)
text = replace_exact(text,
    "NOVENA 07  |  MARCH  |  SALA YA SIKU THELATHINI KWA MT. YOSEFU",
    "NOVENA 07  |  SALA YA SIKU THELATHINI KWA MT. YOSEFU", 1)
text = replace_exact(text,
    "NOVENA 08  |  APRIL  |  NOVENA YA WAFANYAKAZI KWA MT. YOSEFU MFANYAKAZI (22 Aprili - 01 Mei)",
    "NOVENA 08  |  NOVENA YA WAFANYAKAZI KWA MT. YOSEFU MFANYAKAZI", 1)
text = replace_exact(text,
    "NOVENA 09  |  MAY  |  NOVENA YA BIBI YETU WA FATIMA (04-12 Mei 2022)",
    "NOVENA 09  |  NOVENA YA BIBI YETU WA FATIMA", 1)
# NOVENA 10 - 15
text = replace_exact(text,
    "NOVENA 10  |  MAY  |  NOVENA YA ROHO MTAKATIFU (siku tisa)",
    "NOVENA 10  |  NOVENA YA ROHO MTAKATIFU (siku tisa)", 1)
text = replace_exact(text,
    "NOVENA 11  |  JUNE  |  NOVENA KWA BIKIRA MARIA WA MSAADA WA DAIMA",
    "NOVENA 11  |  NOVENA KWA BIKIRA MARIA WA MSAADA WA DAIMA", 1)
text = replace_exact(text,
    "NOVENA 12  |  JUNE  |  NOVENA YA EKARISTI TAKATIFU - MWILI NA DAMU (29 Mei - 06 Juni 2021)",
    "NOVENA 12  |  NOVENA YA EKARISTI TAKATIFU - MWILI NA DAMU", 1)
text = replace_exact(text,
    "NOVENA 13  |  JUNE  |  NOVENA KWA MOYO MTAKATIFU WA YESU",
    "NOVENA 13  |  NOVENA KWA MOYO MTAKATIFU WA YESU", 1)
text = replace_exact(text,
    "NOVENA 14  |  JUNE  |  NOVENA - MOYO SAFI WA MARIA",
    "NOVENA 14  |  NOVENA - MOYO SAFI WA MARIA", 1)
text = replace_exact(text,
    "NOVENA 15  |  JULY  |  NOVENA YA BIKIRA MARIA WA MLIMA KARMELI",
    "NOVENA 15  |  NOVENA YA BIKIRA MARIA WA MLIMA KARMELI", 1)
# NOVENA 16 - 21
text = replace_exact(text,
    "NOVENA 16  |  AUGUST  |  NOVENA YA BIKIRA MARIA MFUNGUA MAFUNDO (03-11 Mei 2019)",
    "NOVENA 16  |  NOVENA YA BIKIRA MARIA MFUNGUA MAFUNDO", 1)
text = replace_exact(text,
    "NOVENA 17  |  AUGUST  |  NOVENA YA MPALIZWA MBINGUNI (14-22 Agosti)",
    "NOVENA 17  |  NOVENA YA MPALIZWA MBINGUNI", 1)
text = replace_exact(text,
    "NOVENA 18  |  AUGUST  |  NOVENA YA MTAKATIFU FILOMENA (Agosti 2021)",
    "NOVENA 18  |  NOVENA YA MTAKATIFU FILOMENA", 1)
text = replace_exact(text,
    "NOVENA 19  |  SEPTEMBER  |  NOVENA KWA BIKIRA MARIA KICHANGA KITAKATIFU (30 Agosti - 07 Septemba)",
    "NOVENA 19  |  NOVENA KWA BIKIRA MARIA KICHANGA KITAKATIFU", 1)
text = replace_exact(text,
    "NOVENA 20  |  SEPTEMBER  |  KUZALIWA MAMA BIKIRA MARIA (Novena ya Maandalizi 02-08 Septemba)",
    "NOVENA 20  |  KUZALIWA MAMA BIKIRA MARIA (Novena ya Maandalizi)", 1)
text = replace_exact(text,
    "NOVENA 21  |  SEPTEMBER  |  NOVENA YA KUTUKUKA KWA MSALABA (06-14 Septemba)",
    "NOVENA 21  |  NOVENA YA KUTUKUKA KWA MSALABA", 1)
# NOVENA 22 - 26
text = replace_exact(text,
    "NOVENA 22  |  OCTOBER  |  NOVENA YA BIBI YETU WA FATIMA (Oktoba)",
    "NOVENA 22  |  NOVENA YA BIBI YETU WA FATIMA", 1)
text = replace_exact(text,
    "NOVENA 23  |  OCTOBER  |  NOVENA KWA MTAKATIFU YUDA TADE (19-27 Oktoba)",
    "NOVENA 23  |  NOVENA KWA MTAKATIFU YUDA TADE", 1)
text = replace_exact(text,
    "NOVENA 24  |  NOVEMBER  |  NOVENA KWA MEDALI YA MIUJIZA (18-26 Novemba)",
    "NOVENA 24  |  NOVENA KWA MEDALI YA MIUJIZA", 1)
text = replace_exact(text,
    "NOVENA 25  |  NOVEMBER  |  NOVENA KWA BIKIRA MARIA MKINGIWA DHAMBI YA ASILI (29 Novemba - 07 Desemba)",
    "NOVENA 25  |  NOVENA KWA BIKIRA MARIA MKINGIWA DHAMBI YA ASILI", 1)
text = replace_exact(text,
    "NOVENA 26  |  DECEMBER  |  NOVENA KABLA YA NOELI (16-24 Desemba)",
    "NOVENA 26  |  NOVENA KABLA YA NOELI", 1)
print("\n[3] OTHER DATES / MONTHS / TAREHE IN THE BODY")
text = replace_exact(text,
    "#### SALA YA MWISHO IJUMAA 01/05/2020",
    "#### SALA YA MWISHO", 1)
text = replace_exact(text,
    "mwaka 2020.",
    "mwaka.", 1)
text = replace_exact(text,
    "inabadilika kulingana na tarehe ya siku)",
    "inabadilika kulingana na siku)", 2)
text = replace_exact(text,
    "la tano mwezi septemba uliwaahidi watoto",
    "la tano uliwaahidi watoto", 2)
text = replace_exact(text,
    "kurudi mwezi Oktoba pamoja na Mtakatifu Yosefu",
    "kurudi pamoja na Mtakatifu Yosefu", 2)
text = replace_exact(text,
    "Fatima 1917)",
    "Fatima)", 2)
text = replace_exact(text,
    "NOVENA KWA MOYO SAFI WA BIKIRA MARIA (Juni 03 -11, 2021)",
    "NOVENA KWA MOYO SAFI WA BIKIRA MARIA", 1)
text = replace_regex(text,
    r"MFUNGUA MAFUNDO \d{2}/\d{2}/\d{4}\s*\u2013\s*\d{2}/\d{2}/\d{4}",
    "MFUNGUA MAFUNDO",
    1,
    "NOVENA 16 title date range")
text = replace_exact(text,
    "MBINGUNI 6-14 AGOSTI",
    "MBINGUNI", 1)
text = replace_exact(text,
    "KITAKATIFU(30 AGOST -07 SEPTEMBER)",
    "KITAKATIFU", 1)
text = replace_exact(text,
    "Imefasiliwa na Fortunata R Masaka-Rozari Hai 08/09/2021",
    "Imefasiliwa na Fortunata R Masaka-Rozari Hai", 1)
text = replace_exact(text,
    "MSALABA KUANZIA TAREHE 6- 14/9/2020",
    "MSALABA", 1)
# NOVENA 24 title + its date annotation (spans two lines)
text = replace_exact(text,
    "NOVENA YA MEDALI YA MIUJIZA. ( Tarehe: 15 Nov.-23 Nov.\n2021)",
    "NOVENA YA MEDALI YA MIUJIZA.", 1)
# NOVENA 25 title + date + feast-day date
text = replace_exact(text,
    "NOVENA KWA BIKIRA MARIA MKINGIWA DHAMBI YA ASILI: 29 Novemba- 07\nDesemba 2021",
    "NOVENA KWA BIKIRA MARIA MKINGIWA DHAMBI YA ASILI", 1)
text = replace_exact(text,
    "dhambi ya asili \u2013 08 Desemba)",
    "dhambi ya asili)", 1)
# NOVENA 26 title + instructions + closing wishes + intentions
text = replace_exact(text,
    "NOVENA YA NOELI : 16 -24 Disemba 2021",
    "NOVENA YA NOELI", 1)
text = replace_exact(text,
    "(Sali Novena hii kuanzia tarehe 16-24 Disemba.",
    "(Sali Novena hii.", 1)
text = replace_exact(text,
    "Yesu kati ya tarehe 17 na 24 Disemba.",
    "Yesu.", 1)
text = replace_exact(text,
    "mwaka huu 2021 na kuomba Baraka",
    "mwaka huu na kuomba Baraka", 1)
text = replace_exact(text,
    "kwa mwaka ujao 2022.",
    "kwa mwaka ujao.", 1)
text = replace_exact(text,
    "na Mwaka mpya 2022 wenye Furaha",
    "na Mwaka mpya wenye Furaha", 1)
text = replace_exact(text,
    "Kuandaliwa na Rozari Hai Mtandaoni-Tanzania, 2021",
    "Kuandaliwa na Rozari Hai Mtandaoni-Tanzania", 1)
# NOVENA 26 SIKU headers: ### SIKU YA d (dd DISEMBA) -> ### SIKU YA d
text = replace_regex(text,
    r"### SIKU YA (\d+) \(\d+ DISEMBA\)",
    r"### SIKU YA \1",
    9,
    "date annotation on NOVENA 26 SIKU YA headers")

with io.open(PATH, "w", encoding="utf-8", newline="") as f:
    f.write(text)

print("\n" + "=" * 72)
print("DONE.  Updated file written to: %s" % PATH)
print("=" * 72)
print("=" * 72)