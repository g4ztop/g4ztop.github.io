const fs = require('fs');
const path = require('path');

// Bumped whenever style.css or script.js changes, so browsers can't serve a
// stale copy of either after a deploy.
const assetVersion = ['style.css', 'script.js']
  .map(f => Math.floor(fs.statSync(path.join(__dirname, f)).mtimeMs))
  .reduce((a, b) => Math.max(a, b), 0)
  .toString(36);

// ─── Project data ────────────────────────────────────────────────────────────
// mediaDir points at media/<dir>. Structured dirs have images/ (+ images/thumbs/)
// and video/ subfolders; legacy dirs are flat. Hero = bg-* image if present,
// else first video, else first image.
const projects = [
  {
    slug: 'effectmaker',
    title: 'YOUTUBE: EFFECT MAKER',
    year: '2025–Present',
    role: 'Creative Technologist',
    client: 'Google (YouTube)',
    tags: ['YouTube', 'Product Design', 'GenAI', 'AR Effects', 'Mini-Games'],
    metaDescription: 'Creative Technologist on YouTube Effect Maker (effects.youtube.com): authored all 41 official starter templates and shaped Make with AI style direction and quality guardrails.',
    youtube: ['tgtT9IaCOmU'],
    exclude: [
      'channel_page_preview_poster.webp',
      'desktop_preview_poster.webp',
      'shorts_preview_poster.webp',
      'landing_footer_image.webp',
      'maxresdefault.webp',
    ],
    description: `YouTube Effect Maker (effects.youtube.com) is YouTube's free, browser-based creation studio that lets creators design, preview, and publish custom AR effects, face filters, and playable mini-games for YouTube Shorts. Sitting directly between UX design, product, and engineering as a Creative Technologist, I turn creative concepts into working interactive prototypes and help shape how everyday creators make visual experiences.

I designed and built all 41 official Effect Maker starter templates—spanning playable all-ages mini-games (3D Stacking Game, World Defender, Block Smash, Farm Card Match, Mountain Climber, Horse Race, Ice Cream Game, Trivia, Maze Runner), 3D face wearables and AR toys (Astronaut Helmet, Character Builder, UFO, Fossil Finder), and generative AI starter templates—stress-testing visual node scripting, face/body segmentation, and real-time mobile performance budgets.

Alongside hands-on template authoring, I shaped the visual style direction, creative evaluation criteria, prompts, and art-direction guardrails behind Make with AI and Effect Maker's generative AI features so creators can generate polished, expressive effects from simple descriptions. Recognized with the YouTube North Star Award and Google AI Award (2026).`,
    mediaDir: 'effect-maker',
    cardImage: 'media/effect-maker/images/maxresdefault.webp',
    cardSub: '41 official templates, mini-games & Make with AI',
    links: [
      { label: 'Launch Effect Maker', url: 'https://effects.youtube.com' },
      { label: 'Official Showcase Video', url: 'https://www.youtube.com/watch?v=tgtT9IaCOmU' },
      { label: 'Get Started Docs', url: 'https://support.google.com/youtube/answer/16524316' },
      { label: 'Make with AI Guide', url: 'https://support.google.com/youtube/answer/16524177' },
    ],
    customOverviewHtml: `<section class="case-overview" data-review-id="case-overview" aria-label="Effect Maker overview, role pillars, and live samples">
      <p class="case-deck">Authored all 41 official starter templates and shaped the visual style direction, prompts, and art-direction guardrails for YouTube Effect Maker’s generative AI creation tools.</p>
      <dl class="case-facts">
        <div><dt>41 Official Templates</dt><dd>Designed and built playable AR mini-games, 3D wearables, particle toys, and GenAI starter templates shipped on effects.youtube.com.</dd></div>
        <div><dt>Make with AI Art Direction</dt><dd>Shaped the creative output quality, style direction, prompts, and art-direction guardrails powering conversational prompt-to-effect creation.</dd></div>
        <div><dt>Design → Eng Bridge</dt><dd>Turns UX and product concepts into working browser prototypes, stress-testing node scripting and real-time Shorts performance budgets.</dd></div>
      </dl>
      <div class="proj-links" style="margin-top:18px;flex-wrap:wrap;gap:8px;">
        <a href="https://www.youtube.com/effect/678b0596-0000-271f-bc5b-582429c9e25c" target="_blank" rel="noopener noreferrer">Try Sample 01 ↗</a>
        <a href="https://www.youtube.com/effect/68128982-0000-2106-99ce-14223bc76426" target="_blank" rel="noopener noreferrer">Try Sample 02 ↗</a>
        <a href="https://www.youtube.com/effect/67d4673b-0000-233c-b229-089e0828f448" target="_blank" rel="noopener noreferrer">Try Sample 03 ↗</a>
        <a href="https://www.youtube.com/effect/667cf54c-0000-2a96-8350-883d24f1f71c" target="_blank" rel="noopener noreferrer">Try Sample 04 ↗</a>
        <a href="https://www.youtube.com/effect/66f3086d-0000-2fb6-af18-f4f5e80d9a08" target="_blank" rel="noopener noreferrer">Try Sample 05 ↗</a>
      </div>
    </section>`,
    // Creator sample clips are vertical Shorts footage; the promo previews
    // (channel_page_preview, desktop_preview, shorts_preview) stay 16:9.
    portraitVideos: f => f.endsWith('_labeled_v2.webm'),
    heroCaption: 'Platform reel — interactive AR effects, playable mini-games, and Shorts camera experiences on YouTube Effect Maker.',
    captions: {
      'studio-01-make-with-ai': 'Make with AI — conversational prompt-to-effect studio where I shaped the visual style direction, prompts, and art-direction guardrails for creator-friendly generation.',
      'studio-02-3d-stacking-viewport': 'Live Effect Maker 3D editor — my "3D stacking game" official template showing scene hierarchy (face-tracked plate, falling pancakes/eggs, win particles), 3D viewport, live Shorts preview, and node graph.',
      'studio-03-visual-node-graph': 'No-code Visual Scripting system — triggers, logic, control flow, and modular subgraphs powering playable mini-games under real-time mobile budgets.',
      'desktop_preview': 'Browser-based Effect Maker authoring studio — live scene preview, assets, and node scripting.',
      'channel_page_preview': 'Published creator effects surfaced directly on YouTube channel pages for instant Shorts try-on.',
      'shorts_preview': 'Real-time mobile Shorts camera preview — validating shader budgets and interactive triggers.',
    },
    templateShowcase: {
      heading: 'Official Effect Maker Templates — Authored by Mitchell Craft (20 of 41 Featured)',
      note: 'Playable all-ages AR mini-games, 3D wearables, and generative AI starter templates shipped live in YouTube Effect Maker.',
      moreNote: 'Additional official templates authored on effects.youtube.com: Light switch · Foggy mirror · Redrawer · Versatile particles · Ski goggle sparkle · Planet aura · Seashell crown · AI photoreal image · AI timeline · Glossy makeup · Makeup switcher · 3D accessory switcher · Random item ranking · This or that · Drawing · Fairy looks · Notebook doodle art · Future reveal · Fast food meal · Old soul vs. new gen · AI video transformation.',
      items: [
        { file: '01-astronaut-helmet.webp', title: 'Astronaut helmet', category: '3D Face Wearable' },
        { file: '02-fossil-finder.webp', title: 'Fossil finder', category: 'Interactive AR Toy' },
        { file: '03-trivia.webp', title: 'Trivia', category: 'Playable Quiz Game' },
        { file: '04-farm-card-match.webp', title: 'Farm card match', category: 'Memory Mini-Game' },
        { file: '05-mountain-climber.webp', title: 'Mountain climber', category: 'Arcade Mini-Game' },
        { file: '06-horse-race.webp', title: 'Horse race', category: 'Playable Mini-Game' },
        { file: '07-spin-match.webp', title: 'Spin match', category: 'Slot Mini-Game' },
        { file: '08-world-defender.webp', title: 'World defender', category: 'Arcade Shooter' },
        { file: '09-block-smash.webp', title: 'Block smash', category: 'Puzzle Mini-Game' },
        { file: '10-donut-clear.webp', title: 'Donut clear', category: 'Head-Tracked Game' },
        { file: '11-character-builder.webp', title: 'Character builder', category: 'Stylized AR Avatar' },
        { file: '12-ufo.webp', title: 'UFO', category: '3D Head Accessory' },
        { file: '13-maze-runner.webp', title: 'Maze runner', category: '3D Maze Game' },
        { file: '14-3d-stacking-game.webp', title: '3D stacking game', category: '3D Physics Game' },
        { file: '15-ice-cream-game.webp', title: 'Ice cream game', category: 'Catch Mini-Game' },
        { file: '16-ai-scene-transformation.webp', title: 'AI scene transformation', category: 'GenAI Style · Scene' },
        { file: '17-ai-stylized-video.webp', title: 'AI stylized video', category: 'GenAI Style · Clay' },
        { file: '18-ai-transformation.webp', title: 'AI transformation', category: 'GenAI Style · 3D' },
        { file: '19-ai-randomizer.webp', title: 'AI randomizer', category: 'GenAI Randomizer' },
        { file: '20-ai-head-gesture-quiz.webp', title: 'AI head gesture quiz', category: 'GenAI Hero Maker' },
      ],
    },
    splitCommunityClips: {
      heading: 'Creator Ecosystem — Community Effects Built on Effect Maker',
      note: 'Public Shorts effects created by independent creators using Effect Maker, illustrating the platform’s real-time visual range and interactive capabilities.',
      match: item => item.type === 'video' && item.file.endsWith('_labeled_v2.webm'),
    },
  },
  {
    slug: 'ai-art-control',
    title: 'AI ART DIRECTION & CONTROL',
    subtitle: 'Custom LoRA Lookdev, Verification & TopoForm',
    year: '2025–2026',
    role: 'Creative Technologist & Systems Architect',
    client: 'Personal R&D · Provenance · TopoForm',
    tags: ['GenAI', 'Art Direction', 'ComfyUI', 'LoRA', 'Blender Python'],
    metaDescription: 'Personal 2025–2026 R&D pairing custom FLUX/Z-Image-Turbo LoRA lookdev in ComfyUI with deterministic verification (Provenance) and procedural Blender quad modeling (TopoForm).',
    customOverviewHtml: `<section class="case-overview" data-review-id="case-overview" aria-label="AI Art Direction & Control overview">
      <p class="case-deck">Artist-first generative workflows paired with strict visual quality bars—knowing when to steer AI models and when to use deterministic procedural code.</p>
      <dl class="case-facts">
        <div><dt>Style Consistency (LoRA)</dt><dd>Custom FLUX / Z-Image-Turbo LoRA training and ComfyUI graphs holding stylized character appeal and lighting across 10+ scenes.</dd></div>
        <div><dt>Quality Gates (Provenance)</dt><dd>Automated silhouette IoU checks and deterministic verification layers separating ready assets from rework.</dd></div>
        <div><dt>When Not to Use AI (TopoForm)</dt><dd>Procedural Python/bmesh Blender reconstruction producing 71.95% quads, 0 n-gons, and 0 non-manifold edges—zero generative 3D.</dd></div>
      </dl>
    </section>`,
    description: `Generative AI is only useful in real art production when creative directors can hold a consistent style guide, keep expressive silhouette appeal, and tell the difference between an asset that is ready, one that needs artist rework, and a problem where AI is simply the wrong tool. This ongoing 2025–2026 personal R&D tracks all three layers in one pipeline.

On the stylized lookdev side, I train custom FLUX and Z-Image-Turbo LoRAs locally in ComfyUI to explore tactile, all-ages character worlds—testing how directional velvet nap, soft silhouette readability, physical grounding, and expressive comedic timing hold together across varied NYC environments and generative video motion loops ("Second Wind" and "Spin Cycle").

Where clean topology matters—hard-surface props, UV layouts, and engine-ready meshes—generative 3D still produces unusable triangle soup. I built TopoForm, an open-source Blender 5.x plugin written purely in deterministic Python (bmesh) that reconstructs clean, quad-first geometry (71.95% quads, 0 n-gons, 0 non-manifold edges, 0.94 reference silhouette IoU) paired with automated verification overlays modeled on my work co-founding Provenance.`,
    mediaDir: 'ai-art-control',
    cardImage: 'media/ai-art-control/images/thumbs/bg-01-harlem-velvet-duo.webp',
    cardSub: 'Custom LoRA lookdev, ComfyUI & TopoForm deterministic 3D',
    heroCaption: 'Stylized generative motion study ("Second Wind") — holding tactile velvet lookdev and playful comedic silhouette across motion frames.',
    captions: {
      '02-velvet-spin-cycle': 'Generative character motion study ("Spin Cycle") — stylized comedic timing and lighting continuity in a laundromat scene.',
      '01-velvet-nyc-contact-sheet': 'Custom Style-1 LoRA consistency test across 10 NYC scenes — locking velvet material response, silhouette appeal, and grounding under varied daylight & night rain.',
      '02-velvet-dumbo-walk': 'High-res character lookdev study — directional velvet nap, silhouette readability, and real-world cobblestone contact.',
      '03-comfyui-style1-graph': 'Production ComfyUI node graph driving repeatable Style-1 LoRA inference (LoraLoader, KSampler, VAE Decode).',
      '04-topoform-4panel-showcase': 'When AI is the wrong tool — TopoForm deterministic Python/bmesh reconstruction: Reference View (0.94 IoU), 3/4 Hero (71.95% quads), clean wireframe (0 n-gons, 0 NM), packed UVs + decals.',
      '05-topoform-wireframe': 'TopoForm quad-first topology — predictable edge loops and deformation/engine readiness vs. generative-3D triangle soup.',
      '06-topoform-iou-diff': 'Automated QA verification overlay — quantitative reference-vs-render silhouette diff (0.94 IoU) mirroring Provenance’s verification gates.',
    },
    links: [
      { label: 'GitHub (@g4ztop)', url: 'https://github.com/g4ztop' },
    ],
  },
  {
    slug: 'miumiu',
    title: 'MIU MIU FALL/WINTER 2024',
    subtitle: 'RECEPTION!',
    year: '2024',
    role: 'VFX Artist',
    client: 'Miu Miu',
    director: 'Cécile B. Evans',
    tags: ['Fashion', 'VFX', '3D Animation'],
    studio: 'INCworks',
    metaDescription: '3D VFX and procedural particle animations by Mitchell Craft (INCworks) for Cécile B. Evans\'s film "RECEPTION!" at Miu Miu Fall/Winter 2024 in Paris.',
    youtube: ['V8d6T4rRZ1U'],
    description: `As a VFX Artist with INCworks Studio, I created 3D assets, animations, and procedural simulations for "RECEPTION!", the short film and multi-screen installation directed by Cécile B. Evans for Miu Miu's Fall/Winter 2024 Paris Fashion Week presentation. Set in a repurposed parliament data center after a global digital storage crisis, the film follows one of the last living human translators (Guslagie Malanda) as her memories escape across the physical show space.

To translate Evans's concept of rogue, migrating digital memories into screen-ready visual effects, I authored bespoke 3D sequences and particle simulations—including a procedural static system engineered to behave with the emergent flocking dynamics of a starling murmuration. The technical setup balanced fine-grained artistic control with high-resolution multi-screen delivery across irregular architectural surfaces.

Premiering on March 5, 2024 inside Auguste Perret's concrete Palais d'Iéna, the installation ran before and throughout the Miu Miu Fall/Winter 2024 runway show and was released as an 11-minute Director's Cut on Miu Miu's official YouTube channel, drawing international coverage from Cultured and Numéro.`,
    mediaDir: 'miu-miu-fall-winter-2024',
    cardSub: 'RECEPTION! — Directed by Cécile B. Evans',
    cardImage: 'media/miu-miu-fall-winter-2024/images/bg-01-429753658_18425388745049890_4814345837404597800_n-topaz-enhance-2x.webp',
    cardZoom: 1.32,
    heroCaption: 'Multi-screen runway film "RECEPTION!" inside Palais d’Iéna for Miu Miu Fall/Winter 2024.',
    captions: {
      '02-MAIN-SECTION': 'Procedural murmuration static simulation and 3D sequences authored for the Paris runway installation.',
      '03-52702927': 'Runway installation playback across Palais d’Iéna architectural screens.',
      '04-316617052': '3D visual effects integration alongside live performance.',
      '01-429665158': 'On-site Paris Fashion Week multi-screen installation still.',
      '02-miumiunux': 'Color-graded production frame — Miu Miu FW24.',
      '03-miumiunux': 'Color-graded production frame — spatial screen composition.',
      '04-miumiunux': 'Color-graded production frame — visual effects lookdev.',
    },
    links: [
      { label: 'Miu Miu FW24 Show', url: 'https://www.miumiu.com/us/en/editorial/fall-winter-2024-show.html' },
      { label: 'Director\'s Cut (YouTube)', url: 'https://www.youtube.com/watch?v=V8d6T4rRZ1U' },
      { label: 'Cultured Magazine', url: 'https://www.culturedmag.com/article/2024/03/05/cecile-b-evans-miu-miu-fall-winter-2024-show-palais-diena' },
      { label: 'Numéro', url: 'https://numero.com/art-design/cecile-b-evans-film-defile-miu-miu-palais-iena-miuccia-prada-t/' },
    ],
  },
  {
    slug: 'moncler',
    title: 'MONCLER × SALEHE BEMBURY',
    subtitle: 'Moncler ēquipements',
    year: '2023',
    role: 'Lead VFX Artist',
    client: 'Moncler',
    director: 'Hala Matar',
    tags: ['Fashion Campaign', 'VFX', 'CG'],
    studio: 'INCworks',
    metaDescription: 'Lead VFX by Mitchell Craft (INCworks) building CG forest environments in Blender, SpeedTree, and Nuke for Moncler × Salehe Bembury\'s 2023 campaign.',
    youtube: ['HgMMMktXVLw'],
    videoFirst: true,
    exclude: ['03-'], // cropped repeat of the hero shot
    cardImage: 'media/moncler-x-salehe-bembury/images/bg-01-Moncler_SaleheBembury_FW23_0660_VFX_Retouched.webp',
    description: `As Lead VFX Artist at INCworks Studio, I directed the CG environment pipeline for the July 2023 Moncler Genius × Salehe Bembury ("Moncler ēquipements") campaign. Tasked with realizing lush, mist-wrapped wilderness worlds around the campaign's photography and motion plates, I translated art direction into photorealistic botanical sets tailored for large-format luxury print and out-of-home display.

Using SpeedTree for procedural foliage growth, Blender for environment assembly, lighting, and look development, and Nuke for multi-pass compositing and atmospheric integration, the team built dense forest canopies matching the rain-soaked lighting and color palette of the shoot. The pipeline prioritized high-resolution plate fidelity and clean render-layer separation for billboard-scale retouching.

Released globally on July 14, 2023 alongside Hala Matar's campaign film and Lauren Kim's photography, the imagery anchored major out-of-home billboard installations across Los Angeles and New York City and was featured in Hypebeast, Highsnobiety, Vogue Singapore, and Flaunt.`,
    mediaDir: 'moncler-x-salehe-bembury',
    cardSub: 'CG environments for a global fashion campaign',
    heroCaption: 'Final retouched CG forest key visual — SpeedTree foliage, Blender lookdev, and Nuke atmospheric integration.',
    captions: {
      '01-Photo-Jul-21': 'Out-of-home billboard installation showcasing CG forest lookdev at city scale.',
      '02-Photo-Jul-21': 'Nighttime billboard documentation — Moncler × Salehe Bembury July 2023 rollout.',
      '04-Photo-Jul-17': 'Daytime out-of-home billboard placement in Los Angeles / NYC.',
      '05-Photo-Jul-17': 'Large-format print & OOH botanical fidelity check.',
      '06-Photo-Jul-25': 'Street-level billboard placement — Moncler ēquipements campaign.',
      '07-Photo-Jul-21': 'Full-scale illuminated outdoor installation.',
    },
    links: [
      { label: 'Moncler Genius Page', url: 'https://www.moncler.com/en-us/genius/moncler-genius/moncler-x-salehe-bembury' },
      { label: 'Campaign Film', url: 'https://www.youtube.com/watch?v=HgMMMktXVLw' },
      { label: 'Highsnobiety', url: 'https://www.highsnobiety.com/p/moncler-salehe-bembury-release-date-price-shop-links/' },
      { label: 'Hypebeast', url: 'https://hypebeast.com/2023/7/salehe-bembury-moncler-genius-collection-release-info' },
    ],
  },
  {
    slug: 'megan',
    title: 'MEGAN THEE STALLION',
    subtitle: 'Cobra',
    year: '2023',
    role: 'VFX Artist',
    director: 'Douglas Bernardt',
    studio: 'INCworks',
    tags: ['Music Video', 'VFX', '3D'],
    metaDescription: '3D VFX, custom environments, and 3D snake animation by Mitchell Craft (INCworks & ThermoNuclear) for Megan Thee Stallion\'s "Cobra" music video.',
    youtube: ['DOZNRoL0310'],
    youtubeStart: 43,
    videoFirst: true,
    description: `As VFX Artist with INCworks Studio in partnership with Los Angeles post-production house ThermoNuclear, I contributed custom 3D environments, snake animation, and visual effects for Megan Thee Stallion's "Cobra" music video. Working across Unreal Engine, Blender, and After Effects, the team built photoreal CG set extensions, atmospheric backdrops, and animated serpent sequences tailored to live-action studio plates and lighting.

Directed by Douglas Bernardt and released independently on November 3, 2023 under Hot Girl Productions, "Cobra" drew over 2.14 million YouTube views in its first 24 hours—the largest single-day YouTube debut for a solo female hip-hop artist in 2023. The release earned a 2024 Webby People's Voice Award for Best Editing and an Outstanding Music Video nomination at the 55th NAACP Image Awards.`,
    mediaDir: 'megan-thee-stallion-cobra',
    cardSub: 'Cobra — Directed by Douglas Bernardt',
    heroCaption: 'Production still — CG set extensions, atmospheric backdrops, and 3D snake VFX with INCworks & ThermoNuclear.',
    links: [
      { label: 'Official Video (YouTube)', url: 'https://www.youtube.com/watch?v=DOZNRoL0310' },
      { label: 'ThermoNuclear', url: 'https://www.thermonuclear.tv' },
      { label: 'INCworks Studio', url: 'https://incworks.studio/projects/' },
    ],
  },
  {
    slug: 'bmth',
    title: 'BRING ME THE HORIZON',
    subtitle: 'AmEN!',
    year: '2023',
    role: 'VFX Artist',
    director: 'Weston Allen',
    tags: ['Music Video', 'VFX', 'Character Animation'],
    studio: 'INCworks',
    metaDescription: 'Custom 3D Lil Uzi Vert character creation, animation, and VFX by Mitchell Craft (INCworks) for Bring Me The Horizon\'s "AmEN!" video, dir. Weston Allen.',
    youtube: ['2TjcPpasesA'],
    description: `As VFX Artist at INCworks Studio, I built and animated the custom 3D demonized Lil Uzi Vert character and executed surreal visual-effects sequences for Bring Me The Horizon's "AmEN!" music video (featuring Lil Uzi Vert, Daryl Palumbo, and Glassjaw). The asset pipeline spanned stylized character sculpting, glowing eye and tattered-robe look development, skeletal rigging, and first-person POV integration—culminating in a perspective-defying inside-the-mouth communion wafer sequence featuring Daryl Palumbo.

Directed and edited by Weston Allen and tied to Bring Me The Horizon's "Church of Genxsis" lore for the POST HUMAN: NeX GEn era, the official video premiered on June 23, 2023 across rock press including Rock Sound, Kerrang!, and NME. The project highlights end-to-end 3D character design and high-impact compositing under music-video turnaround constraints.`,
    mediaDir: 'bring-me-the-horizon-amen',
    cardSub: 'AmEN! — Directed by Weston Allen',
    heroCaption: 'First-person POV communion wafer VFX sequence featuring Daryl Palumbo (Glassjaw).',
    captions: {
      '02-Uzi-Clip': 'Custom 3D demonized Lil Uzi Vert character animation integrated into the ritual sequence.',
      '01-AmenScreenshot_49': 'Close-up lookdev of custom 3D Lil Uzi Vert character model, horns, and emissive shader pass.',
      '02-AmenScreenshot_47': 'Inside-the-mouth POV compositing frame with fluid splash and facial projection.',
      '03-AmenScreenshot_23': 'First-person POV lighting integration with 3D character rig.',
      '04-uzi_scoials3': 'Full-body 3D character turnaround & crimson robe lookdev render.',
      '05-uzi_scoials2': 'Three-quarter silhouette and cloth simulation check.',
    },
    links: [
      { label: 'Official Video (YouTube)', url: 'https://www.youtube.com/watch?v=2TjcPpasesA' },
      { label: 'INCworks Studio', url: 'https://incworks.studio/projects/' },
    ],
  },
  {
    slug: 'elena',
    title: 'ELENA VELEZ',
    subtitle: 'YR003 — HOW\'S MY DRIVING?',
    year: '2023',
    role: 'VFX Artist',
    client: 'Elena Velez',
    director: 'C Prinz',
    studio: 'INCworks',
    tags: ['Fashion', 'AI', 'NYFW'],
    metaDescription: 'AI imagery, depth maps, and Blender 3D VFX by Mitchell Craft (INCworks) for Elena Velez\'s 8-screen AW23 NYFW film "YR003 — HOW\'S MY DRIVING?"',
    description: `For CFDA award-winning designer Elena Velez's Autumn/Winter 2023 New York Fashion Week presentation ("YR003 — HOW'S MY DRIVING?"), I worked as VFX Artist at INCworks Studio alongside director C Prinz and Ophelia & Company. The multi-screen film served as the visual overture and eight-screen catwalk backdrop introducing Velez's exploration of overlooked Midwestern and Rust-Belt subcultures.

To turn flat generative explorations into controllable camera-ready spaces, I bridged early generative image pipelines (Stable Diffusion, DALL-E 2, and custom img2img workflows) with AI-extracted depth maps and custom 3D scene geometry in Blender. Blending depth-projected AI textures with hard-surface 3D modeling enabled cohesive camera moves and atmospheric VFX across both wide multi-screen runway arrays and vertical 9:16 social cutdowns.

Premiering at NYFW in February 2023 and published via SHOWstudio alongside editorial coverage in V Magazine and Office Magazine, the project stands as an early production proof point for hybrid generative-AI-plus-3D pipeline design.`,
    mediaDir: 'elena-velez-yr-003-how-s-my-driving',
    exclude: ['01-Capture.webp'],
    cardImage: 'media/elena-velez-yr-003-how-s-my-driving/images/bg-01-elena-hero-clean.webp',
    cardSub: 'AI imagery, depth maps & Blender for NYFW',
    heroCaption: 'Eight-screen NYFW runway film combining Stable Diffusion/DALL-E depth projections with 3D Blender geometry.',
    captions: {
      '02-Elena_Cutdown_1': 'Vertical 9:16 social cutdown — depth-projected AI textures in 3D camera space.',
      '03-Elena_Cutdown_6': 'Atmospheric lighting & generative texture transition.',
      '04-Elena_Cutdown_8_9x16': 'Vertical runway visual study.',
      '05-Elena_Cutdown_8': 'Widescreen multi-panel backdrop sequence.',
    },
    links: [
      { label: 'SHOWstudio Film', url: 'https://showstudio.com/projects/fashion-film-elena-velez-a-w-23-womenswear' },
      { label: 'Ophelia & Company', url: 'https://www.ophelia.company/work/elena-velez-hows-my-driving' },
      { label: 'NOVA Credits', url: 'https://itsnova.com/projects/elena-velez-yr003-hows-my-driving' },
      { label: 'V Magazine', url: 'https://vmagazine.com/article/elena-velez-explores-romanticized-abstractions-of-middle-america-for-fw23/' },
    ],
  },
  {
    slug: 'realityornot',
    title: 'CECILE B. EVANS: REALITY OR NOT',
    year: '2023',
    role: 'VFX Artist',
    director: 'Cécile B. Evans',
    studio: 'INCworks',
    tags: ['Film', 'VFX', 'AI', 'Unreal Engine 5'],
    metaDescription: 'AI-assisted character animation (ControlNet, EbSynth) and Unreal Engine 5 VFX by Mitchell Craft for Cécile B. Evans\'s 2023 film "Reality or Not".',
    exclude: [
      '01-REALITY-OR-NOT-STILL-13-2.webp',
      '03-Screenshot-2023-12-07',
      '02-SC1SH7_8_9.mp4',
      '04-MLSC2-SH1-Prores.mp4',
      '07-AVF4-final.mp4',
      '08-AVF_extrashot.mp4',
      '10-CoR-Scene-1-4K-Final.mp4',
    ],
    heroCaption: 'Subsystem 1 (ML) — live-action performance mapped to hand-drawn character aesthetic via ControlNet and EbSynth.',
    captions: {
      '03-MLSC2-SH6': 'ML character temporal-consistency pass — ControlNet + EbSynth hybrid pipeline.',
      '05-AVF1_4k': 'Subsystem 2 (Anti-Verity Factory) — flooded CERN ELENA collider staged in Unreal Engine 5.',
      '06-AVF_flood': 'Unreal Engine 5 real-time flood and CG butterfly swarm environment sequence.',
      '09-CoR-Scene-2': 'Subsystem 3 (Collective of Renders) — fictional virtual K-Pop group built with Unreal MetaHuman.',
      '02-AVF_noflood': 'Anti-Verity Factory UE5 environment lighting & lookdev frame prior to flood pass.',
    },
    description: `For artist Cécile B. Evans's 35-minute film and multimedia installation "Reality or Not" (2023), I served as VFX Artist with INCworks Studio, delivering both AI-assisted character pipelines and large-scale real-time Unreal Engine 5 environments. Blending speculative CGI with live action, the work follows Parisian suburban high school students who abandon a reality-TV script for "reality shifting" across competing virtual worlds.

Across three distinct visual subsystems, I adapted the pipeline to each narrative layer: running live-action performances through Stable Diffusion's ControlNet and EbSynth to map a hand-drawn aesthetic onto the character ML while managing temporal consistency; staging the "Anti-Verity Factory"—a flooded, post-apocalyptic reimagining of CERN's ELENA particle collider—in Unreal Engine 5 with CG butterfly swarms; and building MetaHuman assets for the "Collective of Renders," a fictional virtual K-Pop group.

Co-produced by Lafayette Anticipations, Le Fresnoy, MAMbo/Fondazione MAST, and the Singapore Art Museum (with technical support from SODA Manchester), "Reality or Not" premiered at MAMbo during Foto/Industria (Oct–Dec 2023), anchored a behind-the-scenes exhibition at SODA's MODAL Gallery (Jan–Mar 2024), entered SAM's permanent collection, and continues to tour internationally.`,
    mediaDir: 'cecile-b-evans-reality-or-not',
    cardSub: 'AI-assisted character animation & real-time UE5 VFX',
    links: [
      { label: 'MAMbo Bologna', url: 'https://www.mambo-bologna.org/en/events/fotoh-industria-cecile-b-evans-reality-or-not/' },
      { label: 'Le Fresnoy', url: 'https://www.lefresnoy.net/en/production/reality-or-not/2023' },
      { label: 'SODA Manchester', url: 'https://www.mmu.ac.uk/news-and-events/news/story/16805-behind-the-scenes-with-c-cile-b-evans-an-interactive-exhibition-of-film-reality-and-youth' },
      { label: 'SAM Collection', url: 'https://www.roots.gov.sg/stories-leisure/stories/museums/reality-or-not' },
    ],
  },
  {
    slug: 'lakings',
    title: 'YOOM × LA KINGS',
    year: '2023',
    role: 'Lead VFX Artist',
    client: 'LA Kings / AEG',
    studio: 'INCworks',
    tags: ['Sports', 'Virtual Production', 'Volumetric Capture'],
    metaDescription: 'Lead VFX Artist Mitchell Craft built Unreal Engine environments, physics sims, and volumetric LA Kings player animations with Yoom for Crypto.com Arena.',
    youtube: ['JGETVhesGkw', 'IFcZWVEDKXw'],
    description: `Serving as Lead VFX Artist through INCworks Studio in partnership with volumetric capture company YOOM and AEG/LA Kings, I engineered Unreal Engine environments, custom props, liquid-metal and ice-splash physics simulations, and atmospheric arena lighting for a series of cinematic LA Kings player animations. Integrating YOOM's on-ice volumetric captures—including captain Anze Kopitar (#11) and franchise legend Dustin Brown (#23)—into real-time 3D scenes bridged live volumetric performance capture with stylized arena-scale CG.

The resulting animations played on the Crypto.com Arena jumbotron during LA Kings home games, alongside YOOM and the LA Kings' February 2023 campaign honoring Dustin Brown's No. 23 jersey retirement on February 11, 2023—highlighted by Downtown Los Angeles's first 3D anamorphic LED billboard across from Crypto.com Arena and an accompanying WebAR fan activation.`,
    mediaDir: 'la-kings-jumbotron',
    cardImage: 'media/la-kings-jumbotron/images/thumbs/02-3.webp',
    cardSub: 'Jumbotron animations & 3D billboard — Crypto.com Arena',
    heroCaption: 'Unreal Engine arena jumbotron reel combining YOOM on-ice volumetric captures with fluid and ice simulations.',
    captions: {
      '01-Sequence-01': 'Reflective ice shader & skyline environment framing volumetric goalie capture.',
      '02-3': 'LA Kings captain #11 Anze Kopitar volumetric capture integrated into moody UE5 arena lighting.',
      '03-1': 'Custom physics splash simulation triggered by hockey stick impact.',
      '04-C031': 'Reverse-angle real-time UE5 arena shot.',
      '05-6': 'Liquid-chrome fluid simulation across goal crease.',
      '06-dustin-brown-billboard': 'DTLA’s first 3D anamorphic LED billboard (Figueroa & Pico) honoring Dustin Brown #23 jersey retirement, Feb 11, 2023.',
    },
    links: [
      { label: 'Jumbotron Reel (YouTube)', url: 'https://www.youtube.com/watch?v=JGETVhesGkw' },
      { label: 'Dustin Brown 3D Billboard', url: 'https://www.youtube.com/watch?v=IFcZWVEDKXw' },
      { label: 'INCworks Studio', url: 'https://incworks.studio/projects/' },
    ],
  },
  {
    slug: 'hometopia',
    title: 'HOMETOPIA',
    year: '2022–2024',
    role: 'Lead Technical Artist',
    client: 'Hometopia Inc. / Everyrealm',
    tags: ['Game Development', 'Technical Art', 'Tools'],
    metaDescription: 'Lead Technical Artist on Hometopia (Steam Early Access 2023, Legacy 1.0 2025): Unity/Blender C# and Python artist tools, shaders, and LOD pipelines.',
    description: `As Lead Technical Artist on Hometopia—a sandbox home-building game backed by Everyrealm that entered Steam Early Access on September 27, 2023 and reached its final 1.0 Legacy release on April 2, 2025—I served as the primary bridge between art and engineering across a growing remote art team.

I designed end-to-end art-to-development pipelines spanning asset ingestion, shader authoring, LOD creation, and real-time performance optimization in Unity. To accelerate throughput and keep visual quality consistent, I built 5+ custom production tools in C# and Python for Blender and Unity alongside procedural Houdini workflows supporting customizable modular interiors, terrain, and foliage.`,
    mediaDir: 'hometopia',
    exclude: [
      '02-screenshot.webp', '04-screenshot.webp', '06-screenshot.webp',
      '08-screenshot.webp', '09-screenshot.webp', '12-screenshot.webp',
      '13-screenshot.webp', '16-screenshot.webp', '18-screenshot.webp',
    ],
    cardSub: 'Unity & Blender artist tools, shaders & pipelines',
    heroCaption: 'Hometopia gameplay trailer — all-ages sandbox home-building game built in Unity with custom Blender/C#/Python art pipelines.',
    captions: {
      'Timeline-1': 'Real-time modular building & environment shader showcase.',
      'Timeline-2': 'Interior customization and lighting lookdev.',
      '20-dev-capture': 'In-engine Unity dev build — Unlimited Build Mode HUD, terrain shaders, and foliage optimization.',
      '21-dev-capture': 'In-engine cliff & vegetation LOD lookdev pass.',
      '01-screenshot': 'Player-built stylized neighborhood — modular architecture & lighting budget.',
    },
    links: [
      { label: 'View on Steam', url: 'https://store.steampowered.com/app/1138640/Hometopia/' },
    ],
  },
  {
    slug: 'voidclimber',
    title: 'VOID CLIMBER',
    year: '2025',
    role: 'Technical Artist',
    client: 'FuturePerfect Studio',
    studio: 'INCworks',
    tags: ['Game Development', 'Technical Art', 'Procedural'],
    metaDescription: 'Procedural level generation in Blender and Python for FuturePerfect Studio\'s 2025 Steam roguelike platformer Void Climber across four visual epochs.',
    description: `Void Climber, a 2025 roguelike parkour platformer by Brooklyn-based FuturePerfect Studio (released on Steam February 13, 2025), drops players into a collapsing universe where each run reshuffles the climb. To support replayable vertical runs across four distinct historical epochs—prehistory, antiquity, industrial, and contemporary—the game needed level architecture that stayed legible for high-speed parkour while shifting visually on every playthrough.

Working with INCworks Studio, I designed procedural level and environment assembly systems in Blender and Python, structuring modular cluster kits, spawnable platform and resource assets, and procedural skybox variations under rule-based placement constraints. Each epoch kit swaps architectural vocabulary and atmospheric backdrops while preserving traversal spacing and art-direction consistency.

The pipeline enabled a small indie team to ship four cohesive visual worlds, distinct procedural skyboxes, and varied vertical layouts across the full Steam 1.0 release without manually authoring every climb.`,
    mediaDir: 'void-climber',
    exclude: [
      '04-Character_detail_2.webp', '05-Main-Menu.webp',
      '16-Screenshot_', '17-Screenshot_', '19-Epoch_antiquity',
      '20-Screenshot_', '21-Screenshot_', '22-Screenshot_', '23-Screenshot_',
      '24-Screenshot_', '25-Screenshot_', '26-Screenshot_', '27-Screenshot_',
      '28-Screenshot_', '30-Screenshot_', '32-VC_1.0', '33-VC_1.0',
      '35-VC_1.0', '36-VC_1.0', '37-VC_1.0', '38-VC_1.0', '39-VC_1.0', '40-VC_1.0',
    ],
    cardSub: 'Procedural level generation — FuturePerfect Studio',
    heroCaption: 'Void Climber (Steam 1.0, Feb 2025) — procedural vertical parkour architecture generated from modular epoch kits.',
    captions: {
      '02-Character_full': 'Player character turnaround & readable high-speed silhouette.',
      '03-Character_detail_1': 'Character material and prop detail pass.',
      '06-Clusters_1': 'Procedural modular cluster kit — Epoch 1: Prehistory.',
      '07-Clusters_2': 'Procedural modular cluster kit — Epoch 2: Antiquity.',
      '08-Clusters_3': 'Procedural modular cluster kit — Epoch 3: Industrial.',
      '09-Clusters_4': 'Procedural modular cluster kit — Epoch 4: Contemporary.',
      '10-Resources_minerals': 'Procedural collectible asset kit — Minerals.',
      '11-Resources_biomatter': 'Procedural collectible asset kit — Biomatter.',
      '12-Resources_spawnableplatforms': 'Player-spawnable traversal platform variants.',
      '13-Skybox_Procedural_1': 'Procedural skybox variation 1 — dynamically reshuffled per run.',
      '14-Skybox_Procedural_2': 'Procedural skybox variation 2 — atmospheric horizon palette.',
      '15-Skybox_Void': 'Collapsing void abyss skybox backdrop.',
      '18-Epoch_prehistory': 'In-game Prehistory epoch vertical climb.',
      '29-Epoch_industrial': 'In-game Industrial epoch traversal layout.',
      '31-VC_1.0_screenshots-4': 'Shipped Steam 1.0 gameplay capture.',
      '34-VC_1.0_screenshots-6': 'Shipped Steam 1.0 lighting & platforming readability.',
      '41-HighresScreenshot00072': 'High-res environment composition pass.',
    },
    links: [
      { label: 'View on Steam', url: 'https://store.steampowered.com/app/2568730/Void_Climber/' },
      { label: 'FuturePerfect Studio', url: 'https://futureperfect.studio' },
    ],
  },
  {
    slug: '1000deaths',
    title: '1000 DEATHS',
    year: '2021–2022',
    role: '3D Artist / Character Artist',
    client: 'Pariah Interactive',
    tags: ['Game Development', 'Character Art', 'Shaders', 'Stylized 3D'],
    metaDescription: 'Stylized 3D characters, rigging, HLSL shaders, and UE5 cinematics for Pariah Interactive\'s Steam platformer 1000 Deaths (MAGFest & IndieCade).',
    description: `1000 Deaths is a gravity-bending 3D platformer and branching narrative game developed by Pariah Interactive (launched on Steam August 7, 2025; official selections at MAGFest Indie Arcade, Game Devs of Color Expo, IndieCade GameSlam, and BitSummit).

As a 3D and Character Artist, I modeled, sculpted, rigged, and animated stylized characters alongside organic real-time shader experiments (HLSL) and Unreal Engine 5 cinematic sequences—prioritizing expressive silhouette, charm, and immediate gameplay readability across surreal, shifting environments.`,
    mediaDir: '1000-deaths',
    cardImage: 'images/1000deaths.jpg',
    cardSub: 'Stylized 3D characters & shaders — Pariah Interactive',
    heroCaption: 'Real-time HLSL organic surface shader & deformation study built for Pariah Interactive’s 1000 Deaths.',
    captions: {
      'Capture-1': 'Stylized 3D character art and bedroom diorama — expressive silhouettes and all-ages charm for 1000 Deaths (Steam Aug 2025).',
    },
    links: [
      { label: 'View on Steam', url: 'https://store.steampowered.com/app/2060430/1000_Deaths/' },
    ],
  },
  {
    slug: 'ultraman',
    title: 'ULTRAMAN CONNECTION',
    year: '2022',
    role: 'Lead Unreal Artist',
    client: 'Elevate Pictures / Iceberg Theory',
    tags: ['Virtual Production', 'Unreal Engine 5', 'Blender Pipeline'],
    metaDescription: 'Lead Unreal Artist Mitchell Craft architected the Blender-to-UE5 virtual production pipeline and environments for Tsuburaya\'s Ultraman Connection.',
    description: `Ultraman Connection is the official global digital hub and live-streamed virtual event series for Tsuburaya Productions' Ultraman, produced by Iceberg Theory (a joint venture of Elevate Pictures, Starlight Runner, and New Rockstars).

As Lead Unreal Artist, I architected and operated the Blender-to-Unreal Engine 5 animation and virtual production pipeline—building real-time sci-fi hangar bays, command-center sets, holographic displays, lighting rigs, and performance optimizations for live-rendered broadcast delivery aligned with franchise art direction.`,
    mediaDir: 'ultraman-connection',
    cardImage: 'images/ultraman.jpg',
    cardSub: 'Blender-to-UE5 virtual production — Elevate Pictures',
    heroCaption: 'Real-time Unreal Engine 5 sci-fi hangar bay — built for live-rendered Ultraman Connection broadcasts.',
    captions: {
      'image33': 'UE5 hangar bay with modular red fighter fleet and real-time volumetric lighting.',
      'image38': 'Real-time command center set featuring animated holographic planetary HUD displays.',
    },
  },
  {
    slug: 'procedural',
    title: 'PROCEDURAL TOOLS & SYSTEMS',
    year: '2022–Present',
    role: 'Technical Artist',
    tags: ['Technical Tools', 'Blender', 'Procedural', 'Houdini'],
    metaDescription: 'Custom procedural 3D tools and animation systems in Blender Geometry Nodes, Python, Houdini, and Unreal Engine for generative environments and asset pipelines.',
    description: `Production 3D environments and experimental motion work often break down when artists have to rebuild repetitive geometry, foliage, or kinetic motion by hand under tight commercial deadlines. Across commercial studio work at INCworks and personal R&D, I built reusable procedural systems that turn complex environment and surface behaviors into controllable artist parameters.

Using Blender Geometry Nodes, Python, Houdini procedural rigs, and Unreal Engine real-time setups, these tools automate atmospheric scattering (Fog Forest, Woods), terrain and foliage dynamics (RainGrass), deforming creature surfaces, and rule-driven kinetic motion—exposing clean controls for timing, density, and silhouette variation without sacrificing art direction.

Rather than one-off simulations, each system is structured for rapid iteration and reuse across commercial campaigns and real-time pipelines, forming the foundation for my open-source procedural Python tooling in Blender (including TopoForm, built with deterministic Python geometry code—intentionally zero generative-3D dependency).`,
    mediaDir: 'procedural-works',
    exclude: ['02-inc-procedural-Mosnterskin'],
    cardSub: 'Blender geometry nodes, Python & Houdini systems',
    heroCaption: 'Procedural fog forest — Blender Geometry Nodes & atmospheric scattering driven by controllable artist parameters.',
    captions: {
      '03-incworks-procedural-woods': 'Procedural woodland layout and camera-ready instancing study.',
      '04-incworks-procedural-Kinetic_System': 'Rule-driven kinetic animation system built with reusable parametric controls.',
      '01-inc-procedural-RainGrass4': 'Procedural rain-swept foliage & surface shader study.',
      '02-inc-procedural-RainGrass2': 'Alternate lighting & wind-density parameter state.',
    },
    links: [
      { label: 'INCworks Studio', url: 'https://incworks.studio/projects/' },
    ],
  },
];

