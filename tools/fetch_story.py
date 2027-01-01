"""Fetch the pictures of the Story tab and the banner of every tab from BG Wiki.

PEOPLE are portraits for the character cards, SCENES are wide pictures (places, official art), BANNERS are the picture
strip on top of each tab. The wiki's MediaWiki API gives the address of a scaled copy of each; they are fetched in one
polite queue and kept in .cache/story/, so a changed crop needs no new request. It writes:

    public/img/story/<slug>.webp    people up to 520, scenes up to 1100 wide
    public/img/banner/<tab>.webp    the strip on top of each tab
    public/storypics.js             window.STORYPICS = {name: [file, width, height]}

All are screenshots and artwork of FINAL FANTASY XI (c) SQUARE ENIX uploaded to BG Wiki; the page credits both.
Standard library and Pillow only.

    python tools/fetch_story.py
"""
import io
import json
import re
import time
import urllib.parse
import urllib.request
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
PUB = ROOT / "public"
RAW = ROOT / ".cache" / "story"
API = "https://www.bg-wiki.com/api.php"
AGENT = "ffxi-trial-guide/1.0 (fan guide; fetches a few pictures once)"

# name on the page -> (BG Wiki file, then the part of the picture to use when not all: left, top, right, bottom from 0 to 1)
PEOPLE = {
    'Altana': ('Altana.jpg',),
    'Promathia': ('Promathia.jpg',),
    'Shadow Lord': ('Shadow Lord 3.png',),
    'Lion': ('Lion 1.png',),
    'Zeid': ('Zeid 1.png',),
    'Volker': ('Volker.jpg', 0.1, 0.12, 0.9, 0.85),
    'Cornelia': ('Cornelia.jpg', 0, 0.1, 1, 0.78),
    'Aldo': ('Aldo.jpg', 0, 0.085, 1, 0.6),
    'Gilgamesh': ('Gilgamesh.jpg', 0.05, 0.14, 0.95, 1),
    "Kam'lanaut": ("Kam'lanaut 1.png",),
    "Eald'narche": ("Eald'narche 1.png",),
    "Yve'noile": ("Yve'noile.png",),
    'Prishe': ('Prishe Trust.jpg', 0.08, 0, 0.92, 1),
    'Ulmia': ('Ulmia.png',),
    "Selh'teus": ('Selhteus Trust.jpg', 0.1, 0, 0.9, 1),
    'Tenzen': ('Tenzen 1.png',),
    "Esha'ntarl": ("Esha'ntarl.png", 0, 0.04, 1, 0.66),
    'Louverance': ('Louverance.png',),
    'Bahamut': ('Bahamut 1.png',),
    'Phoenix': ('Phoenix.jpg',),
    'Aphmau': ('Aphmau.jpg', 0, 0.03, 1, 0.58),
    'Razfahd': ('Razfahd.png', 0, 0.03, 1, 0.62),
    'Luzaf': ('Luzaf trust.jpg', 0.1, 0, 0.9, 1),
    'Naja Salaheem': ('Naja Salaheem 1.png',),
    'Gessho': ('Gessho.jpg', 0, 0, 1, 0.72),
    'Alexander': ('Alexander 1.png',),
    'Odin': ('Odin 1.png',),
    'Lilisette': ('Lilisette 1.png',),
    'Cait Sith': ('Cait Sith.jpg',),
    'Lady Lilith': ('Lady Lilith.png',),
    'Atomos': ('Atomos.jpg',),
    'Seed Crystal': ('Seed Crystal.jpg', 0, 0.1, 1, 0.95),
    'Moogle': ('Moogle 1.png',),
    'Shantotto': ('Shantotto 1.png',),
    'Domina Shantotto': ('Shantotto 2.png',),
    'Joachim': ('Joachim.png', 0, 0.055, 1, 0.68),
    'Shinryu': ('Shinryu.jpg', 0.12, 0, 0.88, 1),
    'Arciela': ('Arciela.png',),
    'Ygnas': ('Ygnas Trust.jpg', 0.1, 0, 0.9, 1),
    'Teodor': ('Teodor.png',),
    'Morimar': ('Morimar.png', 0.12, 0.2, 0.95, 0.85),
    'August': ('August.png', 0.25, 0, 0.85, 1),
    'Darrcuiln': ('Darrcuiln.jpg', 0.17, 0, 0.83, 1),
    'Balamor': ('Balamor Trust.jpg', 0.1, 0, 0.9, 1),
    'Hades': ('Hades-godmode.jpg',),
    'Iroha': ('Iroha.png',),
    'Cloud of Darkness': ('Cloud of Darkness.jpg', 0.28, 0, 0.72, 1),
    'Siren': ('Siren (Monster).jpg', 0, 0.1, 1, 0.5),
    'Gumbah': ('Gumbah.jpg', 0, 0.07, 1, 0.8),
    'Raebrimm': ('Raebrimm.png', 0.2, 0, 0.85, 1),
    'Gloom Phantom': ('Gloom Phantom.png', 0.2, 0, 0.8, 1),
}
SCENES = {
    "tvr-sky": "Voracious Resurgence7-2-1.png", "zitah": "The Sanctuary of Zi'Tah Area.jpg",
    "gods": "Hall of the Gods header.jpg", "bastok": "Bastok Markets Fountain.jpg", "davoi": "Davoi header.jpg",
    "upper-jeuno": "Upper Jeuno header.jpg", "zvahl": "Castle Zvahl Keep Area.jpg",
    "xarcabard-s": "Xarcabard (S) header.jpg", "oztroja": "Castle Oztroja header.jpg",
    "delkfutt": "Upper Delkfutt's Tower header.jpg", "beadeaux": "Beadeaux header.jpg", "feiyin": "Fei'Yin header.jpg",
    "qubia": "Qu'Bia Arena header.jpg", "xarcabard": "Xarcabard Area.jpg", "throne": "Throne Room Area.jpg",
    "zilart-art": "Rise of the Zilart box.jpg", "norg": "Norg header.jpg", "rancor": "Den of Rancor header.jpg",
    "uggalepih": "Temple of Uggalepih header.jpg", "fulcrum": "Stellar Fulcrum header.jpg",
    "romaeve": "Ro'Maeve header.jpg", "laloff": "La'Loff Amphitheater header.jpg", "altaieu": "Al'Taieu header.jpg",
    "promyvion": "Promyvion - Holla header.jpg", "safehold": "Tavnazian Safehold header.jpg",
    "riverne": "Cape Riverne.jpg", "maw": "The Shrouded Maw header.png", "sacrarium": "Sacrarium Area.jpg",
    "psoxja": "Pso'Xja header.jpg", "movalpolos": "Oldton Movalpolos header.jpg", "linn": "Monarch Linn header.jpg",
    "paradox": "Empyreal Paradox header.jpg", "whitegate": "Aht Urhgan Whitegate header.jpg",
    "alzahbi": "Al Zahbi header.jpg", "ashu-talif": "The Ashu Talif header.jpg", "aydeewa": "Aydeewa.jpg",
    "mamook": "Mamook.jpeg", "arrapago": "Reefpic.jpg", "hazhalm": "Hazhalm Testing Grounds header.jpg",
    "wajaom": "Wajaom Woodlands header.jpg", "alzadaal": "Alzadaal Undersea Ruins header.jpg", "nyzul": "AreaNyzul.JPG",
    "zvahl-s": "Castle Zvahl Keep (S) header.jpg", "batallia-s": "Batallia Downs (S) header.jpg",
    "cait": "Wings of the Goddess Quests Header.png", "sandoria-s": "Southern San dOria-S-img.jpg",
    "lavaule": "La Vaule S Header.jpg", "jeuno": "Ru'Lude Gardens Area.jpg",
    "beaucedine-s": "Beaucedine Glacier (S) header.jpg", "echoes": "Walk of Echoes header.jpg",
    "crystal-sky": "A Crystalline Prophecy Official Screenshots (1).jpg",
    "acp-crystal": "A Crystalline Prophecy Official Screenshots (2).jpg",
    "acp-boy": "A Crystalline Prophecy Official Screenshots (6).jpg", "amk-art": "A Moogle Kupo d'Etat Artwork.jpg",
    "grotto": "Sea Serpent Grotto header.jpg", "asa-art": "A Shantotto Ascension Artwork.jpg",
    "fullmoon": "Full Moon Fountain header.jpg", "crystal-song": "A Crystalline Prophecy Official Screenshots (3).jpg",
    "abyssea-vunkerl": "Abyssea - Vunkerl header.jpg", "abyssea-latheine": "Abyssea - La Theine header.jpg",
    "abyssea-konschtat": "Abyssea - Konschtat header.jpg", "latheine": "La Theine Plateau Area.jpg",
    "abyssea-tahrongi": "Abyssea - Tahrongi header.jpg", "abyssea-paradox": "Abyssea - Empyreal Paradox header.jpg",
    "adoulin-city": "AdoulinCG1.jpg", "ceizak": "CeizakBattlegrounds 3.png", "hennetiel": "ForetdeHennetiel3.png",
    "adoulin-council": "AdoulinCouncil.jpg", "adoulin-jungle": "AdoulinCG2.jpg", "library": "CelenniaLibrary.jpg",
    "turris": "Ra'Kaznar Turris Zone.jpg", "rala": "RalaWaterways5.png", "rov-art": "RhapsodiesIllust.jpg",
    "qufim": "Qufim Island header.jpg", "escha-zitah": "EschaZi'Tah.png", "escha-ruaun": "EschaRu'Aun.png",
    "reisenjima": "Reisenjima.jpg", "tvr-art": "VoraciousResurgenceAmada.jpg", "windurst": "Windurst Woods header.jpg",
    "tvr-ball": "Voracious Resurgence3-4-1.png", "tvr-scorpion": "Voracious Resurgence4-2-1.png",
    "tvr-sea": "Voracious Resurgence5-5-1.png", "tvr-sword": "Voracious Resurgence6-3-2.png",
    "tvr-rebirth": "Voracious Resurgence10-6-1.png", "tvr-past": "Voracious Resurgence8-2.png",
    "tvr-odin": "Voracious Resurgence10-6-3.png", "tvr-chaos": "Voracious Resurgence11-1-1.png",
    # the Missions tab
    "zeruhn": "Zeruhn Mines Area.jpg", "gustaberg": "South Gustaberg Area.jpg", "palborough": "Palborough Mines Area.jpg",
    "konschtat": "Konschtat Highlands Area.jpg", "gusgen": "Gusgen Mines header.jpg", "waughroon": "Waughroon Shrine Area.jpg",
    "quicksand": "Quicksand Caves header.jpg", "kuftal": "Kuftal Tunnel header.jpg", "rabao": "Rabao header.jpg",
    "ronfaure": "West Ronfaure-view.jpg", "tomb": "King Ranperre's Tomb header.jpg", "ghelsba": "Ghelsba Outpost header.jpg",
    "ordelle": "Ordelle's Caves header.jpg", "horlais": "Horlais Peak header.jpg", "oubliette": "Bostaunieux Oubliette-view.jpg",
    "batallia": "Batallia Downs header.jpg", "horutoto": "Inner Horutoto Ruins header.jpg", "esaruta": "East Sarutabaruta header.jpg",
    "wsaruta": "West Sarutabaruta header.jpg", "giddeus": "Giddeus header.jpg", "shakhrami": "Maze of Shakhrami header.jpg",
    "tahrongi": "Tahrongi Canyon Area.jpg", "toraimarai": "Toraimarai Canal header.jpg", "balga": "Balga's Dais header.jpg",
    "walls": "Windurst Walls header.jpg", "boyahda": "The Boyahda Tree header.jpg", "kazham": "Kazham header.jpg",
}
# tab -> (BG Wiki file, height of the middle of the strip, 0 top to 1 bottom)
BANNERS = {
    "now": ("Bastok Markets Fountain.jpg", .5), "plan": ("Konschtat Highlands Area.jpg", .4), "job": ("Rolanberry Fields header.jpg", .5),
    "roe": ("Mhaura header.jpg", .5), "points": ("Windurst Woods header.jpg", .5), "login": ("Port Jeuno header.jpg", .5),
    "camps": ("Buburimu Peninsula header.jpg", .35), "trust": ("La Theine Plateau Area.jpg", .4), "fast": ("Meriphataud Mountains header.jpg", .5),
    "mounts": ("East Sarutabaruta header.jpg", .5), "gear": ("Selbina header.jpg", .5), "craft": ("South Gustaberg Area.jpg", .5),
    "caps": ("Ru'Lude Gardens Area.jpg", .5), "rov": ("RhapsodiesIllust.jpg", .45), "terms": ("The Sanctuary of Zi'Tah Area.jpg", .5),
    "rules": ("Valkurm Dunes header.jpg", .5), "story": ("Voracious Resurgence11-2-8.png", .5),
    "missions": ("Metalworks-consuls.jpg", .5),
}


