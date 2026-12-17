# VGGT-Prime

Local project page for **VGGT-Prime: Compute-Adaptive Mixture-of-Heads for Efficient Visual Geometry Transformers** by Abteen Arab, Guile Wu, Chengjie Huang, and Dongfeng Bai.

## Head routing

The viewer uses whole head counts from the routing CSV, packaged in `static/js/routing-data.js` so the page also works when opening `index.html` locally.

To refresh the data, run `python3 scripts/import-routing.py /path/to/export.csv` from the project root. The importer checks all 24 layers of each scene and verifies that each layer totals 16 heads. For fractional values, it uses the largest remainder method to preserve that total.

## Attribution

Built from the [Academic Project Page Template](https://github.com/eliahuhorwitz/Academic-project-page-template), adapted from [Nerfies](https://nerfies.github.io/). Visual direction follows [VGGT-Ω](https://vggt-omega.github.io/).

The website template is licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Manuscript figures remain supplied research assets.