const projectOrder = ['effectmaker', 'ai-art-control', 'hometopia', '1000deaths', 'voidclimber', 'moncler', 'realityornot', 'miumiu', 'ultraman', 'elena', 'procedural', 'lakings', 'megan', 'bmth'];
projects.sort((a, b) => projectOrder.indexOf(a.slug) - projectOrder.indexOf(b.slug));

const caseNotes = {
  effectmaker: ['AR effects, mini-games, templates, and Make with AI for YouTube Shorts.', 'Browser-based AR & Shorts creation studio', 'Interactive prototyping, node scripting, and AI art-direction guardrails', 'Templates, mini-games, and creator-facing workflows'],
  moncler: ['CG forest environments for Moncler Genius × Salehe Bembury (2023).', 'High-format luxury print & OOH campaign', 'SpeedTree, Blender lookdev, and Nuke compositing', 'Campaign film, global print, and LA/NYC billboards'],
  miumiu: ['3D VFX and procedural flocking for Miu Miu FW24 "RECEPTION!" in Paris.', 'Multi-screen runway film by Cécile B. Evans', 'Custom 3D assets and emergent murmuration static simulation', 'Palais d\'Iéna installation & official Director\'s Cut'],
  hometopia: ['Unity & Blender artist tools, shaders, and LOD pipelines.', 'Growing remote sandbox-game art team', '5+ C#/Python tools, Houdini workflows, and optimization', 'Steam Early Access (2023) & 1.0 Legacy release (2025)'],
  realityornot: ['AI-assisted character animation & UE5 VFX for Cécile B. Evans.', '35-min film across three surreal visual layers', 'ControlNet + EbSynth, UE5 Anti-Verity Factory, and MetaHuman', 'MAMbo, Le Fresnoy, SODA Manchester & SAM collection'],
  elena: ['AI imagery, depth maps & Blender 3D for AW23 NYFW.', '8-screen catwalk overture for Elena Velez YR003', 'Stable Diffusion/DALL-E depth projection + Blender modeling', 'NYFW multi-screen runway film & SHOWstudio premiere'],
  procedural: ['Reusable procedural systems for animation and environment art.', 'Controllable artist parameters over repetitive builds', 'Blender Geometry Nodes, Python, Houdini & UE5', 'Foliage, fog, kinetic & deterministic tooling studies'],
  voidclimber: ['Procedural level generation in Blender and Python.', 'Four historical epochs for replayable vertical climbs', 'Rule-based modular cluster assembly & procedural skyboxes', 'Shipped Steam 1.0 roguelike platformer (Feb 2025)'],
  '1000deaths': ['Stylized 3D character art, rigging & HLSL shaders.', 'Expressive silhouette & readability for a 3D platformer', 'Sculpting, rigging, HLSL shaders & UE5 cinematics', 'MAGFest / IndieCade selections & Steam launch (Aug 2025)'],
  ultraman: ['Blender-to-UE5 live virtual production pipeline.', 'Real-time broadcast sets for Ultraman Connection', 'Modular UE5 hangars, holographic HUDs & lighting', 'Live-streamed global Ultraman events'],
  lakings: ['Unreal Engine environments & volumetric capture sims.', 'Crypto.com Arena jumbotron & jersey retirement', 'YOOM volumetric capture + fluid/ice simulations in UE5', 'In-arena playback & DTLA 3D anamorphic LED billboard'],
  megan: ['3D environments, snake animation & VFX for "Cobra".', 'Fast-turnaround music video with ThermoNuclear', 'Unreal Engine, Blender & After Effects integration', '2.14M+ 24-hr YouTube debut & Webby People\'s Voice win'],
  bmth: ['Custom 3D Lil Uzi Vert character & surreal VFX for "AmEN!".', 'Cult-horror visual directed by Weston Allen', 'Sculpting, lookdev, rigging & first-person POV compositing', 'Official video premiere tied to POST HUMAN: NeX GEn']
};

