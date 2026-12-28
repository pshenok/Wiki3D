# Credits and licensing

The root MIT license covers original Wiki3D software and developer documentation. The content and third-party files have separate terms.

| Files | Credit and terms |
| --- | --- |
| Original articles and journey text in `docs/locales/en/` | Wiki3D contributors, 2026. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Each article links to a reference. Journey prompts and questions draw on the articles at their stops. Those external publications retain their own rights. |
| `docs/model.bin`, `docs/lite.bin`, anatomical mesh data in `docs/model.js`, `docs/img/*.webp` and `docs/covers/human.webp` | Combined and adapted by Wiki3D contributors. [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Preserve the attribution below, license link and a notice of changes when sharing. |
| Other WebP covers in `docs/covers/` | Original renders by Wiki3D contributors, 2026. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). |
| `docs/solar/land.js` | Public domain land outlines from [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/), converted to an equirectangular grid. |
| Planet orbital periods | [JPL Solar System Dynamics](https://ssd.jpl.nasa.gov/planets/phys_par.html). Planet appearance is procedural. |
| `docs/lib/three.*.js`, `docs/lib/RoomEnvironment.js` | Three.js r179.1 and contributors, [MIT](docs/lib/three.txt). The environment module uses a local import. |
| `docs/lib/meshopt.js` | meshoptimizer by Arseny Kapoulkine, [MIT](docs/lib/MIT.txt). |
| `docs/icons.js` | Lucide and Feather contributors, [license notices](docs/lib/lucide.txt). |
| Manrope font files | [SIL Open Font License](docs/fonts/OFL.txt). |

## Anatomy attribution

BodyParts3D © The Database Center for Life Science (DBCLS), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The adult male reference comes from [open-anatomy-3d](https://github.com/MervinR07/open-anatomy-3d), adapted from [BodyParts3D](https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/). See its [full upstream attribution](docs/lib/credits.txt), which also describes other reference models available upstream. The existing male reference remains the basis of the shared close-ups and motion lessons.

The additional `docs/female.bin`, `docs/female-lite.bin`, `docs/prostate.bin` and `docs/reference-data.js` are adapted from [open-anatomy-3d, revision c050aa7](https://github.com/MervinR07/open-anatomy-3d/tree/c050aa7b1bc56ceed668199b01ea017341928d7b/packages/open-anatomy-3d/models) (CC BY 4.0). The female reference combines fitted BodyParts3D anatomy with [Human Reference Atlas 3D Reference Organs, HuBMAP, Indiana University](https://cdn.humanatlas.io/digital-objects/ref-organ/united-female/v1.10/) (CC BY 4.0) and a [MakeHuman](https://github.com/makehumancommunity/makehuman) body surface (CC0). Wiki3D normalized the display height, simplified and compressed selected meshes, fitted the five Z-Anatomy lung lobes and made an illustrative symmetric pair of mammary glands by reflecting the right mesh. For the illustrative female skeleton and muscles, Wiki3D refitted the shared BodyParts3D surfaces from the male reference to the female proportions and pose, retaining the original female pelvis and diaphragm. These adaptations and their renders are shared under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

The lung lobes and head surface come from [Z-Anatomy](https://github.com/Z-Anatomy/Models-of-human-anatomy) by Gauthier Kervyn, Marcin Zielinski and contributors, based on BodyParts3D, via the [web conversion](https://github.com/SeemaBansal1/3d-human-body-anatomy) by SeemaBansal1. These components are shared under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Only the lung lobes and head surface were taken from that conversion. The kidneys are part of the primary male reference.

Wiki3D adapted, aligned, simplified, regrouped and compressed the meshes and modified colors, lighting, material settings and presentation. The combined anatomy model and its rendered images are shared under CC BY-SA 4.0. Keep author names, source links and changes with redistributions. Retain the upstream license notices for third-party code and fonts.

The educational sources linked from articles include Cleveland Clinic, NASA Science, OpenStax, the FAA and the U.S. Department of Energy. These links do not imply affiliation or endorsement.
