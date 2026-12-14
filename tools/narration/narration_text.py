"""Reads the narrated strings out of the app's Android string resources, exactly as Android will hand them to the app."""
import hashlib
import re
from pathlib import Path
from xml.etree import ElementTree

RES = Path(__file__).resolve().parents[2] / "app" / "src" / "main" / "res"
LANGUAGES = "en es fr de pt it ar hi zh ja ko ru".split()
NARRATED = re.compile(r"^(?:[a-z_]+_(?:1|2|3|fact)|cheer_[a-f])$")


def unescape(raw: str) -> str:
    """Android string-resource rules: quotes group text, backslash escapes, runs of white space collapse."""
    out, quoted, space, i = [], False, False, 0
    while i < len(raw):
        c = raw[i]
        if c == "\\" and i + 1 < len(raw):
            n = raw[i + 1]
            out.append({"n": "\n", "t": "\t"}.get(n, n))
            space, i = False, i + 2
            continue
        if c == '"':
            quoted, i = not quoted, i + 1
            continue
        if c.isspace() and not quoted:
            space = True
        else:
            if space and out:
                out.append(" ")
            space = False
            out.append(c)
        i += 1
    return "".join(out)


def strings_for(lang: str) -> dict:
    path = RES / ("values" if lang == "en" else f"values-{lang}") / "strings.xml"
    result = {}
    for el in ElementTree.parse(path).getroot().iter("string"):
        name = el.get("name")
        if NARRATED.match(name):
            result[name] = unescape("".join(el.itertext()))
    return result


def clip_id(text: str) -> str:
    """Must match NarrationClips.clipId in the app: first 10 hex digits of the SHA-1 of the UTF-8 text."""
    return hashlib.sha1(text.strip().encode("utf-8")).hexdigest()[:10]