const DEFAULT_OG_IMAGE = 'https://mitchellcraft.net/media/moncler-x-salehe-bembury/images/bg-01-Moncler_SaleheBembury_FW23_0660_VFX_Retouched.webp';

function toSiteUrl(relPath) {
  if (!relPath) return DEFAULT_OG_IMAGE;
  if (/^https?:\/\//i.test(relPath)) return relPath;
  return 'https://mitchellcraft.net/' + relPath.replace(/^\.\.\//, '').replace(/^\//, '');
}

function resolveOgImage(project, media) {
  if (media && media.hero) {
    if (media.hero.type === 'image' && media.hero.file) {
      return toSiteUrl(imgPath(project, media.hero.file));
    }
    if (media.hero.type === 'video' && media.hero.poster) {
      return toSiteUrl(imgPath(project, media.hero.poster));
    }
  }
  const firstGalleryImg = media && Array.isArray(media.gallery)
    ? media.gallery.find(item => item.type === 'image' && item.file)
    : null;
  if (firstGalleryImg) {
    return toSiteUrl(imgPath(project, firstGalleryImg.file));
  }
  const fallbackSlugImg = `images/${project.slug}.jpg`;
  if (fs.existsSync(path.join(__dirname, fallbackSlugImg))) {
    return toSiteUrl(fallbackSlugImg);
  }
  return DEFAULT_OG_IMAGE;
}

const dimCache = new Map();

function readImageDimensions(filePath) {
  if (dimCache.has(filePath)) return dimCache.get(filePath);
  let dims = null;
  try {
    const buf = fs.readFileSync(filePath);
    if (buf.length >= 24 && buf.toString('ascii', 0, 8) === '\x89PNG\r\n\x1a\n') {
      dims = { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
    } else if (buf.length >= 10 && (buf.toString('ascii', 0, 6) === 'GIF87a' || buf.toString('ascii', 0, 6) === 'GIF89a')) {
      dims = { width: buf.readUInt16LE(6), height: buf.readUInt16LE(8) };
    } else if (buf.length >= 30 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') {
      const chunk = buf.toString('ascii', 12, 16);
      if (chunk === 'VP8X' && buf.length >= 30) {
        const w = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
        const h = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16));
        dims = { width: w, height: h };
      } else if (chunk === 'VP8L' && buf.length >= 25 && buf[20] === 0x2f) {
        const b0 = buf[21], b1 = buf[22], b2 = buf[23], b3 = buf[24];
        const w = 1 + (((b1 & 0x3f) << 8) | b0);
        const h = 1 + (((b3 & 0x0f) << 10) | (b2 << 2) | ((b1 & 0xc0) >> 6));
        dims = { width: w, height: h };
      } else if (chunk === 'VP8 ' && buf.length >= 30 && buf[23] === 0x9d && buf[24] === 0x01 && buf[25] === 0x2a) {
        const w = buf.readUInt16LE(26) & 0x3fff;
        const h = buf.readUInt16LE(28) & 0x3fff;
        dims = { width: w, height: h };
      }
    } else if (buf.length >= 4 && buf[0] === 0xff && buf[1] === 0xd8) {
      let offset = 2;
      while (offset + 4 < buf.length) {
        if (buf[offset] !== 0xff) { offset++; continue; }
        while (offset < buf.length && buf[offset] === 0xff) offset++;
        if (offset >= buf.length) break;
        const marker = buf[offset++];
        if (marker === 0xd9 || marker === 0xda) break;
        if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd8)) continue;
        if (offset + 2 > buf.length) break;
        const len = buf.readUInt16BE(offset);
        const isSof = (marker >= 0xc0 && marker <= 0xc3) ||
                      (marker >= 0xc5 && marker <= 0xc7) ||
                      (marker >= 0xc9 && marker <= 0xcb) ||
                      (marker >= 0xcd && marker <= 0xcf);
        if (isSof && offset + 7 < buf.length) {
          const h = buf.readUInt16BE(offset + 3);
          const w = buf.readUInt16BE(offset + 5);
          dims = { width: w, height: h };
          break;
        }
        offset += len;
      }
    }
  } catch (_) {
    dims = null;
  }
  dimCache.set(filePath, dims);
  return dims;
}

