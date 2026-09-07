# My Python Tutor

A private, local-first web app for learning Python one concept at a time, from
complete beginner to advanced.

It runs entirely on your own computer. There is no account, no database, no
server and no domain name. Your progress, notes and settings are stored in your
browser's `localStorage`, and nothing is sent anywhere unless you deliberately
connect an AI endpoint yourself.

There are two courses, and you can switch between them at any time without
losing progress in either:

- **Python** — the language itself. 14 days, 34 lessons.
- **Engineering foundations** — how a computer runs your code, debugging,
  testing, version control, complexity, data structures, algorithms, clean
  code, tooling, the web, databases, and working in a real codebase.
  16 days, 56 lessons.

---

## Quick start

You need [Node.js](https://nodejs.org) 18 or newer (this was built and tested on
Node 22). Then, from the project folder:

```bash
npm install
npm run dev
```

Open the address it prints — normally <http://localhost:5173> — in your browser.

That is all. The app works immediately in **Demo Tutor Mode**, using the 90
built-in lessons and their feedback. No API key is needed.

### All the commands

| Command           | What it does                                                   |
| ----------------- | -------------------------------------------------------------- |
| `npm install`     | Install dependencies (run once).                                |
| `npm run dev`     | Start the local dev server at <http://localhost:5173>.          |
| `npm run build`   | Type-check and build the production files into `dist/`.         |
| `npm run preview` | Serve the built `dist/` folder locally, to check the build.     |
| `npm run lint`    | Type-check only (`tsc -b`), no files written.                   |

To stop the dev server, press `Ctrl + C` in the terminal.

---

## What is in the app

**Home** — the course switcher, your current level, the goal, a progress bar
with the completed lesson count, a *Continue learning* button, the list of
concepts you have struggled with, and the day-by-day plan for the course you
are in.

**Tutor** — the chat-style lesson. The tutor teaches exactly one concept at a
time: a short explanation in plain English, one small code example, then one
question. It waits for your answer. If you are wrong it names the
misunderstanding, gives you a hint, and lets you try again — it does not hand
over the answer on your first mistake. It only reveals the answer once the
hints for that question have run out, or when you ask for it.

**Practice** — short multiple-choice questions and small coding exercises,
filterable by topic. *Show hint* is always available before *Show answer*, and
your correct answers, retries and hints used are all tracked.

**Progress** — the full roadmap from beginner to advanced, what you have
finished, your accuracy, the topics due for revisiting, your saved notes, and a
*Reset progress* button behind a confirmation dialog.

### How the tutor adapts

- Answer correctly twice in a row and it reaches for the harder "stretch"
  question on the next lesson.
- Get something wrong and that concept's strength drops, so it comes back
  sooner.
- Concepts you struggled with are re-taught on a spaced-repetition schedule
  (10 minutes → 6 hours → 1 day → 3 days → 7 days → 16 days), and a concept
  that is due always takes priority over new material.

### Days are themes, not deadlines

Nothing is compressed to fit a single sitting. A day that needs more than one
session simply holds more lessons, numbered so you always know where you are:
Day 4 with four lessons is Day 4.1, 4.2, 4.3 and 4.4. Take a week over a day if
that day deserves a week — the numbering does not change and nothing is skipped.

Those labels are derived from the curriculum, never typed into a lesson, so
adding a lesson to a day renumbers that day automatically.

### The Python path (14 days)

What is Python? → variables → data types → input and output → conditions →
loops → functions → lists → dictionaries → files → object-oriented programming
→ modules → error handling → projects.

### The Engineering foundations path (16 days)

What a computer actually is → everything is numbers → how code becomes
something that runs → names, objects and references → thinking like an engineer
→ debugging as a discipline → testing → version control → complexity and speed
→ data structures from first principles → algorithms → writing code others can
read → the command line and environments → how the internet works → data that
outlives your program → working as an engineer.

---

## Files in this project

