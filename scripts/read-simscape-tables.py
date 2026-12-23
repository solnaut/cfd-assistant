"""Read numeric mask defaults from an installed R2026a library for local practice."""
import json
from pathlib import Path
import re
import sys
import xml.etree.ElementTree as ET
from zipfile import ZipFile


def read_defaults(root, folder):
    wanted = set()
    for name in ("core", "liquid", "exchangers", "airAndRefrigerant"):
        payload = json.loads((folder / (name + ".json")).read_text(encoding="utf8"))
        for block in payload["blocks"] if name == "core" else payload:
            wanted.update((block["id"], item[0]) for item in block["params"] if item[3] == "…")

    defaults = {}
    for library in ("simscape/library/m/fl_lib", "battery/library/m/batt_lib",
                    "fluids/library/m/SimscapeFluids_lib"):
        with ZipFile(root / "toolbox/physmod" / (library + ".slx")) as archive:
            for filename in archive.namelist():
                if not filename.startswith("simulink/systems/system_"):
                    continue
                for element in ET.fromstring(archive.read(filename)).findall("Block"):
                    source = element.findtext("P[@Name='SourceFile']")
                    for field in element.findall("Mask/MaskParameter"):
                        key = (source, field.get("Name"))
                        if key not in wanted:
                            continue
                        text = field.findtext("Value", "")
                        if not re.fullmatch(r"(?:repmat)?[\d.,;eE()*+\[\]\s-]+", text):
                            raise ValueError(f"Unexpected table expression for {key}")
                        defaults[key] = text
    if set(defaults) != wanted:
        raise ValueError(f"Missing values for {wanted - set(defaults)}")
    return defaults


if __name__ == "__main__":
    directory = Path(__file__).resolve().parents[1] / "src/knowledge/simscape26"
    values = read_defaults(Path(sys.argv[1]), directory)
    chunks = [{}, {}, {}]
    lengths = [0] * len(chunks)
    for key, text in sorted(values.items(), key=lambda x: -len(x[1])):
        index = lengths.index(min(lengths))
        chunks[index]["/".join(key)] = text
        lengths[index] += len(text)
    for index, tables in enumerate(chunks):
        file = directory / f"tables-{index}.local"
        file.write_text(json.dumps(tables), encoding="utf8")
    print(f"Read {len(values)} local table defaults from {len(set(k[0] for k in values))} blocks")