function imgDimAttrs(relSrc) {
  if (!relSrc || /^https?:\/\//i.test(relSrc)) return '';
  const clean = relSrc.replace(/^\.\.\//, '').replace(/^\//, '');
  const dims = readImageDimensions(path.join(__dirname, clean));
  return dims && dims.width > 0 && dims.height > 0
    ? ` width="${dims.width}" height="${dims.height}"`
    : '';
}

function escapeHtml(value) { return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function metadata(title, description, route, ogImage = DEFAULT_OG_IMAGE) {
  const url = 'https://mitchellcraft.net/' + route;
  const image = toSiteUrl(ogImage);
  return `<meta name="description" content="${escapeHtml(description)}">
  <link rel="canonical" href="${url}">
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${escapeHtml(image)}">
  <meta name="twitter:card" content="summary_large_image">`;
}
function renderOverview(project) {
  if (project.customOverviewHtml) return project.customOverviewHtml;
  const notes = caseNotes[project.slug]; if (!notes) return '';
  return `<section class="case-overview" data-review-id="case-overview" aria-label="Project overview">
      <p class="case-deck">${escapeHtml(notes[0])}</p>
      <dl class="case-facts">${['Brief', 'Approach', 'Delivery'].map((label, i) => `<div><dt>${label}</dt><dd>${escapeHtml(notes[i+1])}</dd></div>`).join('')}</dl>
    </section>`;
}

// Only PITSTOP remains in the misc archive after promoting 1000 Deaths & Ultraman Connection.
const miscProjects = [
  {
    slug: 'pitstop',
    title: 'PITSTOP',
    subtitle: 'Album Promos',
    year: '2022',
    role: 'Creative Direction, Typography, Animation',
    tags: ['Music', 'Animation', 'Typography'],
    description: `A collection of music video teasers — "Missing One", "FRAME", and "ANALOG Remote" — for Pressure Fit & David Ben-Porat's collaborative album PITSTOP (released September 2, 2022). Each video was themed around the music within, created in collaboration with the musicians.`,
    mediaDir: 'pitstop-album-promos',
    cardSub: 'Teasers for the album PITSTOP',
  },
];

// ─── Media scanning ───────────────────────────────────────────────────────────
const IMG_RE = /\.(webp|jpe?g|png)$/i;
const VID_RE = /\.(mp4|webm)$/i;

function scanMedia(dir) {
  const root = path.join(__dirname, 'media', dir);
  const m = { images: [], videos: [], hasThumbs: false, flat: false };
  if (!fs.existsSync(root)) return m;

  const imgDir = path.join(root, 'images');
  const vidDir = path.join(root, 'video');

  if (fs.existsSync(imgDir) || fs.existsSync(vidDir)) {
    if (fs.existsSync(imgDir)) {
      m.images = fs.readdirSync(imgDir).filter(f => IMG_RE.test(f)).sort();
      m.hasThumbs = fs.existsSync(path.join(imgDir, 'thumbs'));
    }
    if (fs.existsSync(vidDir)) {
      m.videos = fs.readdirSync(vidDir).filter(f => VID_RE.test(f)).sort();
    }
  } else {
    m.flat = true;
    const files = fs.readdirSync(root);
    m.images = files.filter(f => IMG_RE.test(f)).sort();
    m.videos = files.filter(f => VID_RE.test(f)).sort();
  }
  return m;
}

function imgPath(p, f)  { return p.flatMedia ? `../media/${p.mediaDir}/${f}` : `../media/${p.mediaDir}/images/${f}`; }
function vidPath(p, f)  { return p.flatMedia ? `../media/${p.mediaDir}/${f}` : `../media/${p.mediaDir}/video/${f}`; }

// Resolve hero + gallery for a project
function resolveMedia(project) {
  const m = scanMedia(project.mediaDir);
  project.flatMedia = m.flat;
  project.hasThumbs = m.hasThumbs;

  const bg     = m.images.find(f => f.startsWith('bg-'));
  const plain  = m.images.filter(f => !f.startsWith('bg-') && !f.startsWith('poster.'));
  const poster = m.images.find(f => f.startsWith('poster.'));

  let hero;
  if (m.videos.length)      hero = { type: 'video', file: m.videos[0], poster: bg || plain[0] || poster || null };
  else if (bg)              hero = { type: 'image', file: bg };
  else if (plain.length)    hero = { type: 'image', file: plain[0] };
  else if (poster)          hero = { type: 'image', file: poster };
  else                      hero = null;

  // project.exclude drops files from the gallery, matched by filename prefix
  const excluded = f => (project.exclude || []).some(x => f.startsWith(x));

  const galleryVideos = m.videos.slice(1).filter(f => !excluded(f));
  let galleryImages = plain.filter(f => !excluded(f));
  if (hero && hero.type === 'image' && !hero.file.startsWith('bg-')) {
    galleryImages = galleryImages.filter(f => f !== hero.file);
  }
  // Surface dev-capture shots first on Hometopia so technical proof leads the gallery
  if (project.slug === 'hometopia') {
    galleryImages.sort((a, b) => (b.includes('dev-capture') ? 1 : 0) - (a.includes('dev-capture') ? 1 : 0));
  }

  const gallery = [
    ...galleryVideos.map(f => ({ type: 'video', file: f })),
    ...galleryImages.map(f => ({ type: 'image', file: f })),
  ];

  // Card thumbnail (site-root-relative)
  let card;
  if (project.cardImage) {
    card = project.cardImage;
  } else if (m.hasThumbs) {
    const t = bg || plain[0] || poster;
    card = `media/${project.mediaDir}/images/thumbs/${t}`;
  } else if (bg || plain[0] || poster) {
    const t = bg || plain[0] || poster;
    card = m.flat ? `media/${project.mediaDir}/${t}` : `media/${project.mediaDir}/images/${t}`;
  } else {
    card = '';
  }
  project.card = card;

  return { hero, gallery };
}

// ─── HTML template ────────────────────────────────────────────────────────────
function renderMeta(label, value) {
  if (!value) return '';
  return `
        <div class="meta-item">
          <label>${label}</label>
          <span>${value}</span>
        </div>`;
}

function renderTags(tags) {
  return tags.map(t => `<span>${t}</span>`).join('\n              ');
}

// Blank lines in a description become separate paragraphs
function renderDescription(text) {
  return text
    .split(/\n\s*\n/)
    .map(p => `<p class="proj-description">${p.trim()}</p>`)
    .join('\n    ');
}

function renderLinks(links) {
  if (!links || !links.length) return '';
  const items = links.map(l =>
    `<a href="${l.url}" target="_blank" rel="noopener noreferrer">${l.label} ↗</a>`
  ).join('\n      ');
  return `
    <div class="proj-links">
      ${items}
    </div>
`;
}

function lookupCaption(project, filename) {
  if (!project.captions || !filename) return '';
  for (const [prefix, text] of Object.entries(project.captions)) {
    if (filename.startsWith(prefix)) return text;
  }
  return '';
}

function renderHero(project, hero) {
  if (!hero) return '';
  const cap = project.heroCaption
    ? `\n      <figcaption class="media-caption">${escapeHtml(project.heroCaption)}</figcaption>`
    : '';
  if (hero.type === 'video') {
    const poster = hero.poster ? ` poster="${imgPath(project, hero.poster)}"` : '';
    return `<div class="hero-frame"><video src="${vidPath(project, hero.file)}" data-loop-preview muted loop playsinline controls preload="metadata"${poster}></video></div>${cap}`;
  }
  const src = imgPath(project, hero.file);
  return `<div class="hero-frame"><img src="${src}" alt="${escapeHtml(project.heroCaption || project.title)}"${imgDimAttrs(src)} loading="lazy"></div>${cap}`;
}

function renderEmbeds(project) {
  return (project.youtube || []).map((id, i) => {
    // Load embeds near the viewport and preserve the selected shot's start time.
    const start = i === 0 ? project.youtubeStart || 0 : 0;
    const params = `?playsinline=1&amp;rel=0${start ? `&amp;start=${start}` : ''}`;
    return `
        <figure class="gallery-item wide">
          <div class="media-frame">
            <iframe src="https://www.youtube.com/embed/${id}${params}" title="${project.title}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe>
          </div>
        </figure>`;
  }).join('');
}

function renderStills(project, gallery) {
  return gallery.map((item, i) => {
    const portrait = item.type === 'video' && project.portraitVideos && project.portraitVideos(item.file);
    const wideOverride = item.type === 'image' && (
      item.file.includes('contact-sheet') ||
      item.file.includes('4panel-showcase') ||
      item.file.startsWith('studio-')
    );
    const cls = portrait
      ? 'gallery-item video-item portrait'
      : (wideOverride
        ? 'gallery-item wide'
        : (i === 0 && item.type === 'video' ? 'gallery-item video-item wide' : (item.type === 'video' ? 'gallery-item video-item' : 'gallery-item')));
    const capText = lookupCaption(project, item.file);
    const capHtml = capText ? `\n          <figcaption class="media-caption">${escapeHtml(capText)}</figcaption>` : '';
    if (item.type === 'video') {
      return `
        <figure class="${cls}">
          <div class="media-frame">
            <video data-src="${vidPath(project, item.file)}" data-loop-preview muted loop playsinline controls preload="none"></video>
          </div>${capHtml}
        </figure>`;
    }
    const src = imgPath(project, item.file);
    return `
        <figure class="${cls}">
          <div class="media-frame">
            <img src="${src}" alt="${escapeHtml(capText || project.title + ' still')}"${imgDimAttrs(src)} loading="lazy">
          </div>${capHtml}
        </figure>`;
  }).join('');
}

function buildPage(project, index, media) {
  const prev = projects[index - 1];
  const next = projects[index + 1];

  const prevLink = prev
    ? `<a href="${prev.slug}.html" class="nav-prev">${prev.title}</a>`
    : `<span></span>`;
  const nextLink = next
    ? `<a href="${next.slug}.html" class="nav-next">${next.title}</a>`
    : `<span></span>`;

  const subtitle = project.subtitle ? `<p class="card-sub" style="margin-top:6px;color:#777;">${project.subtitle}</p>` : '';

  const heroLast = project.videoFirst && !renderStills(project, media.gallery);
  const heroBlock = `<!-- Hero -->
    <figure class="proj-hero${heroLast ? ' proj-hero-last' : ''}" style="margin:0 0 36px;">
      ${renderHero(project, media.hero)}
    </figure>`;

  const textBlock = `<!-- Description -->
    ${renderDescription(project.description)}${renderLinks(project.links)}`;

  const embeds = renderEmbeds(project);
  let primaryGallery = media.gallery;
  let templatesBlock = '';
  if (project.templateShowcase && project.templateShowcase.items.length) {
    const { heading, note, moreNote, items } = project.templateShowcase;
    const tplCards = items.map(t => {
      const src = `../media/${project.mediaDir}/templates/${t.file}`;
      return `
        <figure class="gallery-item">
          <div class="media-frame">
            <img src="${src}" alt="${escapeHtml(t.title + ' — ' + t.category)}"${imgDimAttrs(src)} loading="lazy">
          </div>
          <figcaption class="media-caption">
            <span class="tpl-name">${escapeHtml(t.title)}</span>
            <span class="tpl-cat">${escapeHtml(t.category)}</span>
          </figcaption>
        </figure>`;
    }).join('');
    templatesBlock = `<!-- Official Templates Showcase -->
    <section class="templates-showcase" aria-label="${escapeHtml(heading)}" style="margin-top:44px;padding-top:28px;border-top:1px solid #242424;">
      <div class="section-heading" style="margin-bottom:18px;">
        <h2 style="font-size:15px;letter-spacing:0.04em;text-transform:uppercase;">${escapeHtml(heading)}</h2>
        <span style="color:#888;font-size:13px;">${escapeHtml(note)}</span>
      </div>
      <div class="proj-gallery">${tplCards}
      </div>
      ${moreNote ? `<p class="templates-catalog-note">${escapeHtml(moreNote)}</p>` : ''}
    </section>`;
  }

  let communityBlock = '';
  if (project.splitCommunityClips) {
    const { heading, note, match } = project.splitCommunityClips;
    primaryGallery = media.gallery.filter(item => !match(item));
    const communityItems = media.gallery.filter(item => match(item));
    if (communityItems.length) {
      communityBlock = `<!-- Community Ecosystem Gallery -->
    <section class="community-gallery" aria-label="${escapeHtml(heading)}" style="margin-top:44px;padding-top:28px;border-top:1px solid #242424;">
      <div class="section-heading" style="margin-bottom:18px;">
        <h2 style="font-size:15px;letter-spacing:0.04em;text-transform:uppercase;">${escapeHtml(heading)}</h2>
        <span style="color:#888;font-size:13px;">${escapeHtml(note)}</span>
      </div>
      <div class="proj-gallery">
        ${renderStills(project, communityItems)}
      </div>
    </section>`;
    }
  }
  const stills = renderStills(project, primaryGallery);

  const galleryWrap = inner => inner
    ? `<!-- Gallery -->
    <div class="proj-gallery">
      ${inner}
    </div>`
    : '';

  // videoFirst leads with the video, then the copy, then the hero still, then
  // whatever else is in the gallery
  const blocks = (project.videoFirst
    ? [galleryWrap(embeds), textBlock, heroBlock, galleryWrap(stills), templatesBlock, communityBlock]
    : [heroBlock, textBlock, templatesBlock, galleryWrap(embeds + stills), communityBlock]
  ).filter(Boolean).join('\n\n    ');

  const pageDesc = project.metaDescription || caseNotes[project.slug]?.[0] || project.cardSub || project.title;
  const ogImg = resolveOgImage(project, media);
  const projectLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: project.subtitle ? `${project.title} — ${project.subtitle}` : project.title,
    description: pageDesc,
    url: `https://mitchellcraft.net/projects/${project.slug}.html`,
    image: ogImg,
    creator: {
      '@type': 'Person',
      name: 'Mitchell Craft',
      url: 'https://mitchellcraft.net/',
    },
    dateCreated: String(project.year || ''),
    keywords: (project.tags || []).join(', '),
  }, null, 2);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(project.title)} — Mitchell Craft</title>
  ${metadata(project.title + " — Mitchell Craft", pageDesc, `projects/${project.slug}.html`, ogImg)}
  <script type="application/ld+json">
  ${projectLd}
  </script>
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="icon" href="/favicon.ico" sizes="32x32">
  <link rel="stylesheet" href="../style.css?v=${assetVersion}">
</head>
<body class="project-page">

  <!-- Desktop Navigation -->
  <nav class="nav-desktop">
    <ul>
      <li><a href="../work.html">Work</a></li>
      <li><a href="/archive">Archive</a></li>
      <li><a href="../about.html">About</a></li>
    </ul>
  </nav>

  <!-- Mobile Header -->
  <div class="mobile-header">
    <span class="mobile-site-name">Mitchell Craft</span>
    <button class="burger" id="burger" aria-label="Toggle menu">
      <span></span><span></span><span></span>
    </button>
  </div>

  <!-- Mobile Menu -->
  <div class="mobile-menu" id="mobileMenu">
    <ul>
      <li><a href="../work.html">Work</a></li>
      <li><a href="/archive">Archive</a></li>
      <li><a href="../about.html">About</a></li>
    </ul>
  </div>

  <main>

    <a href="../work.html" class="back-link">Work</a>

    <!-- Project Header -->
    <div class="proj-header">
      <h1>${project.title}</h1>
      ${subtitle}
      <div class="tags">
        ${renderTags(project.tags)}
      </div>
    </div>

    <!-- Meta -->
    <div class="proj-meta">
      ${renderMeta('Year', project.year)}
      ${renderMeta('Role', project.role)}
      ${renderMeta('Client', project.client || null)}
      ${renderMeta('Director', project.director || null)}
      ${renderMeta('Studio', project.studio || null)}
    </div>

    ${renderOverview(project)}

    ${blocks}

    <!-- Prev / Next -->
    <div class="proj-nav">
      ${prevLink}
      ${nextLink}
    </div>

  </main>

  <!-- Footer -->
  <footer class="site-footer">
    <a href="mailto:mitchell.a.craft@gmail.com">mitchell.a.craft@gmail.com</a>
    <span class="footer-sep">·</span>
    <a href="https://www.linkedin.com/in/mitchell-c-1a5757141/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
    <span class="footer-sep">·</span>
    <a href="https://github.com/g4ztop" target="_blank" rel="noopener noreferrer">GitHub</a>
    <span class="footer-sep">·</span>
    <a href="https://instagram.com/murchellcruft" target="_blank" rel="noopener noreferrer">@murchellcruft</a>
  </footer>

  <script src="../script.js?v=${assetVersion}"></script>
</body>
</html>
`;
}

// ─── projects/misc.html (folded ultraman / 1000deaths / pitstop) ──────────────
function buildMiscSection(project) {
  const media = resolveMedia(project);
  if (!media.hero) warnings.push(`NO MEDIA: ${project.slug} (media/${project.mediaDir})`);

  const subtitle = project.subtitle ? `<p class="card-sub" style="margin-top:6px;color:#777;">${project.subtitle}</p>` : '';
  const heroBlock = media.hero ? `<!-- Hero -->
      <div class="proj-hero">
        ${renderHero(project, media.hero)}
      </div>` : '';
  const textBlock = `<!-- Description -->
      ${renderDescription(project.description)}${renderLinks(project.links)}`;
  const galleryInner = renderEmbeds(project) + renderStills(project, media.gallery);
  const galleryBlock = galleryInner ? `<!-- Gallery -->
      <div class="proj-gallery">
        ${galleryInner}
      </div>` : '';

  return `
    <section class="misc-project">
      <div class="proj-header">
        <h2>${project.title}</h2>
        ${subtitle}
        <div class="tags">
          ${renderTags(project.tags)}
        </div>
      </div>

      <div class="proj-meta">
        ${renderMeta('Year', project.year)}
        ${renderMeta('Role', project.role)}
        ${renderMeta('Client', project.client || null)}
      </div>

      ${heroBlock}

      ${textBlock}

      ${galleryBlock}
    </section>`;
}

function buildMiscPage() {
  const sections = miscProjects.map(buildMiscSection).join('\n\n    <hr class="misc-divider">\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>MISC. PROJECTS — Mitchell Craft</title>
  ${metadata("MISC. PROJECTS — Mitchell Craft", "Selected smaller projects by Mitchell Craft: 1000 Deaths, PITSTOP album promos, and Ultraman Connection virtual production.", "projects/misc.html", "images/ultraman.jpg")}
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="icon" href="/favicon.ico" sizes="32x32">
  <link rel="stylesheet" href="../style.css?v=${assetVersion}">
</head>
<body class="project-page">

  <!-- Desktop Navigation -->
  <nav class="nav-desktop">
    <ul>
      <li><a href="../work.html">Work</a></li>
      <li><a href="/archive">Archive</a></li>
      <li><a href="../about.html">About</a></li>
    </ul>
  </nav>

  <!-- Mobile Header -->
  <div class="mobile-header">
    <span class="mobile-site-name">Mitchell Craft</span>
    <button class="burger" id="burger" aria-label="Toggle menu">
      <span></span><span></span><span></span>
    </button>
  </div>

  <!-- Mobile Menu -->
  <div class="mobile-menu" id="mobileMenu">
    <ul>
      <li><a href="../work.html">Work</a></li>
      <li><a href="/archive">Archive</a></li>
      <li><a href="../about.html">About</a></li>
    </ul>
  </div>

  <main>

    <a href="../work.html" class="back-link">Work</a>

    <div class="proj-header">
      <h1>MISC. PROJECTS</h1>
      <p class="card-sub" style="margin-top:6px;color:#777;">A few smaller projects that didn't need a page of their own</p>
    </div>
    ${sections}

  </main>

  <!-- Footer -->
  <footer class="site-footer">
    <a href="mailto:mitchell.a.craft@gmail.com">mitchell.a.craft@gmail.com</a>
    <span class="footer-sep">·</span>
    <a href="https://www.linkedin.com/in/mitchell-c-1a5757141/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
    <span class="footer-sep">·</span>
    <a href="https://github.com/g4ztop" target="_blank" rel="noopener noreferrer">GitHub</a>
    <span class="footer-sep">·</span>
    <a href="https://instagram.com/murchellcruft" target="_blank" rel="noopener noreferrer">@murchellcruft</a>
  </footer>

  <script src="../script.js?v=${assetVersion}"></script>
</body>
</html>
`;
}

