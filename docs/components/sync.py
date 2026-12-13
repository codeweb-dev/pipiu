"""Refresh the file:// proof data from its canonical sources, or verify with --check."""
import json
import re
import sys
from pathlib import Path

here = Path(__file__).parent
base = here.parent / "foundations"
tokens = json.loads((base / "tokens.json").read_text())
aliases = json.loads((here / "component-tokens.json").read_text())
css = []
for mode, roles in tokens["theme"].items():
    assert roles.keys() == tokens["theme"]["light"].keys()
    values = "".join(f"--{k}:{tokens['neutral'][v]};" for k, v in roles.items())
    css.append(f'[data-theme="{mode}"]{{color-scheme:{mode};{values}}}')

props = {"target": tokens["target"]}
for section in ("radius", "border", "icon"):
    props.update({f"{section}-{k}": v for k, v in tokens[section].items()})
props.update({f"s{v}": v for v in tokens["space"]})
root = [f"--{k}:{v}px;" for k, v in props.items()]
for group, items in aliases.items():
    for name, path in items.items():
        key = path.replace("space.", "s").replace("theme.", "").replace(".", "-")
        assert key in props or key in roles, path
        root.append(f"--{group}-{name}:var(--{key});")
for key, t in tokens["type"].items():
    family = "ui-monospace,monospace" if key == "code" else "ui-rounded,system-ui,sans-serif"
    root.append(f"""--{key}:{t['weight']} {t['size']/16}rem/{t['lineHeight']/t['size']:.5g} "{t['family']}",{family};""")
    if t["letterSpacing"]:
        root.append(f"--{key}-tracking:{t['letterSpacing']/16}rem;")
motion = tokens["motion"]
root.extend(f"--time-{k}:{motion[k]}ms;" for k in ("press", "hover", "micro"))
root.append(f"--scale:{motion['pressScale']};--ease:cubic-bezier({','.join(map(str,motion['easeOut']))});")
shadow = tokens["elevation"]["floating"]
root.append("--floating:" + " ".join(f"{shadow[k]}px" for k in ("x","y","blur","spread"))
            + f" color-mix(in srgb,{shadow['color']} {shadow['opacity']*100}%,transparent);")
css.append(":root{" + "".join(root) + "}")
for grid, inset, gap in zip(tokens["layout"].values(), (16,20,24,24), (48,64,80,96)):
    css.append(f"""@media(min-width:{grid['min']}px){{:root{{--margin:var(--s{grid['margin']});--cap:{grid['max']}px;--gutter:var(--s{grid['gutter']});--cols:{grid['columns']//4};--pad:var(--s{inset});--section:var(--s{gap});}}}}""")
catalog = [line.strip("| ").split(" | ") for line in (here.parent / "SOUND_GUIDELINES.md").read_text().splitlines()
           if re.match(r"^\| \w+ \| [a-z-]+ \| \d+ \|", line)]
assert len(catalog) == len({row[1] for row in catalog}) == 24
data = "<style>\n" + "\n".join(css) + "\n</style>\n"
data += '<script type="application/json" id="catalog">\n' + "\n".join(("[",",\n".join(map(json.dumps,catalog)),"]")) + "\n</script>\n"
# Preserve the white plumage and only separate the band and detached accent on dark.
for pose, accent in (("listening","Music"), ("success","Spark")):
    art = (base / "brand" / (pose + ".svg")).read_text()
    assert 'id="Band"' in art and f'id="{accent}"' in art
    data += f'<template id="{pose}">{art}</template>\n'
proof = here / "review.html"
old = proof.read_text()
start, end = "<!-- sync -->\n", "<!-- end sync -->"
new = old[:old.index(start)+len(start)] + data + old[old.index(end):]
for ref in re.findall(r"var\(--([\w-]+)", new):
    assert f"--{ref}:" in new, ref
if "--check" in sys.argv:
    assert old == new, "Run python3 docs/components/sync.py"
else:
    proof.write_text(new)
