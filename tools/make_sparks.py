"""Make public/sparks.js: everything Isakoth trades for Sparks of Eminence, for the Isakoth tab.

The menu and the Spark costs come from the server's spark shop (scripts/globals/sparkshop.lua), the level, jobs, slot,
damage, delay and shop sell price from its item tables, and the names, texts and icons from the retail game client
through the World monitor's reader. Items data.js and desc.js already hold are not repeated. Icons are written to
public/img/items/.

    python tools/make_sparks.py [server folder] [world monitor folder] [client folder]
"""
import json
import re
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PUB = ROOT / "public"
XIFO = ROOT.parent / "xifo"
SERVER = Path(sys.argv[1]) if len(sys.argv) > 1 else XIFO / "xifo-server"
MONITOR = Path(sys.argv[2]) if len(sys.argv) > 2 else XIFO / "xifo-world-monitor"
CLIENT = sys.argv[3] if len(sys.argv) > 3 else r"C:\Program Files (x86)\PlayOnline\SquareEnix\FINAL FANTASY XI"

sys.path[:0] = [str(MONITOR), str(MONITOR / "atlas" / "tools")]
import item_details  # noqa: E402
import world_monitor_items as wi  # noqa: E402

# the shop's own menus; 11 and above 12 are currency swaps, which hand over no item
MENUS = range(1, 13)


def shop_menu():
    """[[menu, item id, Sparks]] in the shop's order."""
    enum = dict(re.findall(r"^\s*(\w+)\s*=\s*(\d+),", (SERVER / "scripts/enum/item.lua").read_text("utf-8"), re.M))
    menu, cat = [], None
    for line in (SERVER / "scripts/globals/sparkshop.lua").read_text("utf-8").splitlines():
        head = re.match(r"\s*\[(\d+)\]\s*=\s*(--.*)?$", line)
        if head:
            cat = int(head.group(1))
            continue
        row = re.search(r"cost\s*=\s*(\d+),\s*id\s*=\s*([\w.]+)", line)
        if row and cat in MENUS:
            iid = row.group(2)
            iid = enum[iid.split(".")[-1]] if iid.startswith("xi.") else iid
            menu.append([cat, int(iid), int(row.group(1))])
    return menu


def table(name, pattern):
    text = (SERVER / "sql" / f"{name}.sql").read_text("utf-8", errors="replace")
    return {int(m.group(1)): m.groups()[1:] for m in re.finditer(pattern, text, re.M)}


def held(file):
    """The item ids data.js or desc.js already hold."""
    text = (PUB / file).read_text("utf-8")
    body = text[text.index("{"):text.rindex("}") + 1]
    data = json.loads(body)
    return {int(k) for k in data.get("items", data)}


def describe(ids, have, described):
    """(items, desc) for the ids: a row for each item not in `have`, a text for each not in `described`."""
    basic = item_details.read_item_basic(SERVER)
    equip = table("item_equipment",
                  r"^INSERT INTO `item_equipment` VALUES \((\d+),'(?:[^'\\]|\\.)*',(\d+),\d+,(\d+),\d+,\d+,\d+,(\d+),")
    weapon = table("item_weapon",
                   r"^INSERT INTO `item_weapon` VALUES \((\d+),'(?:[^'\\]|\\.)*',(\d+),\d+,\d+,\d+,\d+,\d+,\d+,(\d+),(\d+),")
    icons = PUB / "img" / "items"
    cache = Path(tempfile.gettempdir()) / "ffxi-trial-sparks"
    en = wi.Items(CLIENT, cache_dir=str(cache / "en"))
    ja = item_details.JaItems(CLIENT, cache_dir=str(cache / "ja"))

    items, desc, missing = {}, {}, []
    for iid in ids:
        e, j = en.text(iid) or {}, ja.text(iid) or {}
        _type, _stack, flags, _ah, sell = basic.get(iid, (0, 1, 0, 0, 0))
        if iid not in described:
            bits = (1 if flags & 1 else 0) | (2 if flags & 2 else 0)
            desc[iid] = [(e.get("desc") or "").strip(), j.get("desc") or "", bits,
                         0 if flags & item_details.FLAGS["FLAG_NOSALE"] else sell]
        if iid in have:
            continue
        if not e.get("name"):
            missing.append(iid)
            continue
        icon = icons / f"{iid}.png"
        if not icon.exists():
            png = en.icon_png(iid)
            if png:
                icon.write_bytes(png)
        row = {"en": e["name"], "ja": j.get("name") or "", "ic": 1 if icon.exists() else 0}
        if iid in equip:
            level, jobs, slot = (int(x) for x in equip[iid])
            row.update(lv=level, jobs=jobs, slot=slot)
        if iid in weapon:
            skill, delay, dmg = (int(x) for x in weapon[iid])
            if skill:
                row.update(sk=skill)
            row.update(delay=delay, dmg=dmg)
        items[iid] = row

    if missing:
        sys.exit(f"the client has no name for {missing}")
    return items, desc


def main():
    menu = shop_menu()
    ids = sorted({iid for _, iid, _ in menu})
    items, desc = describe(ids, held("data.js"), held("desc.js"))
    out = {"menu": menu, "items": items, "desc": desc}
    (PUB / "sparks.js").write_text(
        "// What Isakoth trades for Sparks of Eminence: [menu, item id, Sparks], and the items data.js and desc.js lack.\n"
        "// Made by tools/make_sparks.py.\n"
        f"window.SHOP={json.dumps(out, ensure_ascii=False, separators=(',', ':'))};\n", "utf-8", newline="\n")
    print(f"{len(menu)} rows, {len(ids)} items, {len(items)} new to the guide, {len(desc)} new texts")


if __name__ == "__main__":
    main()
