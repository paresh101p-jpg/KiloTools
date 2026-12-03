# KiloTools — Blog & Tool Addition Rules

Whenever a new tool is added to `KiloTools` (`tools_catalog.json`) or an existing tool is updated (via mobile skill, GitHub Actions, or local agent):

1. **NO `/tools/` Static Pages**:
   - NEVER create `tools/<slug>/index.html` or any `/tools/` directory pages.

2. **Blog Creation & Update (`blog/` Only)**:
   - When a **new tool** is added, ALWAYS create its guide/blog at `blog/<slug>.html` and add its card to `blog/index.html`.
   - When an **existing tool is updated**, ALWAYS update its corresponding blog at `blog/<slug>.html` and its card in `blog/index.html`.
   - Keep `blog/index.html` cards in the exact same UI as the 4 home-page blog cards (1200/630 thumbnail, colored `cat-tab active` category pill, title, description, and colored `Read Guide →` button). Do NOT add an `All KiloTools utilities` section.

3. **Deploy**:
   - After pushing to GitHub, deploy to Firebase Hosting (`firebase deploy --only hosting`) so `https://kilotools.krishnavibez.in` updates live.
