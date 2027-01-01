"""Make public/points.js: what Bastok's conquest overseers trade for Conquest Points, and the guild point gear, for the
Points tab.

The Conquest Point list, costs, ranks and national placement come from the server's table
(scripts/globals/conquest.lua); names, texts, icons and stats as in make_sparks.py. The guild pieces and their Guild
Point costs are from BG Wiki's craft pages (read 1 January 2027), typed in below. Items data.js, desc.js and sparks.js
already hold are not repeated.

    python tools/make_points.py [server folder] [world monitor folder] [client folder]
"""
import json
import re
import sys

import make_sparks as ms

# furniture and the event ciphers are left out
SKIP = re.compile(r"CIPHER|CHAIR")

# craft: Novice belt (10,000), Journeyman piece (70,000), Craftsman ring (80,000), Artisan apron (100,000)
GUILDS = {
    "Smith": ["blacksmiths_belt", "smithys_mitts", "smiths_ring", "blacksmiths_apron"],
    "Gold": ["goldsmiths_belt", "shaded_spectacles", "goldsmiths_ring", "goldsmiths_apron"],
    "Alchemy": ["alchemists_belt", "caduceus", "alchemists_ring", "alchemists_apron"],
    "Wood": ["carpenters_belt", "carpenters_gloves", "carpenters_ring", "carpenters_apron"],
    "Cloth": ["weavers_belt", "magnifying_spectacles", "tailors_ring", "weavers_apron"],
    "Leather": ["tanners_belt", "tanners_gloves", "tanners_ring", "tanners_apron"],
    "Bone": ["boneworkers_belt", "protective_spectacles", "bonecrafters_ring", "boneworkers_apron"],
    "Cooking": ["culinarians_belt", "chefs_hat", "chefs_ring", "culinarians_apron"],
}


def item_ids():
    text = (ms.SERVER / "scripts/enum/item.lua").read_text("utf-8")
    return {name: int(i) for name, i in re.findall(r"^\s*(\w+)\s*=\s*(\d+),", text, re.M)}


def conquest_rows(ids):
    """[[rank (0 = any), Conquest Points, place (0 = any, 1 = first, 2 = first or second), item id]] for Bastok."""
    text = (ms.SERVER / "scripts/globals/conquest.lua").read_text("utf-8")
    common = text[text.index("local overseerInvCommon ="):text.index("local overseerInvNation =")]
    nation = text[text.index("local overseerInvNation ="):]
    bastok = nation[nation.index("[xi.nation.BASTOK] ="):nation.index("[xi.nation.WINDURST] =")]
    rows = []
    for line in (common + bastok).splitlines():
        m = re.search(r"cp =\s*(\d+), lvl =\s*\d+, item = xi\.item\.(\w+)(.*)\}", line)
        if not m or SKIP.search(m.group(2)):
            continue
        cp, name, rest = int(m.group(1)), m.group(2), m.group(3)
        rank = re.search(r"rank =\s*(\d+)", line)
        place = re.search(r"place =\s*(\d+)", rest)
        rows.append([int(rank.group(1)) if rank else 0, cp, int(place.group(1)) if place else 0, ids[name]])
    return sorted(rows, key=lambda r: (r[0], r[1] if not r[0] else r[2] != 0))


def main():
    ids = item_ids()
    cp = conquest_rows(ids)
    guilds = {craft: [ids[name.upper()] for name in names] for craft, names in GUILDS.items()}
    wanted = sorted({r[3] for r in cp} | {i for row in guilds.values() for i in row})
    sparks = json.loads((ms.PUB / "sparks.js").read_text("utf-8").split("window.SHOP=", 1)[1].rstrip().rstrip(";"))
    have = ms.held("data.js") | {int(k) for k in sparks["items"]}
    described = ms.held("desc.js") | {int(k) for k in sparks["desc"]}
    items, desc = ms.describe(wanted, have, described)
    out = {"cp": cp, "guilds": guilds, "items": items, "desc": desc}
    (ms.PUB / "points.js").write_text(
        "// What Bastok's overseers trade for Conquest Points [rank, points, national placement, item id], the guild\n"
        "// point gear by craft, and the items the other data files lack. Made by tools/make_points.py.\n"
        f"window.POINTS={json.dumps(out, ensure_ascii=False, separators=(',', ':'))};\n", "utf-8", newline="\n")
    print(f"{len(cp)} conquest rows, {len(wanted)} items, {len(items)} new to the guide, {len(desc)} new texts")


if __name__ == "__main__":
    sys.exit(main())