// ─── index.html (grid) ─────────────────────────────────────────────────────────
function buildCard(project) {
  const sub = project.cardSub ? `\n              <p class="card-sub">${project.cardSub}</p>` : '';
  const zoom = project.cardZoom ? ` style="--card-zoom:${project.cardZoom}"` : '';
  return `
        <article class="card ${projects.indexOf(project) < 2 ? 'span-6 featured-card' : 'span-3'}" data-review-id="card-${project.slug}">
          <a href="projects/${project.slug}.html">
            <div class="card-img" style="background-color:#0d0d0d;">
              <img src="${project.card}" alt="${project.title}"${imgDimAttrs(project.card)} ${projects.indexOf(project) === 0 ? 'fetchpriority="high" loading="eager"' : 'loading="lazy"'}${zoom}>
            </div>
            <div class="card-info">
              <h2>${project.title}</h2>${sub}
              <div class="tags">
                ${renderTags(project.tags.slice(0, 3))}
              </div>
            </div>
          </a>
        </article>`;
}

function buildWorkPage() {
  const miscCard = `
        <article class="card span-3">
          <a href="projects/misc.html">
            <div class="card-img" style="background-color:#0d0d0d;">
              <img src="media/pitstop-album-promos/images/poster.jpg" alt="Misc. Projects — PITSTOP"${imgDimAttrs('media/pitstop-album-promos/images/poster.jpg')} loading="lazy">
            </div>
            <div class="card-info">
              <h2>MISC. ARCHIVE</h2>
              <p class="card-sub">PITSTOP album promos &amp; motion studies</p>
              <div class="tags">
                <span>Music</span>
                <span>Typography</span>
                <span>Animation</span>
              </div>
            </div>
          </a>
        </article>`;

  const cards = projects.slice(0, 6).map(buildCard).join('\n');
  const moreCards = [...projects.slice(6).map(buildCard), miscCard].join('\n');

  const personLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': 'https://mitchellcraft.net/#person',
    name: 'Mitchell Craft',
    url: 'https://mitchellcraft.net/',
    jobTitle: 'Creative Technologist, YouTube Effect Maker',
    worksFor: { '@type': 'Organization', name: 'Google (YouTube Effects)' },
    address: { '@type': 'PostalAddress', addressLocality: 'New York', addressRegion: 'NY', addressCountry: 'US' },
    alumniOf: [
      { '@type': 'CollegeOrUniversity', name: 'Tulane University' },
      { '@type': 'CollegeOrUniversity', name: 'Virginia Commonwealth University School of the Arts' },
    ],
    award: ['Google AI Award (2026)', 'YouTube North Star Award'],
    knowsAbout: [
      'Creative Technology',
      'AI and 3D Production Pipelines',
      'Real-Time Graphics',
      'YouTube Effect Maker',
      'Blender Python and MCP Automation',
      'Houdini',
      'Unreal Engine 5',
      'Unity',
      'Three.js',
      'GLSL Shaders',
      'Generative Media Workflows',
    ],
    sameAs: [
      'https://www.linkedin.com/in/mitchell-c-1a5757141/',
      'https://github.com/g4ztop',
      'https://www.instagram.com/murchellcruft/',
      'https://incworks.studio/projects/',
    ],
  }, null, 2);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Mitchell Craft — Creative Technologist · AI + 3D Production</title>
  ${metadata("Mitchell Craft — Selected Work & Case Studies", "Creative Technologist on YouTube Effect Maker at Google (Google AI Award 2026, YouTube North Star Award). 13 case studies across AI + 3D pipelines, games, real-time graphics, and commercial VFX.", "work.html")}
  <script type="application/ld+json">
  ${personLd}
  </script>
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="icon" href="/favicon.ico" sizes="32x32">
  <link rel="stylesheet" href="style.css?v=${assetVersion}">
