"""Convert a VGGT-Prime routing export into the static site's data file."""

import argparse
import csv
from decimal import Decimal
from pathlib import Path


SCENES = {
    "Mount Rushmore": "rushmore",
    "Blue vehicle": "vehicle",
    "Stuffed bear": "bear",
    "Chess room": "chess",
    "Kitchen": "kitchen",
}
MODES = ("mean_pooling_heads", "linear_surrogate_heads", "full_attention_heads")
OUTPUT = Path(__file__).resolve().parents[1] / "static/js/routing-data.js"


def round_heads(counts):
    """Distribute the remaining heads to the largest fractional remainders."""
    rounded = [int(count) for count in counts]
    remaining = 16 - sum(rounded)
    order = sorted(range(len(counts)), key=lambda i: counts[i] - rounded[i], reverse=True)
    for index in order[:remaining]:
        rounded[index] += 1
    return rounded


def import_routing(source):
    scenes = {name: [None] * 24 for name in SCENES}
    with source.open(encoding="utf-8-sig", newline="") as stream:
        for row in csv.DictReader(stream):
            name = row["scene"]
            layer = int(row["layer_index"])
            layers = scenes[name]
            if not 0 <= layer < len(layers) or layers[layer] is not None:
                raise ValueError(f"Invalid or duplicate layer {layer} for {name}")
            counts = [Decimal(row[key]) for key in MODES]
            if min(counts) < 0 or sum(counts) != 16:
                raise ValueError(f"Invalid head counts for {name}, layer {layer}")
            layers[layer] = round_heads(counts)

    lines = [
        "// Imported from the VGGT-Prime routing CSV by scripts/import-routing.py.",
        "// Each layer lists mean pooling, linear surrogate, and full attention.",
        "const routingByScene = {",
    ]
    for name, layers in scenes.items():
        if None in layers:
            raise ValueError(f"Missing layer {layers.index(None)} for {name}")
        lines.append(f"  {SCENES[name]}: [")
        for counts in layers:
            lines.append(f"    {counts},")
        lines.append("  ],")
    lines.append("};")
    OUTPUT.write_text("\n".join(lines) + "\n", encoding="utf-8")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("csv", type=Path)
    import_routing(parser.parse_args().csv)
