# Victorian padlock portrait

Generated using the built-in image generation tool on 2026-11-29, based on the woman's likeness in the user-supplied reference. Project asset: `victorian-padlock-portrait.png`. The portrait is static; the painted padlock keyhole is the puzzle interaction. The browser texture is oval-mapped; the same image is packed into `blender/still_room.blend` and its GLB export.

Final generation prompt:

> Create a game-ready portrait painting using the attached image solely as the reference for the woman's likeness: same recognizable facial features, dark skin tone rendered in grayscale, long side-parted dark hair. Transform her into a fully clothed Victorian woman in a high-neck dark dress with modest lace collar. Monochrome silver-gray Victorian photographic/oil portrait, aged subtly, believable painted texture. She faces the viewer with a restrained unsettling expression: still, unsmiling, slightly ambiguous, no monstrous features. Waist-up centered composition in a tall oval ornate antique frame. Both hands visibly hold a large old padlock centered on her lower chest. Padlock front faces viewer squarely, broad plain metal face with a clear small keyhole centered at 50% image width and 69% image height, unobscured by hands. Frame fits within image; dark neutral background outside oval. No text, biography, roses, hearts, pink, handbag, additional figures, glowing eyes, tricks, horror effects. This is a static in-game wall portrait; readable face and padlock at small scale. Image portrait aspect ratio 2:3. Keep padlock within oval and avoid excessive black shadows.

Runtime target was aligned to the generated keyhole at approximately 50.7% width and 70.6% height. A larger invisible touch target preserves usability without adding visible graphics.

## Completed-room variant

`victorian-padlock-portrait-complete.png` was edited from the original using the built-in image generation tool. It replaces the texture only after the Still Room final test succeeds; the saved completion flag restores it on reload. Restart this room restores the original. Both images are packed in the Blender source.

Final edit prompt:

> Edit this exact Victorian monochrome oval portrait for the completed-puzzle state in a game. Preserve the woman's identity and facial features, head position and proportions, grayscale aged painted style, background, ornate oval frame, image dimensions/composition, both hands and the large padlock in exactly their current positions. Change only her hairstyle, clothing, necklace and eyelids: hair is now a refined Victorian updo with coiled pinned curls; she wears a tasteful strapless Victorian-inspired evening gown and an elaborate ornate multi-strand gemstone necklace; both eyes now gently fully closed with relaxed eyelids, same reserved unsmiling expression. Nonsexual formal portrait. Keep the padlock keyhole unobscured and in exactly the same image position. No extra objects, no text, no glow, no horror effects. Match original framing exactly so this replaces its texture without movement.
