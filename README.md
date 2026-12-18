# DRAMAP 3D

**Interactive product visualization, assembly breakdowns and visual estimates**

[Open the live application](https://grisha8607.github.io/dramap/) · [Описание на русском](docs/ru.md)

A customer points to a cabinet in a photo and asks what sits behind the doors. In DRAMAP, the salesperson clicks the cabinet, separates its components and hides a door to reveal the hinges. The workshop can then review the same part names, materials and approximate dimensions in a CSV file.

The furniture example demonstrates a workflow that can be adapted to other manufactured products. The browser brings together a photo, prepared 3D assemblies, a parts list and a separate cost estimate.


## Try the demo

1. **Pick an object.** Click the island, a stool or a cabinet in the photograph. The six models contain 208 selectable elements in total. The three stools share one model.
2. **Explore the assembly.** Drag to rotate, zoom in and move the slider between the assembled and exploded views.
3. **Inspect a part.** Select it in the scene or the list. Isolate it, hide a neighboring panel or restore the full assembly. Export the current model’s parts to CSV.
4. **Build a quote.** Switch to **Estimate**, place markers on a photo and enter quantities, units and USD rates. Print the proposal or choose **Save as PDF** in the browser.

| Kitchen island · worktop, sink and frame | Counter stool · seat, legs and hardware |
| --- | --- |
| ![Exploded kitchen island](docs/island.jpg) | ![Exploded stool](docs/stool.jpg) |

## From a showroom to a workshop

The same interface can serve different teams. A sales specialist can explain what a product includes. A designer can review how its parts fit together. A service technician can point to the exact component a customer needs.

These are examples of **custom deployments**. Each requires product-specific models and verified data.

| Industry | What a team could show | Data to add for that deployment |
| --- | --- | --- |
| Furniture and interiors | Cabinet, drawer or worktop assembly | Panel stock, edge finish, fittings and cut sizes |
| Jewelry | Ring shank, setting, stones and inserts | Alloy, net metal weight, stone sizes and finishing steps |
| Machinery and equipment | Housing, shaft, bearings and seals | Part numbers, tolerances and service references |
| Automotive and spare parts | Replaceable components inside a module | Compatibility, revision and supplier codes |
| Architectural systems | Window sections, profiles and connectors | Profile lengths, glazing options and mounting details |
| Electronics | Enclosure, boards, connectors and fasteners | Board revision, connector type and assembly sequence |

## How it was built

| Tool | Role in DRAMAP |
| --- | --- |
| **Blender 4.3.2 + Python (bpy)** | Creates individual components, bevels and cutouts. Defines assembled positions and the direction in which each part separates. |
| **Python, JSON, gzip and Base64** | Packages mesh vertices, triangle indices, material identifiers and displacement vectors into [kitchen-data.js](kitchen-data.js). |
| **Three.js 0.177.0 + WebGL 2** | Renders the geometry, lighting and procedural finishes. OrbitControls handles navigation. Raycasting identifies the part under the pointer. |
| **JavaScript, HTML, CSS and SVG** | Maps selectable regions onto the photograph, synchronizes selections with the parts list and provides the responsive interface. |
| **Browser APIs** | Decompress model data, store the sample estimate locally, download CSV files and print proposals. |
| **esbuild 0.28.2 + Python** | Bundles the viewer and builds an optional standalone HTML file with the photo, models and scripts embedded. |
| **Playwright + Chromium** | Used during development to check model selection, assembly controls, part visibility, CSV export and estimate editing. |
| **GitHub Pages** | Hosts the static web application. Visitors need a modern browser with WebGL 2. No Blender installation, account or API key is required. |

The browser interpolates each component between its original position and an authored offset. Selecting a mesh highlights the corresponding row. The displayed dimensions come from its assembled, axis-aligned bounding box.

## Run locally

Download the repository and open `index.html`, or serve the folder with Python.

```bash
python -m http.server 8000 --bind 127.0.0.1
```

Open [localhost:8000](http://127.0.0.1:8000/). The compiled viewer is included. To rebuild after editing [viewer-src.js](viewer-src.js), use Node.js and Python.

```bash
npm install --no-save three@0.177.0 esbuild@0.28.2
npx esbuild viewer-src.js --bundle --minify --outfile=viewer.js
python bundle.py
```

The last command produces `DRAMAP-3D.html` for offline presentations. The public package includes the exported scene data. The editable Blender master is separate. See the [Three.js license](THREE-LICENSE.txt).

## Scope and accuracy

The six assemblies were reconstructed from one photograph. Materials, dimensions and hidden connections are illustrative. The CSV describes visible and selectable model elements, not a certified production bill of materials. Validate geometry, tolerances and hardware against engineering drawings before fabrication.

Uploaded photos are used for estimate markers only. They stay in the current browser session and do not generate new 3D models. Prices are entered manually. The sample estimate is stored in the browser. The 3D viewer offers English and Russian controls.
