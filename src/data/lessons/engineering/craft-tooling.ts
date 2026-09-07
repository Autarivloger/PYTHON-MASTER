import type { Lesson } from '../../../types';

/**
 * Days 12-13: writing code other people can read, and controlling the
 * environment it runs in. Both are what separate a script that works on your
 * laptop from software a team can rely on.
 */
export const ENG_CRAFT_TOOLING_LESSONS: Lesson[] = [
  /* ---------------- Day 12 — Writing code others can read ---------------- */
  {
    id: 'eng-craft-naming',
    topicId: 'eng-craft',
    title: 'Naming things',
    level: 'advanced',
    difficulty: 4,
    keyIdea: 'A name should say what the thing is or does, so the reader never has to go and check.',
    explanation: [
      'Code is read far more often than it is written, and most of that reading is done by you, later, having forgotten everything.',
      'A good name answers a question before it is asked. `d` forces the reader to go hunting. `days_until_expiry` does not. The extra typing costs seconds once; the hunting costs minutes every time.',
      'Some reliable patterns: booleans read as questions (`is_valid`, `has_permission`), functions start with a verb (`calculate_total`, `load_config`), and collections are plural (`users`, not `user_list` — the type is already obvious).',
      'Short names are fine when the scope is short. `i` in a three-line loop is perfectly clear. The longer a name lives and the further it travels, the more it needs to explain itself.',
    ],
    example: {
      code: `# Forces the reader to reconstruct the intent
def calc(d, r):
    return d * (1 + r)

# States it
def apply_interest(deposit, annual_rate):
    return deposit * (1 + annual_rate)

# Now a bug is visible without any context:
#   apply_interest(1000, 5)   <- 5, or 0.05?
# The name invites the question. That is the point.`,
      output: 'The second version needs no comment to explain itself.',
      caption: 'Good names make wrong code look wrong.',
    },
    question: {
      kind: 'mcq',
      prompt: 'Which is the best name for a function that checks whether a user may edit a document?',
      choices: [
        { id: 'a', text: 'check()' },
        { id: 'b', text: 'can_edit(user, document)' },
        { id: 'c', text: 'doIt(u, d)' },
        { id: 'd', text: 'process_user_document_permission_check_function()' },
      ],
      correctChoiceId: 'b',
      hints: [
        'It returns True or False, so it should read like a question.',
        'It should be complete but not padded with filler words.',
      ],
      answer:
        'can_edit(user, document). It reads as the question it answers, and the parameter names make the call site self-explanatory.',
      misconceptions: [
        {
          match: ['check()', 'a'],
          explain:
            'Check what? A name that vague forces the reader to open the function to learn anything at all.',
        },
        {
          match: ['doit', 'c'],
          explain:
            'Single letters plus a meaningless verb is the worst of both. Nothing in the call site tells you what it does.',
        },
        {
          match: ['process_user_document', 'd'],
          explain:
            'Longer is not better. Words like "process", "function" and "check" add length without adding meaning.',
        },
      ],
    },
  },

  {
    id: 'eng-craft-one-job',
    topicId: 'eng-craft',
    title: 'One function, one job',
    level: 'advanced',
    difficulty: 5,
    keyIdea: 'A function that does one thing is testable, reusable and replaceable; one that does four is none of those.',
    explanation: [
      'The single most useful structural habit is keeping each function to one job. If describing what it does needs the word "and", it is probably two functions.',
      'The concrete payoff is testability. A function that reads a file, computes a total and prints a report cannot be tested without a file and captured output. Split into three, each is trivially testable with plain values.',
      'It also makes code reusable. The totalling logic can serve a web page, a CSV export and a test, but only if it is not welded to printing.',
      'A useful discipline: keep input and output at the edges of your program, and keep the middle pure. Functions that only transform data are the easiest code in any codebase to test, reason about and change.',
    ],
    example: {
      code: `# Does four things — hard to test, impossible to reuse
def report(path):
    with open(path) as f:
        rows = [line.split(",") for line in f]
    total = sum(float(r[1]) for r in rows)
    print(f"Total: {total}")
    return total

# Three jobs, three functions
def load_rows(path): ...
def total_of(rows): ...        # pure: easy to test
def format_total(total): ...   # pure: easy to test`,
      output: 'total_of() can now be tested with a plain list, no file needed.',
      caption: 'Input and output at the edges, pure logic in the middle.',
    },
    question: {
      kind: 'short',
      prompt:
        'Why is a function that reads a file AND calculates a total harder to test than two separate functions?',
      accept: [
        'need a file', 'needs a file', 'create a file', 'real file', 'file',
        'cannot test', 'test the calculation', 'separately',
      ],
      hints: [
        'Think about what you must set up before you can run the test at all.',
        'You cannot check the maths without providing something on disk.',
      ],
      answer:
        'Because you cannot test the calculation without providing a real file. Split apart, the totalling function takes a plain list and can be tested in a single line with no setup.',
      misconceptions: [
        {
          match: ['slower', 'performance', 'speed'],
          explain:
            'Combining them is not slower. The cost is that the logic can no longer be exercised on its own.',
        },
        {
          match: ['too long', 'length', 'lines'],
          explain:
            'Length is a symptom, not the problem. A short function doing two unrelated things has the same testing difficulty.',
        },
      ],
    },
  },

  {
    id: 'eng-craft-coupling',
    topicId: 'eng-craft',
    title: 'Coupling: what breaks when this changes',
    level: 'advanced',
    difficulty: 5,
    keyIdea: 'Coupling is how much one part depends on another — loose coupling is what makes change survivable.',
    explanation: [
      'Coupling measures how much knowledge one piece of code has about another. Tight coupling means changing one thing forces changes in many others.',
      'The clearest example is passing what a function needs rather than letting it reach out and fetch it. A function that takes a list of rows works with any source. One that opens a specific file itself is welded to that file forever.',
      'Global variables are the classic tight coupling. Any function might read or change one, so the effect of a change is unbounded — you have to read everything to be sure.',
      'The test to apply while writing: "if I change this, what else must change?" If the honest answer is a long list, loosen the coupling now, while it is still cheap.',
    ],
    example: {
      code: `# Tightly coupled — knows the filename, the format and the destination
def report():
    rows = open("/data/sales.csv").readlines()
    print(sum(float(r.split(",")[1]) for r in rows))

# Loosely coupled — works with any source, returns a value
def total_of(rows):
    return sum(float(r["amount"]) for r in rows)

# Now it serves a CSV, a database, a web request, and a test.`,
      output: 'The second version outlives every change to where the data comes from.',
      caption: 'Take what you need as arguments; return results instead of printing them.',
    },
    question: {
      kind: 'mcq',
      prompt: 'Which change makes a function LESS coupled to the rest of the system?',
      choices: [
        { id: 'a', text: 'Having it read a global configuration variable' },
        { id: 'b', text: 'Taking the values it needs as parameters and returning a result' },
        { id: 'c', text: 'Having it print its output directly' },
        { id: 'd', text: 'Having it open the data file itself' },
      ],
      correctChoiceId: 'b',
      hints: [
        'Which option lets the function work in situations its author never imagined?',
        'Think about what the function has to know about the world around it.',
      ],
      answer:
        'Taking values as parameters and returning a result. The function then knows nothing about where data comes from or where results go, so it works anywhere — including in a test.',
      misconceptions: [
        {
          match: ['global', 'a'],
          explain:
            'A global is one of the tightest couplings there is: the function now depends on state anything in the program could change.',
        },
        {
          match: ['print', 'c'],
          explain:
            'Printing ties the function to one destination. Returning the value lets the caller decide whether to print, save or send it.',
        },
        {
          match: ['file', 'd', 'open'],
          explain:
            'Opening the file inside welds the function to that path and format. Passing the data in frees it from both.',
        },
      ],
    },
  },

  {
    id: 'eng-craft-comments',
    topicId: 'eng-craft',
    title: 'Comments that earn their place',
    level: 'advanced',
    difficulty: 4,
    keyIdea: 'Comment why, not what — and rewrite the code instead when the what is unclear.',
    explanation: [
      'A comment restating the code is worse than no comment. It adds noise, and it silently becomes a lie the moment someone edits the code and not the comment.',
      'The comments worth writing explain what the code cannot: why this approach, why this odd-looking number, why the obvious simpler version does not work.',
      'If you feel a comment is needed to explain what a line does, that is usually a signal to improve the code. A better name or an extracted function often removes the need entirely.',
      'Docstrings are different and are worth writing. A short docstring at the top of a public function describes its purpose, its arguments and what it returns — and tools, editors and help() all use it.',
    ],
    example: {
      code: `# Bad: restates the code, will rot
count = count + 1   # add one to count

# Good: explains a decision the code cannot show
# The API rejects bursts above 10 req/s, so we deliberately
# slow down here rather than handle retries later.
time.sleep(0.1)

def apply_discount(price, percent):
    """Return price reduced by percent (0-100)."""
    return price * (1 - percent / 100)`,
      output: 'The second comment answers a question the code raises but cannot answer.',
      caption: 'A reader can see the sleep. Only the comment can say why it is there.',
    },
    question: {
      kind: 'short',
      prompt:
        'You want to add a comment explaining what a confusing line of code does. What is usually the better move?',
      accept: [
        'rewrite', 'clearer', 'better name', 'rename', 'improve the code',
        'extract', 'refactor', 'make it clearer', 'change the code',
      ],
      hints: [
        'The confusion is a signal about the code, not about the documentation.',
        'A better name or a small extracted function often removes the need for the comment.',
      ],
      answer:
        'Rewrite the code so it no longer needs explaining — usually a clearer name or a small extracted function. Comments describing what code does drift out of date; clear code cannot.',
      misconceptions: [
        {
          match: ['longer comment', 'more detail', 'detailed comment'],
          explain:
            'A longer explanation of confusing code leaves the confusing code in place, and now there are two things to keep in sync.',
        },
        {
          match: ['no comment', 'nothing', 'leave it'],
          explain:
            'Leaving genuinely unclear code alone is not the answer either. The point is to fix the clarity at its source.',
        },
      ],
    },
  },

  /* ---------------- Day 13 — Command line and environments ---------------- */
  {
    id: 'eng-tooling-shell',
    topicId: 'eng-tooling',
    title: 'The shell and the working directory',
    level: 'intermediate',
    difficulty: 3,
    keyIdea: 'Commands run relative to your current directory, which is why the same command works in one folder and fails in another.',
    explanation: [
      'The terminal always has a current working directory. Every relative path you type is interpreted from there.',
      'This explains the single most common beginner frustration: `python app.py` says "No such file or directory" even though you can see app.py in your file manager. The file exists — you are simply somewhere else.',
      'Three commands solve almost everything. `cd` moves, `pwd` (or `cd` alone on Windows) prints where you are, and `ls` (or `dir` on Windows) shows what is here.',
      'The same rule applies inside Python. `open("data.txt")` looks in the working directory of the process, not the folder the script file lives in. This is why a script can work when run from its own folder and fail when run from elsewhere.',
    ],
    example: {
      code: `# Terminal
pwd                    # where am I?  (Windows: cd)
ls                     # what is here? (Windows: dir)
cd projects/tutor      # go somewhere
python app.py          # now the relative path resolves

# Inside Python, the same idea:
import os
print(os.getcwd())     # the process's working directory`,
      output: 'A relative path is meaningless without knowing where you are.',
      caption: 'Use Path(__file__).parent when a script must find files next to itself.',
    },
    question: {
      kind: 'short',
      prompt:
        'You can see app.py in your file manager, but the terminal says "can\'t open file app.py". What is almost certainly wrong?',
      accept: [
        'wrong directory', 'wrong folder', 'not in the', 'working directory',
        'different folder', 'cd', 'wrong location', 'not in that folder',
      ],
      hints: [
        'The file definitely exists. The question is where the terminal is looking.',
        'Every relative path is resolved from the current working directory.',
      ],
      answer:
        'The terminal is in a different directory. Relative paths resolve from the working directory, so cd into the folder containing app.py first — or give the full path.',
      misconceptions: [
        {
          match: ['python is not installed', 'not installed'],
          explain:
            'A missing Python gives a different error entirely — "python is not recognized". This error means Python ran fine and could not find the file.',
        },
        {
          match: ['corrupt', 'permission'],
          explain:
            'Those produce their own specific errors. "Can\'t open file" is almost always a path resolved from the wrong place.',
        },
      ],
    },
  },

  {
    id: 'eng-tooling-path',
    topicId: 'eng-tooling',
    title: 'PATH: how the computer finds programs',
    level: 'advanced',
    difficulty: 4,
    keyIdea: 'PATH is a list of folders searched when you type a command — "not recognized" means it is not in any of them.',
    explanation: [
      'When you type `python`, the shell does not search your whole disk. It checks a specific list of folders held in an environment variable called PATH, in order, and runs the first match.',
      '"python is not recognized as an internal or external command" means exactly one thing: no folder on PATH contains a program by that name. Python may well be installed — the shell just cannot see it.',
      'This is why installers ask "Add Python to PATH", and why you often have to restart your terminal afterwards. A running shell holds its own copy of PATH from when it started, so changes do not reach it until it restarts.',
      'The same mechanism explains version confusion. If two Pythons are on PATH, the first one wins. `where python` on Windows or `which python` elsewhere shows you exactly which one you are getting.',
    ],
    example: {
      code: `# Windows
where python
echo %PATH%

# macOS / Linux
which python3
echo $PATH

# The fix for "not recognized" is nearly always one of:
#   1. install it
#   2. add its folder to PATH
#   3. restart the terminal so it sees the new PATH`,
      output: 'PATH is just an ordered list of folders to look in.',
      caption: 'First match wins — which is why order matters when several versions exist.',
    },
    question: {
      kind: 'mcq',
      prompt:
        'You installed Python, but the terminal still says "python is not recognized". What is the most likely fix?',
      choices: [
        { id: 'a', text: 'Reinstall Windows' },
        { id: 'b', text: 'Restart the terminal, or add Python\'s folder to PATH' },
        { id: 'c', text: 'Python cannot be used from a terminal' },
        { id: 'd', text: 'Rename python.exe' },
      ],
      correctChoiceId: 'b',
      hints: [
        'The error is about finding the program, not about it being broken.',
        'An already-open terminal holds the PATH it had when it started.',
      ],
      answer:
        'Restart the terminal, or add Python\'s folder to PATH. An open terminal keeps its original copy of PATH, so a fresh install is invisible until it restarts.',
      misconceptions: [
        {
          match: ['reinstall windows', 'a'],
          explain:
            'Enormously out of proportion. This is a lookup-list problem, solved in seconds.',
        },
        {
          match: ['cannot be used', 'c'],
          explain:
            'The terminal is the normal way to run Python. The shell simply has not been told where to find it.',
        },
      ],
    },
  },

  {
    id: 'eng-tooling-venv',
    topicId: 'eng-tooling',
    title: 'Virtual environments and dependencies',
    level: 'advanced',
    difficulty: 5,
    keyIdea: 'A virtual environment gives each project its own packages, so two projects can need different versions of the same library.',
    explanation: [
      'Installing packages globally works until two projects need different versions of the same library. Then upgrading for one silently breaks the other, and there is no way to satisfy both.',
      'A virtual environment is a private folder holding one project\'s Python and packages. Activate it and `pip install` writes there instead of system-wide. Each project gets exactly what it needs.',
      'The companion habit is recording dependencies. `pip freeze > requirements.txt` writes down exactly what is installed, so someone else — or you on another machine — can recreate it with `pip install -r requirements.txt`.',
      'The same idea appears in every ecosystem: package.json for Node, Cargo.toml for Rust. The principle is universal — a project should declare what it needs rather than assuming the machine happens to have it.',
    ],
    example: {
      code: `# Create and activate (Windows)
python -m venv .venv
.venv\\Scripts\\activate

# macOS / Linux
python3 -m venv .venv
source .venv/bin/activate

pip install requests
pip freeze > requirements.txt   # record it

# Elsewhere, recreate it exactly:
pip install -r requirements.txt`,
      output: 'The prompt shows (.venv) when the environment is active.',
      caption: 'Add .venv to .gitignore — commit requirements.txt, never the packages.',
    },
    question: {
      kind: 'short',
      prompt:
        'Project A needs version 1 of a library and Project B needs version 2. How do you satisfy both on one computer?',
      accept: [
        'virtual environment', 'venv', 'virtualenv', 'separate environment',
        'own environment', 'virtual env',
      ],
      hints: [
        'Installing globally means one shared set of packages for everything.',
        'Each project needs its own private set.',
      ],
      answer:
        'Give each project its own virtual environment. Packages install into that project\'s folder, so the two versions never meet.',
      misconceptions: [
        {
          match: ['newest', 'latest', 'upgrade both', 'update'],
          explain:
            'Forcing both onto one version is exactly the breakage being avoided. Project A may not work with version 2 at all.',
        },
        {
          match: ['two computers', 'another computer', 'second machine'],
          explain:
            'That works but is wildly disproportionate. A virtual environment gives the same isolation in one folder.',
        },
      ],
    },
  },
];