</head>
<body>

  <!-- Desktop Navigation -->
  <nav class="nav-desktop">
    <ul>
      <li><a href="work.html" class="nav-active">Work</a></li>
      <li><a href="/archive">Archive</a></li>
      <li><a href="about.html">About</a></li>
    </ul>
  </nav>

  <!-- Mobile Header -->
  <div class="mobile-header">
    <span class="mobile-site-name">Mitchell Craft</span>
    <button class="burger" id="burger" aria-label="Toggle menu">
      <span></span>
      <span></span>
      <span></span>
    </button>
  </div>

  <!-- Mobile Menu -->
  <div class="mobile-menu" id="mobileMenu">
    <ul>
      <li><a href="work.html">Work</a></li>
      <li><a href="/archive">Archive</a></li>
      <li><a href="about.html">About</a></li>
    </ul>
  </div>

  <main>

    <!-- Site Header -->
    <header class="site-header home-hero" data-review-id="home-hero">
      <div class="header-name">
        <p class="site-kicker">MITCHELL CRAFT / CREATIVE TECHNOLOGIST / NYC</p>
        <h1>I build AI + 3D<br>production pipelines.</h1>
        <p class="home-intro">Creative Technologist on Google’s YouTube Effect Maker (Google AI Award 2026, YouTube North Star Award). Nearly 10 years bridging stylized 3D/VR games, commercial VFX, and creator-first generative AI workflows with strict visual quality bars.</p>
      </div>
      <div class="header-contact">
        <a href="mailto:mitchell.a.craft@gmail.com">mitchell.a.craft@gmail.com</a>
        <a href="https://www.linkedin.com/in/mitchell-c-1a5757141/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
        <a href="https://github.com/g4ztop" target="_blank" rel="noopener noreferrer">GitHub</a>
        <a href="https://instagram.com/murchellcruft" target="_blank" rel="noopener noreferrer">@murchellcruft</a>
      </div>
    </header>

    <!-- Portfolio Grid -->
    <section class="portfolio" aria-labelledby="selected-work-title" data-review-id="selected-work">
      <div class="section-heading"><h2 id="selected-work-title">Selected work</h2><span>GenAI platforms, stylized games &amp; visual craft</span></div>
      <div class="grid">
