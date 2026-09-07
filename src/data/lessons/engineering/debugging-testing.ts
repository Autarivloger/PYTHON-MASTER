import type { Lesson } from '../../../types';

/**
 * Days 6-7: finding bugs on purpose, and proving code works before a user
 * proves it does not. These two days separate people who can write code from
 * people who can maintain it.
 */
export const ENG_DEBUG_TEST_LESSONS: Lesson[] = [
  /* ---------------- Day 6 — Debugging as a discipline ---------------- */
  {
    id: 'eng-debugging-traceback',
    topicId: 'eng-debugging',
    title: 'Reading a traceback properly',
    level: 'intermediate',
    difficulty: 3,
    keyIdea: 'Read a traceback bottom-up: the last line says what went wrong, and the line above it says where.',
    explanation: [
      'A traceback looks like a wall of text, so beginners skim it or paste it straight into a search engine. It is actually a precise report, and reading it properly is the fastest debugging skill you can learn.',
      'Read it from the bottom. The very last line is the error type and message — what went wrong. Directly above is the line of code that raised it — where it went wrong.',
      'Above that, in reverse order, is the chain of calls that led there: this function called that one, which called this one. Python prints it oldest-first, which is why the bottom is the most relevant part.',
      'One practical trick: scan up the chain for the last file that belongs to you. When the error surfaces inside a library, the real mistake is usually in the last line of your own code that appears.',
    ],
    example: {
      code: `Traceback (most recent call last):
  File "app.py", line 20, in <module>
      main()
  File "app.py", line 15, in main
      total = add_tax(price)
  File "app.py", line 9, in add_tax
      return price * 1.13
TypeError: can't multiply sequence by non-int of type 'float'`,
      output: "The bug: price is a string, not a number — probably straight from input().",
      caption: 'Bottom line = what. Line above = where. The chain above that = how you got there.',
    },
    question: {
      kind: 'short',
      prompt: 'Which part of a traceback should you read first, and why?',
      accept: ['bottom', 'last line', 'last', 'bottom-up', 'from the bottom'],
      hints: [
        'One end tells you the actual error; the other tells you where the program started.',
        'Python prints the call chain oldest-first.',
      ],
      answer:
        'The bottom. The last line names the error type and message, and the line just above it shows the exact code that failed. The top is only how execution got there.',
      misconceptions: [
        {
          match: ['top', 'first line', 'beginning'],
          explain:
            'The top is the oldest call — usually just your program starting. It rarely contains the mistake. The specific failure is always at the bottom.',
        },
      ],
    },
  },

  {
    id: 'eng-debugging-reproduce',
    topicId: 'eng-debugging',
    title: 'Reproduce it before you fix it',
    level: 'intermediate',
    difficulty: 3,
    keyIdea: 'If you cannot make a bug happen on demand, you cannot know you have fixed it.',
    explanation: [
      'The first move on any bug is not to fix it. It is to make it happen reliably, on demand.',
      'Without that, you have no way to tell a real fix from a coincidence. Intermittent bugs "disappear" all the time — and come back in front of a user a week later, because nothing was actually repaired.',
      'Reproducing means finding the smallest set of steps and the exact input that triggers it every time. Strip away everything that turns out not to matter, one piece at a time.',
      'Very often the bug becomes obvious during this process. The act of stripping away everything irrelevant is itself the diagnosis — which is why "I made a minimal example and then saw it" is such a common experience.',
    ],
    example: {
      code: `# Reported: "the report crashes sometimes"
# Not actionable. Narrow it down:

# It crashes with this exact input, every time:
rows = [{"name": "Ada", "score": 90},
        {"name": "Sam"}]              # <- no "score" key

summarise(rows)   # KeyError: 'score'

# Now it is a bug you can fix and verify.`,
      output: 'Reliable reproduction turns "sometimes" into a specific missing key.',
      caption: 'This minimal case also becomes your regression test in about thirty seconds.',
    },
    question: {
      kind: 'mcq',
      prompt:
        'A bug appears "sometimes". You change some code and it has not happened since. What do you know?',
      choices: [
        { id: 'a', text: 'The bug is fixed' },
        { id: 'b', text: 'Almost nothing — you never established when it happens' },
        { id: 'c', text: 'The bug was caused by the code you changed' },
        { id: 'd', text: 'The bug was in the operating system' },
      ],
      correctChoiceId: 'b',
      hints: [
        'What would you need in order to prove the bug is gone?',
        'An intermittent bug not appearing for a while is not evidence of anything.',
      ],
      answer:
        'Almost nothing. Without a reliable reproduction, "it has not happened since" is not evidence. Reproduce it first, then fix it, then confirm the reproduction no longer triggers it.',
      misconceptions: [
        {
          match: ['fixed', 'a'],
          explain:
            'An intermittent bug can hide for days on its own. Absence of a crash is not proof of a repair.',
        },
        {
          match: ['caused by', 'c'],
          explain:
            'You changed something and a random event stopped appearing. That is correlation with a sample size of one.',
        },
      ],
    },
  },

  {
    id: 'eng-debugging-hypothesis',
    topicId: 'eng-debugging',
    title: 'One hypothesis at a time',
    level: 'advanced',
    difficulty: 4,
    keyIdea: 'Guess what is wrong, predict what you would see, then check — changing one thing at a time.',
    explanation: [
      'Bad debugging is changing three things, running it, and hoping. If it works you do not know why, and if it fails you have three new suspects.',
      'Good debugging is the scientific method at small scale. Form one hypothesis: "I think price is a string." Predict what you would observe if that is true: "printing type(price) will show str." Then check.',
      'Either you were right, and you have found it, or you were wrong, and you have eliminated something real. Both are progress. Aimless changes give you neither.',
      'Keep changes reversible while doing this. Debugging edits pile up fast, and version control is what lets you throw away ten minutes of experiments and return to a known state instantly.',
    ],
    example: {
      code: `# Hypothesis: price is a string, not a number.
# Prediction: type(price) prints <class 'str'>

print(type(price), repr(price))
# <class 'str'> '19.99'

# Confirmed. Now the fix is obvious and targeted:
price = float(price)`,
      output: "repr() shows the quotes, which print() alone would hide.",
      caption: 'repr() is the debugging print — it shows what a value IS, not how it looks.',
    },
    question: {
      kind: 'short',
      prompt:
        'Why is it a bad idea to change three suspicious things at once and then re-run?',
      accept: [
        'do not know which', 'which one', 'cannot tell', 'no idea which',
        'one at a time', 'which change', 'do not know why', "don't know which",
      ],
      hints: [
        'Imagine it works afterwards. What have you actually learned?',
        'Think about how you would explain the fix to someone else.',
      ],
      answer:
        'Because you will not know which change mattered. If it works you cannot explain why, and two of your edits may have introduced new problems you have not noticed. Change one thing, check, repeat.',
      misconceptions: [
        {
          match: ['slow', 'takes longer', 'time'],
          explain:
            'Changing several at once feels faster but usually is not — you end up untangling which edit did what. The problem is the loss of information, not the speed.',
        },
      ],
    },
  },

  {
    id: 'eng-debugging-bisect',
    topicId: 'eng-debugging',
    title: 'Bisection: halve the search space',
    level: 'advanced',
    difficulty: 5,
    keyIdea: 'Cut the suspect area in half, test which half holds the bug, repeat — a thousand lines becomes ten checks.',
    explanation: [
      'When you have no idea where a bug is, do not read code from the top hoping to spot it. Bisect.',
      'Pick a point in the middle and check whether the data is still correct there. If it is, the bug is after that point. If not, it is before. Either way you just eliminated half of everything in one step.',
      'The maths is startling. Halving repeatedly means a thousand lines takes about ten checks, and a million takes about twenty. This is the same idea as binary search, applied to your own code.',
      'It works on history too. `git bisect` does exactly this across commits: it checks out a commit halfway back, you say "good" or "bad", and it finds the exact commit that introduced the bug in a handful of steps.',
    ],
    example: {
      code: `# Somewhere in a long pipeline the data goes wrong.
data = load()          # correct here?
data = clean(data)     # <- check the middle first
data = enrich(data)
data = summarise(data) # definitely wrong by here

print(len(data), data[:2])   # midpoint check

# Correct at the midpoint -> bug is in enrich or summarise.
# Half the pipeline eliminated in one run.`,
      output: 'Two more checks will pin it to a single function.',
      caption: 'Always check the middle. Checking near an end wastes the halving.',
    },
    question: {
      kind: 'short',
      prompt:
        'Using bisection, roughly how many checks does it take to locate a bug in 1,000 lines of code?',
      accept: ['10', 'ten', 'about 10', '10 or so'],
      hints: [
        'Each check removes half of what is left.',
        'How many times must you halve 1,000 to reach 1?',
      ],
      answer:
        'About 10. Each check halves the space: 1000, 500, 250, 125, 63, 32, 16, 8, 4, 2, 1. Ten checks beats reading a thousand lines by a wide margin.',
      misconceptions: [
        {
          match: ['500'],
          explain:
            'That is one halving. The power comes from repeating it — each subsequent check halves what remains.',
        },
        {
          match: ['1000', 'all of them', 'every line'],
          explain:
            'That is the read-everything approach bisection exists to avoid. You never need to inspect most of the lines at all.',
        },
      ],
    },
  },

  /* ---------------- Day 7 — Testing ---------------- */
  {
    id: 'eng-testing-why',
    topicId: 'eng-testing',
    title: 'Why tests exist',
    level: 'intermediate',
    difficulty: 3,
    keyIdea: 'Tests are not about proving code works today — they are about knowing tomorrow when you break it.',
    explanation: [
      'The usual objection is fair: "I already checked it works." You did. The problem is not today.',
      'The real value arrives six months later, when you change something unrelated and quietly break a function you had forgotten existed. Manual checking does not scale to that, because you cannot re-check everything by hand after every change.',
      'A bug costs more the later it is found. Caught while writing, it is a minute. Caught in review, an hour. Caught by a user in production, it can mean corrupted data and an emergency.',
      'The deeper payoff is confidence. Untested code becomes code nobody dares change, and then it rots. A tested codebase is one you can refactor aggressively, because the tests tell you within seconds whether you broke something.',
    ],
    example: {
      code: `def apply_discount(price, percent):
    return price * (1 - percent / 100)

# Today you check by hand:  apply_discount(100, 10) -> 90.0
# Six months later someone "improves" it to:
#     return price - percent
# Still returns 90 for that one input. Silently wrong for
# every other input. A test with two cases catches it instantly.`,
      output: 'One example can pass while the logic is completely wrong.',
      caption: 'This is why a test suite uses several cases, including the awkward ones.',
    },
    question: {
      kind: 'mcq',
      prompt: 'What is the strongest argument for writing tests?',
      choices: [
        { id: 'a', text: 'They prove the code has no bugs' },
        { id: 'b', text: 'They tell you quickly when a future change breaks something' },
        { id: 'c', text: 'They make the code run faster' },
        { id: 'd', text: 'They are required by Python' },
      ],
      correctChoiceId: 'b',
      hints: [
        'Think about the value six months from now, not today.',
        'What do you lose if you have no tests and need to change something?',
      ],
      answer:
        'They tell you quickly when a future change breaks something. That safety net is what makes a codebase changeable instead of frightening.',
      misconceptions: [
        {
          match: ['no bugs', 'prove', 'a'],
          explain:
            'Tests show the presence of bugs, never their absence. They only check the cases someone thought to write.',
        },
        {
          match: ['faster', 'c'],
          explain:
            'Tests add runtime, not remove it. Their payoff is in development speed and confidence.',
        },
        {
          match: ['required', 'd'],
          explain:
            'Nothing in Python requires tests. That is exactly why the discipline has to be deliberate.',
        },
      ],
    },
  },

  {
    id: 'eng-testing-assert',
    topicId: 'eng-testing',
    title: 'Your first test is one line',
    level: 'intermediate',
    difficulty: 3,
    keyIdea: 'assert checks a condition and raises if it is false — that is the whole idea behind every test framework.',
    explanation: [
      'Testing sounds like it needs tooling. It does not. `assert expression` raises AssertionError when the expression is false, and does nothing at all when it is true.',
      'That is genuinely the core of every test framework you will ever use. The frameworks add discovery, reporting and helpful failure messages, but the check itself is this.',
      'You can start today: put a few asserts at the bottom of a file, guarded by the __main__ check so they only run when you run that file directly.',
      'One caution worth knowing: Python removes assert statements when run with the -O optimisation flag. That makes them ideal for tests and internal checks, and wrong for validating user input, which must always be a real if plus a raise.',
    ],
    example: {
      code: `def apply_discount(price, percent):
    return price * (1 - percent / 100)

if __name__ == "__main__":
    assert apply_discount(100, 10) == 90
    assert apply_discount(100, 0) == 100
    assert apply_discount(0, 50) == 0
    print("all checks passed")`,
      output: 'all checks passed',
      caption: 'Three cases, including the two edge cases. Runs in milliseconds, forever.',
    },
    question: {
      kind: 'code',
      prompt:
        'Write one assert that checks a function double(4) returns 8.',
      requireAll: ['assert', 'double(4)', '8'],
      hints: [
        'The shape is: assert expression == expected',
        'Write the call on the left and the expected value on the right.',
      ],
      answer: 'assert double(4) == 8',
      misconceptions: [
        {
          match: ['print'],
          explain:
            'Printing shows you the value but does not check it — you still have to read the output yourself. An assert fails on its own, without supervision.',
        },
        {
          match: ['= 8', 'double(4) = 8'],
          explain:
            'A single = assigns. Comparing needs ==, which is what an assert is testing.',
        },
      ],
    },
  },

  {
    id: 'eng-testing-pytest',
    topicId: 'eng-testing',
    title: 'A real test with pytest',
    level: 'advanced',
    difficulty: 4,
    keyIdea: 'pytest finds functions named test_* and runs them all, reporting every failure instead of stopping at the first.',
    explanation: [
      'pytest is the standard Python testing tool. Install it with `pip install pytest`, then run `pytest` in your project folder.',
      'It finds files named test_*.py, runs every function inside named test_*, and reports the results. A test passes if it finishes without raising. There is no special syntax to learn — plain asserts.',
      'The big improvement over a file full of asserts is that pytest keeps going after a failure. You see all five failing tests at once, not just the first, which tells you far more about what you broke.',
      'The convention is one test function per behaviour, with a name that reads as a sentence. `test_discount_of_zero_changes_nothing` tells you what broke without opening the file.',
    ],
    example: {
      code: `# test_pricing.py
from pricing import apply_discount

def test_applies_percentage():
    assert apply_discount(100, 10) == 90

def test_zero_discount_changes_nothing():
    assert apply_discount(100, 0) == 100

def test_full_discount_is_free():
    assert apply_discount(100, 100) == 0

# Run with:  pytest`,
      output: '=== 3 passed in 0.01s ===',
      caption: 'Each name states a behaviour, so a failure report is already half a diagnosis.',
    },
    question: {
      kind: 'short',
      prompt: 'What must a pytest test function\'s name start with for pytest to find it?',
      accept: ['test_', 'test'],
      hints: [
        'pytest discovers tests by naming convention alone.',
        'It is the same prefix used for the file names.',
      ],
      answer:
        'test_ — pytest collects functions whose names begin with test_, inside files named test_*.py. No registration or decorator is needed.',
      misconceptions: [
        {
          match: ['check', 'assert_', 'should'],
          explain:
            'Those read nicely but pytest will not collect them. The prefix is a fixed convention: test_.',
        },
        {
          match: ['anything', 'any name', 'does not matter'],
          explain:
            'The name is exactly how pytest finds tests. A well-written test function with the wrong prefix is silently never run, which is worse than having no test.',
        },
      ],
    },
  },

  {
    id: 'eng-testing-good-tests',
    topicId: 'eng-testing',
    title: 'What makes a test worth keeping',
    level: 'advanced',
    difficulty: 5,
    keyIdea: 'A good test checks one behaviour, fails for one reason, and does not depend on other tests.',
    explanation: [
      'Tests can be worse than useless. A test that fails randomly gets ignored, and once a team starts ignoring failures, the whole suite stops protecting anything.',
      'Three properties make a test worth keeping. It checks one behaviour, so a failure tells you exactly what broke. It is independent, so it passes whether run alone, with others, or in a different order. And it is deterministic — same input, same result, every time.',
      'The usual structure is arrange, act, assert: set up the input, run the thing, check the result. Keeping those three phases visible makes tests readable at a glance.',
      'Test behaviour, not implementation. A test that checks "the total is correct" survives a rewrite of how the total is computed. A test that checks which internal helper got called breaks every time you tidy anything, and teaches the team that tests are an obstacle.',
    ],
    example: {
      code: `# Fragile — depends on the clock and on another test's data.
def test_report():
    assert build_report()["date"] == "2026-09-07"

# Solid — one behaviour, no hidden dependencies.
def test_report_totals_all_rows():
    rows = [{"amount": 10}, {"amount": 5}]   # arrange
    report = build_report(rows)              # act
    assert report["total"] == 15             # assert`,
      output: 'The first fails tomorrow. The second fails only if the totalling is genuinely broken.',
      caption: 'Pass the data in rather than letting the test reach out for it.',
    },
    question: {
      kind: 'mcq',
      prompt: 'A test passes alone but fails when the whole suite runs. What is most likely wrong?',
      choices: [
        { id: 'a', text: 'pytest has a bug' },
        { id: 'b', text: 'The test depends on state left behind by another test' },
        { id: 'c', text: 'The test needs to be run twice' },
        { id: 'd', text: 'The code under test is too fast' },
      ],
      correctChoiceId: 'b',
      hints: [
        'The only thing that changed is what ran before it.',
        'Think about shared state: files, module-level variables, a database.',
      ],
      answer:
        'It depends on state left by another test — a shared file, a module-level variable, or database rows. Each test must set up everything it needs and clean up after itself.',
      misconceptions: [
        {
          match: ['pytest', 'a', 'bug in'],
          explain:
            'Order-dependent failures are almost always shared state in the tests themselves. Suspect your own setup long before the tool.',
        },
        {
          match: ['twice', 'c'],
          explain:
            'Re-running hides the symptom without addressing it. The test would still be unreliable, just less visibly.',
        },
      ],
    },
  },
];
