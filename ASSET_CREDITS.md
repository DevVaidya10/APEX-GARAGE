# 3D Asset Credits

Every 3D model in APEX GARAGE is a real production vehicle, downloaded from a public repository, stored in `client/public/models/<carId>.glb` exactly as downloaded, checksummed (SHA-256) and used under **Creative Commons Attribution 4.0** (`https://creativecommons.org/licenses/by/4.0/`), which permits commercial reuse with credit. Some files were repackaged or modified upstream by the supercar3d project, as its licence notes and the per-model notes below record; APEX GARAGE makes no edits to any model file.

Nothing on this site uses a generic supercar mesh, a relabelled model or an AI-generated vehicle. All gallery images under `client/public/images/cars/<carId>/` are renders captured from these exact GLB files in the APEX GARAGE showroom (see `scripts/render-gallery.mjs`), not stock photography.

All licences were verified on **16 December 2026**. The same data is exposed live by `GET /api/cars/:id/assets` and rendered on the in-app **Credits** page (`/credits`).

---

## Summary

| Vehicle | Model title | Creator | Source | Licence | File size | SHA-256 (first 16) |
| --- | --- | --- | --- | --- | --- | --- |
| Ferrari 458 Italia | Ferrari 458 Italia | vicent091036 | Sketchfab (UID 57bf6cc5…), mirrored in three.js examples | CC BY 4.0 | 1.68 MB | `cafe3f48da6797aa` |
| Ferrari SF90 XX Stradale | 2023 Ferrari SF90 XX Stradale | Ddiaz Design | Sketchfab (UID 2c80c667…), via supercar3d | CC BY 4.0 | 2.57 MB | `412e4b787778bd2d` |
| Ferrari 12Cilindri | 2025 Ferrari 12Cilindri | Ddiaz Design | Sketchfab (UID cb0b42a5…), via supercar3d | CC BY 4.0 | 2.90 MB | `a206b0b7807ed7c6` |
| Lamborghini Aventador LP 700-4 | Lamborghini Aventador with Interior | BlackCube | Sketchfab (UID 36eb1fa5…), via supercar3d | CC BY 4.0 | 7.42 MB | `78bb593ae50bf4b2` |
| Lamborghini Temerario | Lamborghini Temerario (2025) | Harsh Palan | Sketchfab (UID 83bcf28a…), via supercar3d | CC BY 4.0 | 8.00 MB | `ad20b8267ad79d65` |
| McLaren 570S Coupé | 2016 McLaren 570S Coupe | Ddiaz Design | Sketchfab (UID 2396ca2a…), via supercar3d | CC BY 4.0 | 1.52 MB | `abe0311a1c9653d1` |
| McLaren Artura | 2023 McLaren Artura | Ddiaz Design | Sketchfab (UID d393abd8…), via supercar3d | CC BY 4.0 | 3.22 MB | `26a2b3105635c59b` |
| BMW M4 Competition (G82) | Bmw m4 competition | RES1N | Sketchfab (UID 6b4d1393…), via supercar3d | CC BY 4.0 | 2.56 MB | `8d99a55dcfbf8376` |
| BMW M3 Competition (G80) | BMW M3 G80 2025 | Drifter Models | Sketchfab (UID bb30c32d…), via supercar3d | CC BY 4.0 | 10.81 MB | `715c58958b2306fb` |

“supercar3d” = the public GitHub repository [`supercar3d/supercar_3D_asssets`](https://github.com/supercar3d/supercar_3D_asssets). Each model carries its own Sketchfab origin, creator and licence, confirmed both by the repository's `license.txt` and by public Sketchfab API metadata for the model UID.

---

## Attribution lines (copy these when reusing)

### Ferrari 458 Italia
> “Ferrari 458 Italia” by vicent091036, licensed under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/).