def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": AGENT}), timeout=40) as r:
        return r.read()


def slug(name):
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")


def fetch(files):
    """{wiki file: path of the kept copy}; asks the wiki only for the ones not kept yet."""
    RAW.mkdir(parents=True, exist_ok=True)
    paths = {f: RAW / (slug(f) + ".bin") for f in files}
    todo = [f for f in files if not paths[f].exists()]
    for i in range(0, len(todo), 40):
        q = urllib.parse.urlencode({"action": "query", "prop": "imageinfo", "iiprop": "url", "iiurlwidth": "1100", "format": "json",
                                    "formatversion": "2", "titles": "|".join("File:" + f for f in todo[i:i + 40])})
        d = json.loads(get(API + "?" + q))["query"]
        was = {n["to"]: n["from"] for n in d.get("normalized", [])}
        for p in d["pages"]:
            f = was.get(p["title"], p["title"])[5:]
            if not p.get("imageinfo"):
                print("  not on the wiki:", f)
                continue
            info = p["imageinfo"][0]
            paths[f].write_bytes(get(info.get("thumburl") or info["url"]))
            time.sleep(.25)
    return {f: p for f, p in paths.items() if p.exists()}


def holes(im):
    """Empty the larger pure white spots inside a figure: backdrop seen between an arm and a body."""
    white = im.convert("RGB").convert("L").point(lambda v: 255 if v >= 253 else 0)
    solid = im.getchannel("A").point(lambda v: 255 if v > 200 else 0)
    white = ImageChops.multiply(white, solid)
    alpha, least = im.getchannel("A"), im.width * im.height // 1500
    for x in range(0, im.width, 5):
        for y in range(0, im.height, 5):
            if white.getpixel((x, y)) == 255:
                ImageDraw.floodfill(white, (x, y), 128)
                spot = white.point(lambda v: 255 if v == 128 else 0)
                if spot.histogram()[255] > least:
                    alpha = ImageChops.subtract(alpha, spot.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(.6)))
                white = white.point(lambda v: 0 if v == 128 else v)
    im.putalpha(alpha)