```
index.html                     Page shell
public/favicon.svg             Icon, drawn for this project

src/
  main.tsx                     App entry point
  App.tsx                      Routes
  index.css                    Tailwind setup, shared component classes
  types.ts                     All shared TypeScript types

  data/                        THE CURRICULUM — edit here to add lessons
    topics.ts                  Both courses' days, in teaching order
    curriculum.ts              Combines lessons, derives day labels, lookups
    practice.ts                The practice question bank (both courses)
    lessons/
      foundations.ts           Python: what it is, variables, data types, I/O
      control-flow.ts          Python: conditions, loops, functions
      data-structures.ts       Python: lists, dictionaries, files
      advanced.ts              Python: classes, modules, errors, projects
      engineering/
        machine.ts             Days 1-3: hardware, binary, how code runs
        memory-thinking.ts     Days 4-5: references, mutation, decomposition
        debugging-testing.ts   Days 6-7: tracebacks, bisection, pytest
        versioning-complexity.ts  Days 8-9: git, Big-O, profiling
        structures-algorithms.ts  Days 10-11: hash tables, search, recursion
        craft-tooling.ts       Days 12-13: naming, coupling, venv, PATH
        systems.ts             Days 14-16: HTTP, SQL, code review

  lib/                         THE TUTOR LOGIC
    policy.ts                  The exact teaching policy text
    tutor-engine.ts            Demo Tutor: what to teach next, and its feedback
    answer-check.ts            Offline answer marking, misconception matching
    spaced-repetition.ts       Concept strength, review scheduling, accuracy
    storage.ts                 localStorage load/save, defaults
    ai-client.ts               Optional connection to an AI endpoint

  state/
    app-state.tsx              The single reducer holding all progress

  components/
    Layout.tsx                 App shell, navigation, page header
    TrackSwitcher.tsx          Switches between the two courses
    SettingsPanel.tsx          Settings drawer (AI connection, policy, name)
    RichText.tsx               Renders the tutor's bold/code/fenced text
    ProgressBar.tsx            Accessible progress bar
    ConfirmDialog.tsx          Confirmation modal used before anything destructive
    Icons.tsx                  Inline SVG icons drawn for this project

  pages/
    Home.tsx  Tutor.tsx  Practice.tsx  Progress.tsx
```

### Adding your own lessons

Add an object to any file in `src/data/lessons/` and it appears in the path
automatically — no component changes needed, and the day label is worked out
from its topic and position. Each lesson needs a title, a key
idea, a few short explanation paragraphs, one code example, and one question
with its hints, its answer, and optionally the misconceptions you want the tutor
to recognise:

```ts
{
  id: 'lists-sorting',
  topicId: 'lists',
  title: 'Sorting a list',
  level: 'intermediate',
  difficulty: 3,
  keyIdea: 'sorted() returns a new list; .sort() changes the list in place.',
  explanation: ['...'],
  example: { code: 'nums.sort()', output: '...' },
  question: {
    kind: 'short',
    prompt: 'What does nums.sort() return?',
    accept: ['none'],
    hints: ['It changes the list itself...'],
    answer: 'None — it sorts in place.',
    misconceptions: [{ match: ['sorted list'], explain: '...' }],
  },
}
```

---

## Connecting an AI model later (safely)

The app is complete without this. When you want a live model instead of the
built-in feedback:

1. Open **Settings** (the gear icon, top left).
2. Fill in the **API endpoint URL**, pick the **request format**
   (OpenAI-compatible or Anthropic messages), set the **model name**, and paste
   your **API key** if the endpoint needs one.
3. Tick **Use this connection for tutoring** and press **Test connection**, then
   **Save settings**.

The teaching policy sent as the system prompt is shown right there in Settings,
and you can edit it.

### How your key is handled

- There is **no API key anywhere in this source code**, and no `.env` file is
  needed or read. The key exists only in your browser's `localStorage`, on this
  computer.
- It is sent to exactly one place: the endpoint URL you typed in yourself.
- `.gitignore` excludes `.env` files, so nothing secret gets committed.
- Resetting your progress keeps your connection settings; **Clear connection**
  in Settings wipes them.

### The safest option: run a model locally

No key ever leaves your machine if you run the model yourself. With
[Ollama](https://ollama.com), for example:

```bash
ollama pull llama3.1
ollama serve
```

Then in Settings use:

- Endpoint: `http://localhost:11434/v1/chat/completions`
- Format: OpenAI-compatible
- Model: `llama3.1`
- Send the key as: **No key needed**

### If you use a hosted API instead

Browsers send an `Origin` header, so a hosted provider may reject the request
with a CORS error unless it allows browser calls — and calling one directly from
a web page means your key sits in the browser. For a hosted model, prefer
pointing the app at a small local proxy that holds the key server-side (for
example a local LiteLLM or an Ollama-style gateway) and give the app that local
address. Treat any key you paste into a browser as one you may need to rotate.

**If a request fails for any reason**, the tutor says so and falls back to the
built-in lesson feedback for that answer, so a broken connection never leaves
you stuck mid-lesson.

---

## Privacy

- Everything lives in `localStorage` under the key `my-python-tutor:v1`.
- No analytics, no telemetry, no cookies, no external fonts or assets — the app
  makes no network requests at all unless you configure an AI endpoint.
- Clearing your browser data for this site erases your progress. There is no
  copy anywhere else.
- All icons and text in this project were written for it. No third-party
  branding, logos or copyrighted assets are included.

## Notes on the build

- React 18 + TypeScript (strict) + Vite 5 + Tailwind CSS 3.
- Routing uses `HashRouter`, so the built `dist/` folder works even when opened
  without a web server.
- Keyboard accessible throughout: visible focus rings, a skip link, labelled
  form fields, `aria-live` on the conversation, and Escape closes dialogs.
- Respects `prefers-reduced-motion`.