${cards}
      </div>
    </section>

    <section class="practice" data-review-id="current-practice" aria-labelledby="practice-title">
      <div class="section-heading"><h2 id="practice-title">Current practice</h2><span>Artist-first GenAI, verification &amp; real-time 3D</span></div>
      <div class="practice-grid">
        <div class="practice-item" data-review-id="practice-agents"><h3>Artist-First AI Workflows</h3><p>YouTube Effect Maker &amp; Make with AI art-direction guardrails, custom FLUX / Z-Image-Turbo LoRA style guides in ComfyUI, and generative video lookdev.</p></div>
        <div class="practice-item" data-review-id="practice-models"><h3>Quality Bars &amp; Deterministic 3D</h3><p>Knowing when AI is the wrong tool: open-source TopoForm (deterministic Python/bmesh quad modeling—zero gen-3D) and co-founding Provenance with deterministic QA gates.</p></div>
        <div class="practice-item" data-review-id="practice-tools"><h3>Real-Time Engines &amp; Tools</h3><p>Blender MCP automation, Unity C# &amp; Python artist tools, Unreal Engine 5 virtual production, and interactive WebGL2/Three.js/GLSL/HLSL shaders.</p></div>
      </div>
    </section>

    <section class="portfolio more-work" data-review-id="more-work" aria-labelledby="more-work-title">
      <div class="section-heading"><h2 id="more-work-title">More work</h2><span>Games, fashion, film &amp; virtual production</span></div>
      <div class="grid">${moreCards}</div>
    </section>

  </main>

  <!-- Footer -->
  <footer class="site-footer">
    <a href="mailto:mitchell.a.craft@gmail.com">mitchell.a.craft@gmail.com</a>
    <span class="footer-sep">·</span>
    <a href="https://www.linkedin.com/in/mitchell-c-1a5757141/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
    <span class="footer-sep">·</span>
    <a href="https://github.com/g4ztop" target="_blank" rel="noopener noreferrer">GitHub</a>
    <span class="footer-sep">·</span>
    <a href="https://instagram.com/murchellcruft" target="_blank" rel="noopener noreferrer">@murchellcruft</a>
  </footer>

  <script src="script.js?v=${assetVersion}"></script>
  <script src="webgl-fx.js?v=${assetVersion}"></script>
