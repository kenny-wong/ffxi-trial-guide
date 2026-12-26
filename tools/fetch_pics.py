"""Fetch a picture of every Trust, trial job and mount from BG Wiki, for the Trust, Job and Mounts tabs.

Trust pages carry a screenshot named "<Name> Trust.jpg" (or "trust"); for a few nation Trusts the wiki has only the
NPC's own "<Name>.jpg". Job pages carry the job's artwork "<Job>.jpg". The mount pictures are named one by one in MOUNTS:
riding screenshots where the wiki has one, else the monster itself; login banners have their caption strip cut off.
The script asks BG Wiki's MediaWiki API for the pictures on each page (50 titles a request, redirects followed),
takes those, and fetches a scaled copy of each one at a time with a pause. It writes:

    public/img/trust/<slug>.webp, public/img/job/<slug>.webp, public/img/mount/<slug>.webp
    public/pics.js   window.PICS = {src, trust: {name: [file, wiki page]}, job: {name: [file, wiki page]},
                     mount: {name: [file, wiki page, 1 if cut out on white]}}

The pictures are screenshots and artwork of Final Fantasy XI (c) Square Enix uploaded to BG Wiki; the page credits
both. Pictures already saved are kept (delete them to fetch again). Standard library and Pillow only.

    python tools/fetch_pics.py [--wait 0.8]
"""
import argparse
import io
import json
import re
import time
import urllib.parse
import urllib.request
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
PUB = ROOT / "public"
API = "https://www.bg-wiki.com/api.php"
WIKI = "https://www.bg-wiki.com/ffxi/"
AGENT = "ffxi-trial-guide/1.0 (fan guide; fetches a few pictures once)"

# name on the page -> BG Wiki page title
TRUSTS = {n: n for n in ["Naji", "Valaineral", "Mihli Aliapoh", "Tenzen", "Adelheid", "Joachim", "Excenmille", "Kupipi",
                         "Halver", "Semih Lafihna", "Ayame", "Curilla", "Nanaa Mihgo", "Volker", "Trion", "Ajido-Marujido",
                         "Iron Eater", "Shantotto"]}
TRUSTS.update({"Shantotto II": "Cipher: Shantotto II", "Amchuchu": "Cipher: Amchuchu", "Rughadjeen": "Cipher: Rughadjeen",
               "Karaha-Baruha": "Cipher: Karaha", "Naja Salaheem": "Cipher: Naja", "Lion": "Cipher: Lion",
               "Rongelouts": "Cipher: Rongelouts", "Lhe Lhangavo": "Cipher: Lhe", "Zeid": "Cipher: Zeid", "Luzaf": "Cipher: Luzaf",
               "Najelith": "Cipher: Najelith", "Robel-Akbel": "Cipher: Robel-Akbel", "Teodor": "Cipher: Teodor",
               "Abenzio": "Cipher: Abenzio", "Darrcuiln": "Cipher: Darrcuiln", "Sakura": "Cipher: Sakura",
               "Star Sibyl": "Cipher: S. Sibyl", "Kuyin Hathdenna": "Cipher: Kuyin", "Brygid": "Cipher: Brygid"})
JOBS = {j: j for j in ["Warrior", "Monk", "White Mage", "Black Mage", "Red Mage", "Thief", "Paladin", "Dark Knight",
                       "Beastmaster", "Bard", "Ranger"]}
# name on the page -> (BG Wiki file, BG Wiki page, part of the height to keep, cut out on white)
MOUNTS = {
    "Raptor": ("Mount.jpg", "Raptor Mount", 1, 0), "Ixion": ("Ixion Mount.png", "Ixion Mount", 0.85, 0),
    "Buffalo": ("Category-Buffalo.jpg", "Category:Mounts", 1, 1), "Tiger": ("Category-Tiger.jpg", "Category:Mounts", 1, 1),
    "Crab": ("500pt en.png", "Category:Mounts", 0.85, 0), "Red Crab": ("14791 5.jpg", "Category:Mounts", 1, 0),
    "Bomb": ("500pt en july.png", "Category:Mounts", 0.85, 0), "Crawler": ("500pt en sept.png", "Category:Mounts", 0.85, 0),
    "Sheep": ("Sheepmount.jpg", "Category:Mounts", 1, 0), "Chocobo": ("Category-Chocobo.jpg", "Category:Chocobo", 1, 1),
    "Fenrir": ("Fenrirmount.jpg", "Category:Mounts", 1, 0), "Morbol": ("Category-Morbol.jpg", "Category:Mounts", 1, 1),
    "Levitus": ("LevitusMount.png.jpg", "Category:Mounts", 1, 0), "Omega": ("Omega.jpg", "Category:Mounts", 1, 1),
}


def api(**params):
    params.update(format="json", formatversion="2")
    req = urllib.request.Request(API + "?" + urllib.parse.urlencode(params), headers={"User-Agent": AGENT})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)