def cut(im, name):
    """The figure without a plain white or already empty backdrop, trimmed, and True; else the picture as it is, and False."""
    im = im.convert("RGBA")
    empty = im.getchannel("A").histogram()[0] / (im.width * im.height)
    if 0 < empty < .05:   # a photo with rounded corners
        d = round(min(im.size) * .03)
        return im.crop((d, d, im.width - d, im.height - d)).convert("RGB"), False
    if im.getchannel("A").getextrema()[0] == 255:
        rgb = im.convert("RGB")
        w, h = rgb.size
        corners = [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)]
        if sum(min(rgb.getpixel(c)) > 244 for c in corners) < 3:
            return im.convert("RGB"), False
        mark = (255, 0, 255)
        edge = [(x, y) for x in range(0, w, 12) for y in (0, h - 1)] + [(x, y) for y in range(0, h, 12) for x in (0, w - 1)]
        for c in edge:
            if min(rgb.getpixel(c)) > 244 and rgb.getpixel(c) != mark:
                ImageDraw.floodfill(rgb, c, mark, thresh=26)
        back = ImageChops.difference(rgb, Image.new("RGB", rgb.size, mark)).convert("L").point(lambda v: 255 if v else 0)
        im.putalpha(back.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.7)))
    if name not in ("Altana", "Promathia"):   # those two have white parts of their own
        holes(im)
    box = im.getchannel("A").point(lambda v: 255 if v > 30 else 0).getbbox()
    return (im.crop(box) if box else im), True