</body>
</html>
`;
}

// ─── Generate files ───────────────────────────────────────────────────────────
const outDir = path.join(__dirname, 'projects');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir);

const warnings = [];

projects.forEach((project, i) => {
  const media = resolveMedia(project);
  if (!media.hero) warnings.push(`NO MEDIA: ${project.slug} (media/${project.mediaDir})`);
  const html = buildPage(project, i, media);
  fs.writeFileSync(path.join(outDir, `${project.slug}.html`), html.replace(/[ \t]+$/gm, ''), 'utf8');
  const m = scanMedia(project.mediaDir);
  console.log(`✓  projects/${project.slug}.html  (${m.videos.length} videos, ${m.images.filter(f => !f.startsWith('bg-')).length} images)`);
});

fs.writeFileSync(path.join(outDir, 'misc.html'), buildMiscPage(), 'utf8');
console.log('✓  projects/misc.html');

// Write the full portfolio grid to work.html so index.html stays the interactive flower-wave enter page.
const workHomepage = buildWorkPage();
fs.writeFileSync(path.join(__dirname, 'work.html'), workHomepage, 'utf8');
console.log('✓  work.html (full portfolio grid)');

const sitemapUrls = [
  'https://mitchellcraft.net/',
  'https://mitchellcraft.net/work.html',
  'https://mitchellcraft.net/about.html',
  'https://mitchellcraft.net/archive',
  'https://mitchellcraft.net/archivolt/',
  ...projects.map(p => `https://mitchellcraft.net/projects/${p.slug}.html`),
  'https://mitchellcraft.net/projects/misc.html',
];
const todayIso = new Date().toISOString().slice(0, 10);
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls.map(u => `  <url><loc>${u}</loc><lastmod>${todayIso}</lastmod></url>`).join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(__dirname, 'sitemap.xml'), sitemapXml, 'utf8');
console.log(`✓  sitemap.xml (${sitemapUrls.length} URLs)`);

// about.html, coming-soon.html, archive.html, and 404.html are hand-maintained / separately
// generated; keep their asset URLs on the same version stamp as the generated pages.
['about.html', 'coming-soon.html', 'archive.html', '404.html'].forEach(file => {
  const full = path.join(__dirname, file);
  if (!fs.existsSync(full)) return;
  const before = fs.readFileSync(full, 'utf8');
  const after = before.replace(
    /(href|src)="(\/?(?:style\.css|script\.js))(\?v=[^"]*)?"/g,
    (_, attr, asset) => `${attr}="${asset}?v=${assetVersion}"`
  );
  if (after !== before) {
    fs.writeFileSync(full, after, 'utf8');
    console.log(`\u2713  ${file} (asset version)`);
  }
});

if (warnings.length) {
  console.log('\n⚠ Warnings:');
  warnings.forEach(w => console.log('  ' + w));
}
console.log(`\nDone — ${projects.length} project pages generated.`);
