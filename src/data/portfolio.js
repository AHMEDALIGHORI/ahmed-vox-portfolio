import ghStats from './github-stats.json';

export const GH = 'https://github.com/AHMEDALIGHORI';
const repo = (name) => `${GH}/${name}`;

export const PROFILE = {
  name: 'Ahmed Ali Ghori',
  home: 'Ahmed.',
  email: 'ahmedalighori9@gmail.com',
  linkedin: 'https://www.linkedin.com/in/ahmed-ali-ghori-803a0916b',
  whatsapp: 'https://wa.me/923368933592',
  portfolio3d: 'https://ahmedalighori.github.io/ahmed-ali-ghori-3d-portfolio/',
};

export const STATS = {
  repos: ghStats.repos,
  tsjs: ghStats.tsjs,
  pulledAt: ghStats.pulledAt,
  buildings: 154,
  districts: 6,
  lugs: 171,
};

export const PANELS = [
  {
    year: '2022 to 2024',
    clip: './projects/mithaas.jpg',
    alt: 'Mithaas & Co.: a gold gift box that opens as you scroll',
    company: 'Developer Hub',
    badge: 'Islamabad',
    role: 'Frontend Web Developer',
    text: 'Started BS Computer Science at Iqra University and began shipping production frontends: responsive layouts, reusable React components and storefronts that load fast on real phones.',
    stat: { b: '2022', rest: 'first line of production code' },
    r: '-2.5deg',
    exhibit: {
      code: 'EXHIBIT 02-A',
      title: 'Mithaas & Co.',
      stack: 'HTML · CSS · Vanilla JS · GSAP · Lenis',
      image: './projects/mithaas.jpg',
      summary:
        'A luxury Diwali mithai storefront where a gold gift box opens as you scroll, six sweets separate in slow motion, and the whole page melts into oxblood-black — with zero build step.',
      liveUrl: 'https://ahmedalighori.github.io/mithaas-co/',
      repoUrl: repo('mithaas-co'),
    },
  },
  {
    year: '2024 to 2025',
    clip: './projects/ghori-city.jpg',
    alt: 'GHORI CITY: an interactive 3D portfolio city you can drive through',
    company: 'Developer Hub Cooperative',
    role: 'Frontend Developer',
    text: 'Moved into motion and 3D: GSAP scroll cinema, Three.js scenes and Blender assets, and built GHORI CITY, a portfolio you drive through district by district.',
    stat: { b: '6', rest: 'districts you can drive' },
    r: '2deg',
    exhibit: {
      code: 'EXHIBIT 02-B',
      title: 'GHORI CITY',
      stack: 'Three.js · GSAP · Blender · GLTF',
      image: './projects/ghori-city.jpg',
      summary:
        'An interactive 3D portfolio city with six custom districts built in Blender and Three.js, opening with a cinematic film sequence and real-time driving controls.',
      liveUrl: 'https://ghori-city.vercel.app',
      repoUrl: repo('GHORI-CITY'),
    },
  },
  {
    year: '2025 to now',
    clip: './projects/rooftop.jpg',
    alt: '3D Night Rooftop Portfolio built in Blender and Three.js',
    company: 'Independent',
    role: 'Creative Developer · Freelance',
    text: 'Procedural WebGL worlds, luxury brand sites made with Google Flow AI, and AI apps on Gemini, Cloudflare Workers AI and Supabase.',
    r: '-2.5deg',
    exhibit: {
      code: 'EXHIBIT 02-C',
      title: '3D Night Rooftop Portfolio',
      stack: 'Blender · Three.js · Vite · Web Audio',
      image: './projects/rooftop.jpg',
      summary:
        'A nocturnal rooftop city sculpted from scratch — 154 procedural buildings, 9 scroll-choreographed chapters, spatial Web Audio, and zero stock 3D assets.',
      liveUrl: 'https://ahmedalighori.github.io/ahmed-ali-ghori-3d-portfolio/',
      repoUrl: repo('ahmed-ali-ghori-3d-portfolio'),
    },
  },
];

export const LANGS = ghStats.langs;

export const CLIPPINGS = [
  {
    name: 'Cocoa Wonderland',
    text: 'A luxury Christmas chocolate storefront where the boxes open in 3D as you scroll.',
    tag: 'Next.js 15 · R3F · Flow AI',
    url: repo('cocoa-wonderland'),
    repoUrl: repo('cocoa-wonderland'),
    image: './projects/mudra.jpg',
  },
  {
    name: 'BLOOM',
    text: 'A cinematic floral boutique: every bouquet arrives like the opening shot of a film.',
    tag: 'Next.js · GSAP · Flow AI',
    url: repo('bloom-the-art-of-flowers'),
    repoUrl: repo('bloom-the-art-of-flowers'),
    image: './projects/neon.jpg',
  },
  {
    name: 'Mithaas & Co.',
    text: 'A Diwali mithai shop where a gold gift box opens and six sweets break apart in slow motion.',
    tag: 'GSAP · Lenis · No build step',
    url: 'https://ahmedalighori.github.io/mithaas-co/',
    repoUrl: repo('mithaas-co'),
    image: './projects/mithaas.jpg',
  },
  {
    name: 'Mr Biriyaniwala',
    text: 'A restaurant site that drafts the WhatsApp order and sends table requests to the owner.',
    tag: 'Vanilla JS · GSAP · Node 22',
    url: 'https://mr-biriyaniwala.vercel.app',
    repoUrl: repo('mr-biriyaniwala'),
    image: './projects/mudra.jpg',
  },
  {
    name: 'SIP THEORY',
    text: 'Every sip, a different world: a cold-beverage brand that changes scene with each flavour.',
    tag: 'Next.js · Motion · Flow AI',
    url: 'https://sip-theory-sandy.vercel.app',
    repoUrl: repo('sip-theory'),
    image: './projects/logoff.jpg',
  },
  {
    name: 'MAISON VÉRA',
    text: 'A virtual try-on bag store with a cloth-ripple shader written without any library.',
    tag: 'WebGL · Flow AI',
    url: repo('maison-vera-try-on'),
    repoUrl: repo('maison-vera-try-on'),
    image: './projects/neon.jpg',
  },
];

export const HEADLINES = [
  {
    tag: 'AI',
    title: 'WattGuard: Pakistan’s electricity slabs, explained, with an AI energy planner on Gemini',
    url: 'https://wattguard.wattguard-pk.workers.dev',
  },
  {
    tag: 'AI',
    title: 'Voice2Law: ask by voice, snap a document, and know your rights in your own language',
    url: 'https://locallanguage.vercel.app',
  },
  {
    tag: '3D',
    title: 'Hyderabad, Sindh: a walkable Vice City style recreation of home, built in Blender and Three.js',
    url: repo('hyderabad-city'),
  },
  {
    tag: 'AI',
    title: 'Nexus Spatial AI: an embodied assistant with a 3D interface, voice and local documents',
    url: repo('nexus-spatial-ai'),
  },
  {
    tag: '3D',
    title: 'BATHYS MK-IV: a cinematic deep-sea submersible you pilot in the browser',
    url: 'https://ahmedalighori.github.io/bathys/',
  },
];

export const HUD_CHAPTERS = [
  { id: 'beat-open', short: '00', label: 'Intro' },
  { id: 'beat-numbers', short: '01', label: 'Numbers' },
  { id: 'beat-build', short: '02', label: 'Build' },
  { id: 'beat-brand', short: '03', label: 'Brand' },
  { id: 'beat-roots', short: '04', label: 'Roots' },
  { id: 'beat-end', short: '05', label: 'Doors' },
];