def main():
    have = fetch(sorted({v[0] for v in PEOPLE.values()} | set(SCENES.values()) | {f for f, _ in BANNERS.values()}))
    for folder in ("story", "banner"):
        (PUB / "img" / folder).mkdir(parents=True, exist_ok=True)
        for old in (PUB / "img" / folder).iterdir():
            old.unlink()
    pics = {}
    for name, (f, *part) in PEOPLE.items():
        l, t, r, b = part or (0, 0, 1, 1)
        if f not in have:
            continue
        im = Image.open(io.BytesIO(have[f].read_bytes()))
        im, figure = cut(im, name)
        im = im.crop((round(im.width * l), round(im.height * t), round(im.width * r), round(im.height * b)))
        im.thumbnail((520, 520))
        out = PUB / "img" / "story" / f"{slug(name)}.webp"
        im.save(out, "WEBP", quality=84)
        pics[name] = [f"img/story/{out.name}", im.width, im.height] + ([1] if figure else [])
    for name, f in SCENES.items():
        if f not in have:
            continue
        im = Image.open(io.BytesIO(have[f].read_bytes())).convert("RGB")
        im.thumbnail((1100, 1000))
        out = PUB / "img" / "story" / f"s-{name}.webp"
        im.save(out, "WEBP", quality=80)
        pics[name] = [f"img/story/{out.name}", im.width, im.height]
    for tab, (f, mid) in BANNERS.items():
        if f not in have:
            continue
        im = Image.open(io.BytesIO(have[f].read_bytes())).convert("RGB")
        h = min(im.height, round(im.width * .36))
        top = round((im.height - h) * mid)
        im.crop((0, top, im.width, top + h)).save(PUB / "img" / "banner" / f"{tab}.webp", "WEBP", quality=80)
    (PUB / "storypics.js").write_text(
        "// Pictures of the Story tab from BG Wiki (FINAL FANTASY XI (c) SQUARE ENIX). Made by tools/fetch_story.py.\n"
        "// name: [file, width, height, 1 if cut out]\nwindow.STORYPICS = " + json.dumps(pics, ensure_ascii=False, separators=(",", ":")) + ";\n",
        encoding="utf-8")
    print(len(pics), "story pictures,", sum(p.stat().st_size for p in (PUB / "img" / "story").iterdir()) // 1024, "KB")


if __name__ == "__main__":
    main()
