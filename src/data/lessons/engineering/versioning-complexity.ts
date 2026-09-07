import type { Lesson } from '../../../types';

/**
 * Days 8-9: keeping a history you can undo and explain, and reasoning about
 * how code behaves as data grows. Day 9 is the difference between code that
 * works on your test data and code that survives real data.
 */
export const ENG_VERSION_COMPLEXITY_LESSONS: Lesson[] = [
  /* ---------------- Day 8 — Version control ---------------- */
  {
    id: 'eng-versioning-why',
    topicId: 'eng-versioning',
    title: 'Why history matters',
    level: 'intermediate',
    difficulty: 3,
    keyIdea: 'Version control lets you experiment fearlessly, because any state you saved can be returned to exactly.',
    explanation: [
      'Without version control, the way you protect work is copying folders: project_final, project_final2, project_final_ACTUAL. Everyone starts here, and it fails the moment you need to know what changed between two of them.',
      'Git records snapshots called commits. Each one captures the whole project at a moment, along with who made it, when, and why.',
      'The practical effect is psychological as much as technical: you can try a risky change knowing that returning to the last good state is one command away. That freedom is what makes serious refactoring possible.',
      'The second effect is answering questions no folder copy can. When did this line change? Who wrote it and what were they fixing? Which commit introduced this bug? Git answers all three in seconds.',
    ],
    example: {
      code: `# The everyday loop:
git status                      # what have I changed?
git add tutor.py                # choose what goes in
git commit -m "Fix tax rounding"  # save a snapshot
git log --oneline               # see the history

# And the reason it is all worth it:
git diff HEAD~1                 # what exactly changed?`,
      output: 'A history you can search, compare, and return to.',
      caption: 'Each commit is a point you can always come back to, exactly.',
    },
    question: {
      kind: 'mcq',
      prompt: 'What is the main practical advantage of git over copying your project folder?',
      choices: [
        { id: 'a', text: 'It uses less disk space' },
        { id: 'b', text: 'It records what changed, when and why — and lets you return to any point' },
        { id: 'c', text: 'It backs your work up to the cloud automatically' },
        { id: 'd', text: 'It stops you from writing bugs' },
      ],
      correctChoiceId: 'b',
      hints: [
        'Think about a question a folder copy cannot answer.',
        'The value is in the recorded history, not the storage.',
      ],
      answer:
        'It records what changed, when and why, and lets you return to any saved point exactly. Folder copies preserve states but lose the story connecting them.',
      misconceptions: [
        {
          match: ['disk space', 'a'],
          explain:
            'Git is efficient, but that is a side benefit. Nobody adopts version control to save storage.',
        },
        {
          match: ['cloud', 'c', 'backs'],
          explain:
            'Git is local by default. Backup only happens when you push to a remote like GitHub — a separate, deliberate step.',
        },
        {
          match: ['stops you', 'd', 'bugs'],
          explain:
            'Git happily records bugs. What it gives you is the ability to find when one appeared and undo it.',
        },
      ],
    },
  },

  {
    id: 'eng-versioning-three-places',
    topicId: 'eng-versioning',
    title: 'The three places your work lives',
    level: 'intermediate',
    difficulty: 4,
    keyIdea: 'Files move from working directory, to staging area, to committed history — and git add is what stages them.',
    explanation: [
      'Almost all git confusion comes from not knowing there are three places, not two.',
      'The working directory is your actual files as they are right now. The staging area is a holding pen for changes you have chosen to include in the next commit. The repository is the permanent history of commits.',
      '`git add` moves changes from working directory to staging. `git commit` moves everything staged into history. This is why editing a file after adding it means the newest edit is not in the commit — you staged the older version.',
      'The staging area seems like a nuisance until you have made a messy afternoon of edits touching three unrelated things. It is what lets you commit those as three clean, separate commits instead of one incoherent lump.',
    ],
    example: {
      code: `# 1. Working directory — you edit tutor.py

git add tutor.py     # 2. Staged, ready to be committed

# You edit tutor.py AGAIN here...

git commit -m "..."  # commits the STAGED version, not the newest

git status           # warns you: unstaged changes remain`,
      output: 'The second edit is still sitting in the working directory.',
      caption: 'This trips up everyone once. git status always tells you which place things are in.',
    },
    question: {
      kind: 'short',
      prompt:
        'You run git add file.py, then edit file.py again, then git commit. Is your latest edit in the commit?',
      accept: ['no'],
      reject: ['yes'],
      hints: [
        'Think about which version git add captured.',
        'Committing saves what is staged, not what is currently on disk.',
      ],
      answer:
        'No. git add staged the file as it was at that moment. The later edit is still only in your working directory — run git add again before committing.',
      misconceptions: [
        {
          match: ['yes'],
          explain:
            'Committing saves the staged snapshot, not the current files. This is precisely why git status separately lists "staged" and "not staged" changes.',
        },
      ],
    },
  },

  {
    id: 'eng-versioning-branches',
    topicId: 'eng-versioning',
    title: 'Branches',
    level: 'advanced',
    difficulty: 4,
    keyIdea: 'A branch is a movable pointer to a commit, so branching is cheap and merging combines the work.',
    explanation: [
      'A branch sounds heavy, like a copy of the project. It is not. A branch is just a name pointing at one commit, and creating one writes a few bytes.',
      'That cheapness is the whole design. You make a branch for each piece of work, so an unfinished experiment never destabilises the main line that everyone else depends on.',
      'When the work is good, you merge: git combines the changes from both lines. When both branches changed the same lines, git cannot decide and reports a conflict — that is not an error, it is git correctly refusing to guess.',
      'This is exactly what happened with the tutor app you are running. The work was done on a branch, then offered as a pull request, so main stayed working the whole time.',
    ],
    example: {
      code: `git switch -c add-quiz-mode    # new branch, and move onto it
# ... commits happen here, main is untouched ...

git switch main                # back to the stable line
git merge add-quiz-mode        # bring the work in

# If both changed the same lines:
#   CONFLICT (content): Merge conflict in tutor.py
# Git is asking you to decide, not failing.`,
      output: 'Main stays working while the branch is in progress.',
      caption: 'Branch names should say what the work is, not who is doing it.',
    },
    question: {
      kind: 'mcq',
      prompt: 'Git reports a merge conflict. What does that mean?',
      choices: [
        { id: 'a', text: 'Git is broken and the repository is damaged' },
        { id: 'b', text: 'Both branches changed the same lines, so you must choose what the result should be' },
        { id: 'c', text: 'Your commits were lost' },
        { id: 'd', text: 'The branch must be deleted and redone' },
      ],
      correctChoiceId: 'b',
      hints: [
        'Ask what git would have to do to resolve it automatically.',
        'It is a question being asked of you, not a failure.',
      ],
      answer:
        'Both branches changed the same lines, so git is asking which version is correct rather than guessing. You edit the file to the intended result, then add and commit it.',
      misconceptions: [
        {
          match: ['broken', 'a', 'damaged'],
          explain:
            'Nothing is damaged. A conflict is git being careful — silently picking one side is what would actually lose work.',
        },
        {
          match: ['lost', 'c'],
          explain:
            'Both sets of commits are intact. The conflict is only about how to combine them in the merged result.',
        },
        {
          match: ['deleted', 'd', 'redone'],
          explain:
            'Conflicts are routine and are resolved in place, often in a minute. Nothing needs to be thrown away.',
        },
      ],
    },
  },

  {
    id: 'eng-versioning-messages',
    topicId: 'eng-versioning',
    title: 'Commit messages worth reading',
    level: 'advanced',
    difficulty: 4,
    keyIdea: 'Say what changed and why — the code already shows how.',
    explanation: [
      'A commit message is a note to whoever reads this history later, which is usually you, six months from now, with no memory of today.',
      '"Fixed stuff", "update", "asdf" are all common and all useless. They make history unsearchable at exactly the moment it matters most: when hunting for the change that broke something.',
      'The format that works: a short summary line under about 70 characters, written in the imperative ("Fix tax rounding on refunds"), then a blank line, then the why if it is not obvious.',
      'The why is the part the code cannot tell you. The diff already shows what changed. What it can never show is which bug report prompted it, or which two approaches you rejected first.',
    ],
    example: {
      code: `# Useless:
git commit -m "fix"

# Useful:
git commit -m "Fix tax rounding on refunds

Refunds used round() on a float, so 19.995 became 19.99
and the ledger drifted by a paisa per refund. Switched to
integer paise, matching how orders already store amounts."`,
      output: 'The second message answers the question a future reader will actually have.',
      caption: 'Write for the person who finds this commit while hunting a bug.',
    },
    question: {
      kind: 'short',
      prompt:
        'The diff already shows exactly what lines changed. So what is the most valuable thing a commit message adds?',
      accept: ['why', 'the reason', 'reason', 'intent', 'motivation', 'purpose'],
      hints: [
        'Think about what a diff can never show you.',
        'It is the one question a reader has that the code cannot answer.',
      ],
      answer:
        'The why. The diff shows what changed and how; only the message can record the reason, the bug it fixes, and the approaches that were rejected.',
      misconceptions: [
        {
          match: ['what changed', 'the changes', 'which lines'],
          explain:
            'The diff already shows that perfectly. Repeating it in prose adds nothing a reader could not see.',
        },
        {
          match: ['who', 'author', 'date', 'time'],
          explain:
            'Git records the author and timestamp automatically on every commit. The message does not need to.',
        },
      ],
    },
  },

  /* ---------------- Day 9 — Complexity and speed ---------------- */
  {
    id: 'eng-complexity-counting',
    topicId: 'eng-complexity',
    title: 'Count operations, not seconds',
    level: 'advanced',
    difficulty: 4,
    keyIdea: 'Measure how the work grows with the input size, because seconds depend on the machine and the growth does not.',
    explanation: [
      'Saying "this function takes 2 seconds" tells you almost nothing. On what machine, with how much data, under what load?',
      'The useful question is how the work grows as the input grows. If doubling the data doubles the time, that is one shape of problem. If doubling the data quadruples the time, that is a completely different one — and only the second will collapse on you.',
      'So you count operations relative to n, the input size. A loop over n items is n operations. A loop inside a loop is n times n. That count survives every change of hardware.',
      'This is why the analysis matters more than benchmarking early on. A slow machine running a well-shaped algorithm beats a fast machine running a badly-shaped one — and the gap widens with every extra row of data.',
    ],
    example: {
      code: `# n operations — grows in step with the data
for item in items:
    print(item)

# n * n operations — grows explosively
for a in items:
    for b in items:
        compare(a, b)

# 1,000 items: 1,000 vs 1,000,000 operations.
# 10,000 items: 10,000 vs 100,000,000.`,
      output: 'Ten times the data, ten thousand times the work.',
      caption: 'A nested loop over the same collection is the classic hidden trap.',
    },
    question: {
      kind: 'short',
      prompt:
        'A loop inside another loop, both over the same list of n items, does how many operations in total?',
      accept: ['n squared', 'n*n', 'n^2', 'n**2', 'n times n', 'n2'],
      hints: [
        'The inner loop runs completely for each single pass of the outer loop.',
        'n passes, each doing n operations.',
      ],
      answer:
        'n squared. The inner loop runs n times for each of the outer loop\'s n passes, so 1,000 items means 1,000,000 operations.',
      misconceptions: [
        {
          match: ['2n', '2 n', 'twice', 'double', 'n + n'],
          explain:
            'That would be two loops one after the other. Nesting multiplies rather than adds, which is why it is so much worse.',
        },
      ],
    },
  },

  {
    id: 'eng-complexity-bigo',
    topicId: 'eng-complexity',
    title: 'Big-O notation',
    level: 'advanced',
    difficulty: 5,
    keyIdea: 'Big-O names the growth shape, ignoring constants and small terms, because only the shape matters at scale.',
    explanation: [
      'Big-O is the shorthand engineers use for growth shape. O(n) means the work grows in proportion to the input. O(n²) means it grows with the square.',
      'It deliberately throws away detail. O(2n + 5) is written O(n), because at large n the doubling and the +5 are irrelevant next to the shape itself.',
      'That discarding feels wrong at first and is the point. It answers one question only: what happens when the data gets big? A 2x constant does not change the answer; a change from n to n² does.',
      'The honest limitation: Big-O says nothing about small inputs. An O(n²) algorithm can genuinely beat an O(n log n) one on 20 items, because the constants it ignores can dominate. Use Big-O to predict scale, then measure to decide.',
    ],
    example: {
      code: `# O(1) — same work regardless of size
first = items[0]

# O(n) — one pass
total = sum(items)

# O(n log n) — good sorting
items.sort()

# O(n^2) — nested pass
duplicates = [a for a in items for b in items if a == b]`,
      output: 'At n = 1,000,000: O(n) is a second, O(n^2) is weeks.',
      caption: 'Recognising these four shapes covers most code you will read.',
    },
    question: {
      kind: 'mcq',
      prompt: 'A function does 3n + 100 operations. What is its complexity in Big-O?',
      choices: [
        { id: 'a', text: 'O(3n + 100)' },
        { id: 'b', text: 'O(n)' },
        { id: 'c', text: 'O(100)' },
        { id: 'd', text: 'O(n squared)' },
      ],
      correctChoiceId: 'b',
      hints: [
        'Big-O drops constant multipliers and lower-order terms.',
        'Ask what dominates when n is a million.',
      ],
      answer:
        'O(n). The multiplier 3 and the constant 100 are dropped, because at large n the growth is proportional to n and nothing else matters.',
      misconceptions: [
        {
          match: ['3n + 100', 'a'],
          explain:
            'Big-O deliberately discards constants. Keeping them would make the notation machine-specific, which is exactly what it exists to avoid.',
        },
        {
          match: ['o(100)', 'c'],
          explain:
            'That would mean constant time — work that never grows. Here the 3n term grows without limit as n increases.',
        },
      ],
    },
  },

  {
    id: 'eng-complexity-shapes',
    topicId: 'eng-complexity',
    title: 'The shapes worth recognising',
    level: 'advanced',
    difficulty: 5,
    keyIdea: 'O(1), O(log n), O(n), O(n log n) and O(n²) cover almost everything you will meet — learn to spot them.',
    explanation: [
      'Five shapes cover the overwhelming majority of code. Recognising them by sight is a genuinely practical skill.',
      'O(1) is constant: dictionary lookup, list indexing, appending. O(log n) halves the problem each step: binary search. O(n) is a single pass: sum, max, a plain loop. O(n log n) is good sorting. O(n²) is a nested loop over the same data.',
      'The gaps are larger than intuition suggests. With a million items, O(log n) is about 20 steps, O(n) is a million, O(n log n) is about 20 million, and O(n²) is a trillion — which is not slow, it is never finishing.',
      'The most common real-world mistake is a membership test inside a loop. `if x in my_list` is itself O(n), so putting it in a loop makes O(n²) accidentally. Converting the list to a set makes that test O(1) and the whole thing O(n).',
    ],
    example: {
      code: `# Accidentally O(n^2) — "in" scans the whole list each time
seen = []
for item in items:
    if item not in seen:      # O(n) inside an O(n) loop
        seen.append(item)

# O(n) — set membership is O(1)
seen = set()
for item in items:
    if item not in seen:
        seen.add(item)`,
      output: 'At 100,000 items: minutes versus milliseconds.',
      caption: 'Same logic, same output, one data-structure change.',
    },
    question: {
      kind: 'short',
      prompt:
        'You have `if name in names:` inside a loop over n items, where names is a list. What is the total complexity, and what one change fixes it?',
      accept: ['set'],
      requireAll: ['set'],
      hints: [
        'Membership testing in a list has to scan it — that is O(n) by itself.',
        'Which built-in type can answer "is this in here?" in constant time?',
      ],
      answer:
        'It is O(n²), because the O(n) membership test runs inside an O(n) loop. Making names a set drops the test to O(1) and the whole loop to O(n).',
      misconceptions: [
        {
          match: ['sort'],
          explain:
            'Sorting helps if you then use binary search, but it is more work than needed. A set gives O(1) lookups directly.',
        },
        {
          match: ['nothing', 'fine', 'no problem'],
          explain:
            'It is fine for a hundred items and catastrophic for a hundred thousand. This exact pattern is one of the most common real-world performance bugs.',
        },
      ],
    },
  },

  {
    id: 'eng-complexity-measure',
    topicId: 'eng-complexity',
    title: 'Measure before optimising',
    level: 'advanced',
    difficulty: 5,
    keyIdea: 'Programmers guess wrong about what is slow — profile first, then optimise only the part that matters.',
    explanation: [
      'Two rules sit in tension and both are true. Choose a sensible algorithm from the start, because the shape is hard to change later. But do not hand-optimise details until you have measured.',
      'The reason is that intuition about slowness is famously unreliable. The loop you were worried about takes 2% of the runtime, and 90% is spent in a database call you never thought about.',
      'Optimising unmeasured code costs you twice: the time spent, and the readability lost. Clever code is harder to read forever, and you may have made no difference at all.',
      'Python gives you the tools directly. time.perf_counter() for a rough number, timeit for small snippets, and cProfile to see where the time actually goes across a whole program.',
    ],
    example: {
      code: `import cProfile

def build_report(rows):
    ...

cProfile.run("build_report(rows)")

#   ncalls  tottime  percall  filename:lineno(function)
#        1    0.002    0.002  report.py:12(format_rows)
#        1    4.310    4.310  report.py:20(fetch_prices)   <- here
#
# The loop you suspected: 0.002s. The real cost: 4.3s.`,
      output: 'The profiler points at the actual problem, which is rarely the suspected one.',
      caption: 'Two minutes of profiling saves an afternoon of optimising the wrong function.',
    },
    question: {
      kind: 'mcq',
      prompt: 'Your program is too slow. What should you do first?',
      choices: [
        { id: 'a', text: 'Rewrite the loops you think look slow' },
        { id: 'b', text: 'Profile it to find where the time actually goes' },
        { id: 'c', text: 'Rewrite the whole thing in a faster language' },
        { id: 'd', text: 'Buy a faster computer' },
      ],
      correctChoiceId: 'b',
      hints: [
        'Every option except one is acting on a guess.',
        'What would you need to know before any of the others could be the right call?',
      ],
      answer:
        'Profile it. Measuring tells you which part actually consumes the time, and it is very often not the part you suspected. Optimise that part, then measure again.',
      misconceptions: [
        {
          match: ['think look slow', 'a', 'rewrite the loops'],
          explain:
            'That is optimising on a hunch. You may spend an afternoon on code responsible for 2% of the runtime.',
        },
        {
          match: ['language', 'c', 'rewrite the whole'],
          explain:
            'An enormous cost to fix a problem you have not located. A poor algorithm is just as slow in a fast language.',
        },
        {
          match: ['computer', 'd', 'hardware'],
          explain:
            'Hardware buys a constant factor. It cannot rescue an O(n²) algorithm — the growth shape wins as data increases.',
        },
      ],
    },
  },
];