- Creator profile: <https://sketchfab.com/vicent091036>
- Source page: <https://sketchfab.com/models/57bf6cc56931426e87494f554df1dab6> (now disabled on Sketchfab; preserved via the Wayback Machine)
- Download used: <https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/models/gltf/ferrari.glb>
- Mirror: <https://github.com/mrdoob/three.js/blob/dev/examples/models/gltf/ferrari.glb>
- Local file: `client/public/models/ferrari-458-italia.glb` — 1,681,572 bytes
- SHA-256: `cafe3f48da6797aa9bde75ca768bc5b57db366575fd233e90df186ae988a876e`
- Modifications: **None by APEX GARAGE.** Loaded as supplied by the three.js examples; interior, steering wheel and wheels are separate meshes used for mesh-anchored hotspots.
- Licence evidence: the Sketchfab page names vicent091036 as creator and displays “Creative Commons Attribution 4.0”; the official three.js examples repository lists the file under CC Attribution 4.0.
- Special note: this is the only model with a calibrated and verified in-cabin camera rig — it powers the interior camera view. (Several other models also contain cabin geometry, but their interior cameras are not calibrated or verified.)

### Ferrari SF90 XX Stradale
> “2023 Ferrari SF90 XX Stradale” (https://skfb.ly/pqNIt) by Ddiaz Design, licensed under CC BY 4.0. Distributed via supercar3d/supercar_3D_asssets.

- Creator profile: <https://sketchfab.com/Ddiaz>
- Source page: <https://sketchfab.com/models/2c80c667232544649328cf3589921bcd>
- Download used: <https://raw.githubusercontent.com/supercar3d/supercar_3D_asssets/main/basic/ferrari/sf90/sf90.glb>
- Local file: `client/public/models/ferrari-sf90-xx.glb` — 2,566,272 bytes
- SHA-256: `412e4b787778bd2d4ea3e463a2c4b2c651c86c511674ec48011e610f92d30308`
- Modifications: the repository's licence file notes the model was modified for the supercar3d project (format/packaging). APEX GARAGE renders the GLB exactly as downloaded.
- Licence evidence: repository `license.txt` plus Sketchfab API metadata for UID `2c80c667232544649328cf3589921bcd`.

### Ferrari 12Cilindri
> “2025 Ferrari 12Cilindri” (https://skfb.ly/p8NQn) by Ddiaz Design, licensed under CC BY 4.0. Distributed via supercar3d/supercar_3D_asssets.

- Creator profile: <https://sketchfab.com/Ddiaz>
- Source page: <https://sketchfab.com/models/cb0b42a5bda844bd8ccd62451f1db427>
- Download used: <https://raw.githubusercontent.com/supercar3d/supercar_3D_asssets/main/basic/ferrari/cilindri/cilindri.glb>
- Local file: `client/public/models/ferrari-12cilindri.glb` — 2,901,212 bytes
- SHA-256: `a206b0b7807ed7c6c8400e5ed4a1820ac4d913b92bce7c27804fcccbfba6f1f5`
- Modifications: format/packaging by the supercar3d project per its licence file; rendered as downloaded.
- Licence evidence: repository `license.txt` plus Sketchfab API metadata for UID `cb0b42a5bda844bd8ccd62451f1db427`.

### Lamborghini Aventador LP 700-4
> “Lamborghini Aventador with Interior” (https://skfb.ly/ovA69) by BlackCube, licensed under CC BY 4.0. Distributed via supercar3d/supercar_3D_asssets.

- Creator profile: <https://sketchfab.com/blackcube>
- Source page: <https://sketchfab.com/models/36eb1fa54a0d4be695d4cd90c30f4ff1>
- Download used: <https://raw.githubusercontent.com/supercar3d/supercar_3D_asssets/main/basic/lamborghini/aventador/aventador.glb>
- Local file: `client/public/models/lamborghini-aventador.glb` — 7,423,384 bytes
- SHA-256: `78bb593ae50bf4b26dcf1e6524a84f62f18d7be86e4243de25e36d2930d59760`
- Modifications: none noted in the repository licence file; rendered as downloaded, not re-textured. The GLB does contain interior geometry (the Sketchfab title is “with Interior”), but no in-cabin camera rig has been calibrated or verified for it, so the interior camera is locked.
- Licence evidence: repository `license.txt` plus Sketchfab API metadata for UID `36eb1fa54a0d4be695d4cd90c30f4ff1`.

### Lamborghini Temerario
> “Lamborghini Temerario (2025)” (https://skfb.ly/pwoVt) by Harsh Palan, licensed under CC BY 4.0. Distributed via supercar3d/supercar_3D_asssets.

- Source page: <https://sketchfab.com/models/83bcf28aade742a3b726c28812fd9672>
- Download used: <https://raw.githubusercontent.com/supercar3d/supercar_3D_asssets/main/basic/lamborghini/temerario/temerario.glb>
- Local file: `client/public/models/lamborghini-temerario.glb` — 8,003,300 bytes
- SHA-256: `ad20b8267ad79d65dec6729fecb8704a163d1ac575b9646ecb3cd3fb8a20568c`
- Modifications: none noted in the repository licence file; rendered as downloaded.
- Licence evidence: repository `license.txt` plus Sketchfab API metadata for UID `83bcf28aade742a3b726c28812fd9672`.

### McLaren 570S Coupé
> “2016 McLaren 570S Coupe” (https://skfb.ly/prYpp) by Ddiaz Design, licensed under CC BY 4.0. Distributed via supercar3d/supercar_3D_asssets.

- Creator profile: <https://sketchfab.com/Ddiaz>
- Source page: <https://sketchfab.com/models/2396ca2aa3ec4f99bf29baba3d7a43cf>
- Download used: <https://raw.githubusercontent.com/supercar3d/supercar_3D_asssets/main/basic/mclaren/570s-2016/570S-2016.glb>
- Local file: `client/public/models/mclaren-570s.glb` — 1,519,012 bytes
- SHA-256: `abe0311a1c9653d1259d5fa8568407424d5da2ebca21194709e55f6877589c23`
- Modifications: none noted in the repository licence file; rendered as downloaded.
- Licence evidence: repository `license.txt` plus Sketchfab API metadata for UID `2396ca2aa3ec4f99bf29baba3d7a43cf`.

### McLaren Artura
> “2023 McLaren Artura” (https://skfb.ly/pqQZX) by Ddiaz Design, licensed under CC BY 4.0. Distributed via supercar3d/supercar_3D_asssets.

- Creator profile: <https://sketchfab.com/Ddiaz>
- Source page: <https://sketchfab.com/models/d393abd807f04d62b96b1bd82119b5d4>
- Download used: <https://raw.githubusercontent.com/supercar3d/supercar_3D_asssets/main/basic/mclaren/artura-2023/artura-2023.glb>
- Local file: `client/public/models/mclaren-artura.glb` — 3,215,216 bytes
- SHA-256: `26a2b3105635c59b7788337561540cffdfe9eda430580177b89f717d7091dc1c`
- Modifications: none noted in the repository licence file; rendered as downloaded.
- Licence evidence: repository `license.txt` plus Sketchfab API metadata for UID `d393abd807f04d62b96b1bd82119b5d4`.

### BMW M4 Competition (G82, 2021)
> “Bmw m4 competition” (https://skfb.ly/pANyt) by RES1N, licensed under CC BY 4.0. Distributed via supercar3d/supercar_3D_asssets.

- Source page: <https://sketchfab.com/models/6b4d1393bd7c437eb6fc37bf937d96b2>
- Download used: <https://raw.githubusercontent.com/supercar3d/supercar_3D_asssets/main/basic/bmw/m4/m4.glb>
- Local file: `client/public/models/bmw-m4-competition.glb` — 2,562,388 bytes
- SHA-256: `8d99a55dcfbf837669191fc3e54717590b9ab1f7149fa9e4fb84fdfce775a42e`
- Modifications: format/packaging by the supercar3d project per its licence file; rendered as downloaded.
- Licence evidence: repository `license.txt` plus Sketchfab API metadata for UID `6b4d1393bd7c437eb6fc37bf937d96b2`.

### BMW M3 Competition (G80, 2025)
> “BMW M3 G80 2025” (https://skfb.ly/pDFVX) by Drifter Models, licensed under CC BY 4.0. Distributed via supercar3d/supercar_3D_asssets.

- Source page: <https://sketchfab.com/models/bb30c32dc0624ca89bd865aed5214ca3>
- Download used: <https://raw.githubusercontent.com/supercar3d/supercar_3D_asssets/main/basic/bmw/m3/m3.glb>
- Local file: `client/public/models/bmw-m3-g80.glb` — 10,805,012 bytes
- SHA-256: `715c58958b2306fb10aa9d906e7e6dd465772464750eeb52a87826788f6504d3`
- Modifications: format/packaging by the supercar3d project per its licence file; rendered as downloaded.
- Licence evidence: repository `license.txt` plus Sketchfab API metadata for UID `bb30c32dc0624ca89bd865aed5214ca3`.

---

## What APEX GARAGE changes (and does not change)

- **Files are unmodified by APEX GARAGE.** The GLB files in `client/public/models/` are byte-for-byte the downloads listed above (some were repackaged or modified upstream by the supercar3d project, as noted per model). Their SHA-256 hashes are recorded in `server/data/cars.json`, `server/data/manifest.json` and exposed via the API.
- **Runtime presentation:** models are scaled uniformly at runtime so their length is 4.6 m on the showroom floor, rotated upright and lit with the stage environment. Nothing is written back to the file.
- **Gallery renders:** `client/public/images/cars/<carId>/*.webp` are screenshots of these models in the showroom stage, converted to WebP. They are derivative images of the CC BY 4.0 models and carry the same attribution obligations.
- **No re-texturing, no paint configurator, no mesh edits.** Finishes are those authored by the creators and are disclosed as such.

---

## Pending marques (no model shown)

Six of ten mapped marques are intentionally empty, each with a documented reason on its page (`/manufacturers/:id`):

| Marque | Status | Why no vehicle is listed |
| --- | --- | --- |
| Porsche | Asset pending | A candidate 911 GLB was rejected: its metadata named a modern “Porsche 911 Carrera 4S” but the mesh/material names (`930_*`) and proportions describe a classic 930 Turbo, and it carried CC BY-SA 4.0 (share-alike, set aside for separate review). |
| Bugatti | Asset pending | The only Bugatti entry in the open repository is a 0-byte placeholder file — not a usable model. |
| Mercedes-AMG | Asset pending | No production Mercedes-AMG GLB/GLTF with verified vehicle identity and licence has been added yet. |
| Audi | Asset pending | No production Audi / Audi Sport model with verified licence has been added yet. |
| Aston Martin | Asset pending | No production Aston Martin GLB/GLTF with verified identity and licence has been located yet. |
| Koenigsegg | Asset pending | No production Koenigsegg GLB/GLTF with verified identity and licence has been obtained yet. |

Each pending dossier lists the target models sought and the checks a replacement must pass (`whatWeNeed`). Fewer verified vehicles are preferred over false coverage.

---

## Other assets

| Asset | Source | Licence |
| --- | --- | --- |
| Draco decoder (`client/public/draco/`) | Google / three.js `DRACOLoader` decoders | Apache License 2.0 |
| Favicon & Apex logo | Original APEX GARAGE artwork | Project original |
| Typography | Bebas Neue (Dharma Type), Manrope (Mikhail Sharanda), JetBrains Mono (JetBrains) via Fontsource | SIL Open Font License 1.1 |
| Specification sources | Manufacturer pages, Wikipedia, NHTSA vPIC and other references cited per value | Listed per vehicle in `server/data/cars.json → sources` |
