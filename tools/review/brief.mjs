const q = (id, label, hint = '') => ({ id, label, hint });
export const reviewBrief = {
  title: 'Portfolio workshop',
  target: 'Principal / Senior Creative Technologist · Games GenAI (Netflix) & Staff CT',
  resume: { title: '2025 résumé', url: 'https://docs.google.com/document/d/1tSffENCKb30NeW_d_WqmQ_QxRyTvWCXH_9WmbUoOw_E/edit', note: 'Historical reference. Current résumé is exported from career/exports/resume-netflix-games-genai.pdf.' },
  changes: ['YouTube Effect Maker copy updated (41 starter templates, first-party effects, Make with AI skills)', 'Removed unbacked independent ventures from about.html and résumé', 'Updated VCUarts degree to BFA, Kinetic Imaging', 'Polished all 15 project pages: fixed captions, pulled clean BMTH stills, tightened grids, fixed dl label width'],
  pages: [
    { path: '/index.html', title: 'Homepage (flower field)', group: 'Site', questions: [q('home-positioning', 'Does this hero positioning feel right?', 'Creative Technologist at YouTube. I architect 3D tools and AI creation workflows for Shorts creators.')] },
    { path: '/work.html', title: 'Selected work index', group: 'Site', questions: [q('home-priority', 'Is the project order right?', 'Effect Maker and AI Art Direction & Control lead; check card crops and filter tabs.')] },
    { path: '/about.html', title: 'About / résumé', group: 'Site', questions: [q('about-dates', 'Confirm bio, roles, and degrees', 'Check the simplified 2-paragraph bio, Experience list, and BFA, Kinetic Imaging.')] },
    { path: '/projects/effectmaker.html', title: 'YouTube Effect Maker', group: 'Selected work', questions: [q('effect-ownership', 'Check copy, templates, and editor grid', 'Confirm the 41 starter templates, first-party effects, and Make with AI skills wording.')] },
    { path: '/projects/ai-art-control.html', title: 'AI Art Direction & Control', group: 'Selected work', questions: [q('ai-control-check', 'Check TopoForm, character LoRAs, and vertical motion clip', 'Provenance removed; vertical velvet clip moved into its own Motion section.')] },
    { path: '/projects/hometopia.html', title: 'Hometopia', group: 'Selected work', questions: [q('hometopia-tools', 'Check corrected captions & Sky Settings shot', 'Photo Mode, Unlimited build mode, and Sky Settings captions updated.')] },
    { path: '/projects/1000deaths.html', title: '1000 Deaths', group: 'Selected work', questions: [q('deaths-check', 'Check hero caption and centered shader clip', 'Let me know if you want to pull more character/rig stills later.')] },
    { path: '/projects/voidclimber.html', title: 'Void Climber', group: 'Selected work', questions: [q('void-generator', 'Check consolidated 3-section layout', 'Epochs (4 kits), World (4 views), Character (2-up with 2D sketch).')] },
    { path: '/projects/moncler.html', title: 'Moncler × Salehe Bembury', group: 'Selected work', questions: [q('moncler-shots', 'Check grouped print/billboard rows & caption fix', 'Portraits grouped in rows 1–2, square billboards in row 3; pine foliage caption fixed.')] },
    { path: '/projects/realityornot.html', title: 'Reality or Not', group: 'More work', questions: [q('reality-pipeline', 'Check 2-up transfer section and tightened copy', 'Added ControlNet/EbSynth keyframe still beside the bed clip.')] },
    { path: '/projects/miumiu.html', title: 'Miu Miu', group: 'More work', questions: [q('miu-system', 'Check separated flocking, vertical cuts, and 4-up installation', 'Removed misplaced desk film still and added wide Palais d’Iéna title shot.')] },
    { path: '/projects/ultraman.html', title: 'Ultraman Connection', group: 'More work', questions: [q('ultraman-check', 'Check stacked full-width 2.39:1 sets', 'Both live sets now render full-width instead of squished side-by-side.')] },
    { path: '/projects/elena.html', title: 'Elena Velez', group: 'More work', questions: [q('elena-workflow', 'Check fixed vertical captions', 'Swapped captions on Cutdown 1 and Cutdown 6 are corrected.')] },
    { path: '/projects/procedural.html', title: 'Procedural Tools & Systems', group: 'More work', questions: [q('procedural-systems', 'Check cleaned scattering row', 'Removed the white-background voxel image and flat-lit sticks render.')] },
    { path: '/projects/lakings.html', title: 'YOOM × LA Kings', group: 'More work', questions: [q('kings-pipeline', 'Check 4-up dark rink + separate DTLA billboard section', 'Added Crypto.com Arena venue and YOOM collaborator.')] },
    { path: '/projects/megan.html', title: 'Megan Thee Stallion', group: 'More work', questions: [q('megan-credit', 'Check trimmed copy and film embed', 'Let me know if you want to add breakdown stills from local drives.')] },
    { path: '/projects/bmth.html', title: 'Bring Me The Horizon', group: 'More work', questions: [q('bmth-credit', 'Check unwatermarked archive stills & fixed POV section', 'Replaced INC-watermarked crops and moved misplaced Uzi shot into Character.')] },
    { path: '/projects/pitstop.html', title: 'PITSTOP', group: 'More work', questions: [q('pitstop-check', 'Check mid-clip hero poster and centered square framing', 'Poster updated from empty frame-0 to floating 3D objects.')] },
    { path: '/archive.html', title: 'Art archive', group: 'More work', questions: [q('archive-select', 'Check archive grid and filters', '290 items across 216 posts.')] }
  ]
};