def page_images(titles):
    """{asked title: (final page title, [file titles])}, following redirects."""
    out = {}
    for i in range(0, len(titles), 50):
        chunk = titles[i:i + 50]
        d = api(action="query", prop="images", imlimit="max", redirects="1", titles="|".join(chunk))["query"]
        alias = {}
        for n in d.get("normalized", []) + d.get("redirects", []):
            alias[n["from"]] = n["to"]
        pages = {p["title"]: [im["title"] for im in p.get("images", [])] for p in d["pages"]}
        for t in chunk:
            final = t
            while final in alias:
                final = alias[final]
            out[t] = (final, pages.get(final, []))
    return out


def pick(name, files, kind):
    first = name.split()[0].split("-")[0].lower()
    if kind == "trust":
        good = [f for f in files if re.search(r"trust\.(jpe?g|png)$", f, re.I) and "icon" not in f.lower()]
        good.sort(key=lambda f: (first not in f.lower(), len(f)))   # the one named after the Trust first
    else:
        good = [f for f in files if f.lower() == f"file:{name.lower()}.jpg" or f.lower() == f"file:{name.lower()}.png"]
    return good[0] if good else None


def thumbs(files, width):
    """{file title: scaled picture URL}."""
    out = {}
    for i in range(0, len(files), 50):
        d = api(action="query", prop="imageinfo", iiprop="url", iiurlwidth=str(width), titles="|".join(files[i:i + 50]))
        for p in d["query"]["pages"]:
            info = (p.get("imageinfo") or [{}])[0]
            if info.get("thumburl") or info.get("url"):
                out[p["title"]] = info.get("thumburl") or info["url"]
    return out


def slug(name):
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--wait", type=float, default=0.8, help="seconds between picture downloads")
    args = ap.parse_args()
    pics = {"src": WIKI, "trust": {}, "job": {}, "mount": {}}
    for kind, names, width, box in (("trust", TRUSTS, 240, (160, 160)), ("job", JOBS, 360, (240, 240))):
        folder = PUB / "img" / kind
        folder.mkdir(parents=True, exist_ok=True)
        found = page_images(list(names.values()))
        chosen = {}
        missing = []
        for name, title in names.items():
            final, files = found[title]
            f = pick(name, files, kind)
            if f:
                chosen[name] = (f, final)
            else:
                missing.append((name, final, files))
        # no Trust picture on the page: a "<Name> Trust.jpg" elsewhere on the wiki, else the page's "<Name>.jpg"
        direct = thumbs([f"File:{name} Trust.jpg" for name, _, _ in missing], width) if missing else {}
        for name, final, files in missing:
            plain = [f for f in files if f.lower() in (f"file:{name.lower()}.jpg", f"file:{final.lower()}.jpg")]
            if f"File:{name} Trust.jpg" in direct:
                chosen[name] = (f"File:{name} Trust.jpg", final)
            elif plain:
                chosen[name] = (plain[0], final)
            else:
                print(f"  no {kind} picture for {name} ({final})")
        urls = thumbs([f for f, _ in chosen.values()], width)
        for name, (f, final) in chosen.items():
            out = folder / f"{slug(name)}.webp"
            if not out.exists():
                if f not in urls:
                    print(f"  no URL for {f}")
                    continue
                req = urllib.request.Request(urls[f], headers={"User-Agent": AGENT})
                with urllib.request.urlopen(req, timeout=60) as r:
                    im = Image.open(io.BytesIO(r.read())).convert("RGB")
                im.thumbnail(box)
                im.save(out, "WEBP", quality=82)
                time.sleep(args.wait)
            pics[kind][name] = [f"img/{kind}/{out.name}", final]
        print(f"{kind}: {len(pics[kind])} of {len(names)} pictures")
    fetch_mounts(pics["mount"], args.wait)
    (PUB / "pics.js").write_text(
        "// Pictures of Trusts, jobs and mounts from BG Wiki (FINAL FANTASY XI (c) SQUARE ENIX). Made by tools/fetch_pics.py.\n"
        "window.PICS = " + json.dumps(pics, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")

def fetch_mounts(pics, wait):
    folder = PUB / "img" / "mount"
    folder.mkdir(parents=True, exist_ok=True)
    urls = thumbs([f"File:{f}" for f, _, _, _ in MOUNTS.values()], 600)
    for name, (f, page, keep, cut) in MOUNTS.items():
        out = folder / f"{slug(name)}.webp"
        if not out.exists():
            if f"File:{f}" not in urls:
                print(f"  no URL for {f}")
                continue
            req = urllib.request.Request(urls[f"File:{f}"], headers={"User-Agent": AGENT})
            with urllib.request.urlopen(req, timeout=60) as r:
                im = Image.open(io.BytesIO(r.read())).convert("RGBA")
            flat = Image.new("RGB", im.size, "white")
            flat.paste(im, mask=im)
            flat = flat.crop((0, 0, flat.width, round(flat.height * keep)))
            flat.thumbnail((480, 360))
            flat.save(out, "WEBP", quality=82)
            time.sleep(wait)
        pics[name] = [f"img/mount/{out.name}", page] + ([1] if cut else [])
    print(f"mount: {len(pics)} of {len(MOUNTS)} pictures")


if __name__ == "__main__":
    main()
