# Haneet Singh — "The Event Stream" Developer Portfolio

A 3D, event-driven developer portfolio built with **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS**, **React Three Fiber**, **@react-three/drei**, **@react-three/postprocessing**, **GSAP + ScrollTrigger**, **Lenis**, and **Framer Motion**.

---

## Architecture & Folder Structure

```text
app/
  layout.tsx            # Fonts (Syne, Space Grotesk, Inter, JetBrains Mono), SEO metadata, JSON-LD Person schema
  page.tsx              # Main composition (Loader, CustomCursor, FloatingNav, Terminal, 6 pipeline stages)
  globals.css           # Theme tokens, glassmorphism, perspective grid, noise overlay
  opengraph-image.tsx   # Dynamic Open Graph social preview card
  robots.ts             # robots.txt route
  sitemap.ts            # sitemap.xml route
components/
  SmoothScrollProvider.tsx
  sections/             # HeroSection, AboutSection, SkillsSection, ExperienceSection, ProjectsSection, ContactSection
  three/                # BrokerCore, PacketStream, PostEffects, HeroCanvas, BrokerPartitionsCanvas, SkillsConstellationCanvas, AckConvergenceCanvas, LazySceneMount
  ui/                   # GlassCard, SectionHeading, StatCounter, TechChip, ArchitectureDiagram, CaseStudyModal, LoaderOverlay, FloatingNav, CustomCursor, TerminalEasterEgg
content/
  data.ts               # Single typed source of truth for all portfolio copy, stats, skills, experience & projects
lib/
  sound.ts              # Web Audio synthetic click / hover / ACK sound engine (off by default)
  useDeviceProfile.ts   # Adaptive DPR, mobile/low-power detection & prefers-reduced-motion handling
  utils.ts              # Classname merge helper
public/
  haneet_fullstack_dev.pdf  # Downloadable resume PDF
```

---

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. (Optional) Configure EmailJS in `.env.local` if you want the terminal contact form to send emails directly via EmailJS instead of opening the visitor's mail client:

```env
NEXT_PUBLIC_EMAILJS_SERVICE_ID=your_service_id
NEXT_PUBLIC_EMAILJS_TEMPLATE_ID=your_template_id
NEXT_PUBLIC_EMAILJS_PUBLIC_KEY=your_public_key
```

3. Start the development server:

```bash
npm run dev
```

Open `http://localhost:3000`.

---

## Swapping Content & Resume PDF

- **Edit any copy, stats, skills, job history, projects, or contact details:** update [content/data.ts](content/data.ts). Every section reads exclusively from this file.
- **Swap the resume PDF:** replace `public/haneet_fullstack_dev.pdf` with your updated file (or place a new PDF in `public/` and update `SITE_METADATA.resumePath` in `content/data.ts`).

---

## Deploying to Vercel

1. Push the repository to GitHub/GitLab.
2. Import the project in [Vercel](https://vercel.com/new) (Framework Preset: **Next.js**).
3. Add optional `NEXT_PUBLIC_EMAILJS_*` environment variables if using EmailJS.
4. Deploy. `sitemap.xml`, `robots.txt`, and `/opengraph-image` are generated automatically by Next.js App Router.
