# Simon Jackson — Personal Website

A personal corner of the internet for technology, creativity, professional experience, and the things I'm building along the way.

This repository powers Simon's personal website and doubles as a small **AI-assisted development lab**: a place to explore modern frontend design, automation, APIs, and practical experiments without putting the public site at risk.

## What's here

- **Home** (`/`) — introduction, personal links, and a look at current interests and experiments.
- **Experience & Skills** (`/experience`) — career highlights, technical expertise, and leadership experience.
- **The Experimental Lab** (`/#lab`) — three optional interactive themes exploring the evolution of web interfaces.

The site is responsive and built with accessibility, performance, and maintainability in mind.

## Technology

- [Astro](https://astro.build/) for the site and static pages
- HTML and CSS, with JavaScript/TypeScript where useful
- [GitHub](https://github.com/NimFTW/personal-site) for source control and pull requests
- Cloudflare for hosting and branch preview deployments

The project favours a small dependency footprint and managed/serverless services over unnecessary infrastructure.

## Experimental Lab themes

The normal website remains the default experience. Visitors can opt into a theme from the homepage's Experimental Lab section, and return to the original website at any time.

| Theme | Experience |
| --- | --- |
| **Retro Mode · 1998 Edition** | Nostalgic early-web styling and playful details |
| **Internet Explorer · Browser Theme** | Simulated classic browser chrome, menus and navigation |
| **AI Workspace · Future Edition** | Dark, mint-green conversational interface with a favicon-inspired **SJ-AI** hero mark |

The first two themes are already part of `main`. **AI Workspace is being developed on `feature/ai-theme` (draft PR #12)** and should not be described as deployed until merged.

AI Workspace is a **scripted demonstration, not a live AI chatbot**. It offers four suggested questions: who Simon is, what he does, his career (with a LinkedIn link), and a playful explanation of the demo. Other recognised questions use keyword-matched, predefined answers. Responses offer **Ask another question** (back to the prompt area) and **Return to original website** (exits the theme). It makes no model/API calls, collects no chat data and requires no AI credentials.

Theme selection is stored in browser local storage. Light/dark preference is preserved when switching out of an experimental theme. Design and interaction should remain usable with keyboard navigation, on mobile screens and with reduced-motion preferences.

## Project layout

```text
.
├── public/                 # Static assets, including favicon and portrait
├── src/
│   ├── components/\n│   │   └── AiWorkspace.astro # Scripted conversational lab theme\n│   ├── layouts/
│   │   └── Layout.astro    # Shared document structure and global styles
│   └── pages/
│       ├── index.astro     # Homepage
│       └── experience.astro # Experience & Skills
├── package.json
└── README.md
```

Astro automatically creates routes from files in `src/pages/`.

## Run locally

**Requirements:** Node.js 22.12 or newer and npm.

```bash
npm install
npm run dev
```

Open the local address shown in your terminal (normally `http://localhost:4321`).

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run build` | Build the production site into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run astro -- --help` | Explore Astro CLI options |

## How changes are made

The public website should remain stable while new ideas are tested.

1. Create a `feature/...` branch from the latest `main`.
2. Make and test changes on the feature branch.
3. Review the Cloudflare preview, including mobile and keyboard behaviour.
4. Open a pull request into `main`; merge only after review.

The `main` branch is the baseline for the published site. Experimental themes and integrations belong on their own branches.

## On the roadmap

- A light appearance and an accessible theme switcher
- A playful retro-web appearance
- Further experiments with AI-assisted coding, automation, and APIs

These are planned explorations, not necessarily live features.

## Notes

Never commit passwords, API keys, or other secrets. Use the hosting platform's environment variables for server-side credentials. Keep new features accessible and respect visitors' reduced-motion preferences.

---

Built with curiosity, Astro, and a little help from AI.
