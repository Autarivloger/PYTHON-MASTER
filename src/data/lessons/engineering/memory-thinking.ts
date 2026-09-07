import type { Lesson } from '../../../types';

/**
 * Days 4-5: how Python holds data, and how to think about a problem before
 * writing any code. Day 4 in particular removes a whole family of bugs that
 * otherwise looks like the language behaving randomly.
 */
export const ENG_MEMORY_THINKING_LESSONS: Lesson[] = [
  /* ---------------- Day 4 — Names, objects and references ---------------- */
  {
    id: 'eng-memory-names',
    topicId: 'eng-memory',
    title: 'A variable is a label, not a box',
    level: 'intermediate',
    difficulty: 3,
    keyIdea: 'Assignment attaches a name to an object; it never copies the object.',
    explanation: [
      'Most beginners picture a variable as a box holding a value. In Python that picture is wrong, and every mutation bug you will ever hit comes from it.',
      'The truth: objects float in memory, and names are labels you stick on them. `x = [1, 2]` creates a list somewhere and points the label x at it.',
      'So `y = x` does not copy anything. It sticks a second label on the same object. Now x and y are two names for one list, and changing it through either name changes what both see, because there is only one list.',
      'You can check this directly. `is` asks "are these the same object?" while `==` asks "do these look the same?". Two different lists can be equal without being identical.',
    ],
    example: {
      code: `x = [1, 2]
y = x           # same object, second label
y.append(3)
print(x)        # x changed too

a = [1, 2]
b = [1, 2]      # a different object that happens to match
print(a == b)   # do they look the same?
print(a is b)   # are they the same object?`,
      output: '[1, 2, 3]\nTrue\nFalse',
      caption: 'One list with two names, versus two lists that merely look alike.',
    },
    question: {
      kind: 'short',
      prompt: 'After these lines, what does first hold?\n\nfirst = [1, 2]\nsecond = first\nsecond.append(3)',
      accept: ['[1, 2, 3]', '1, 2, 3', '[1,2,3]', '1 2 3'],
      hints: [
        'Ask how many actual lists exist here. Count carefully.',
        'The assignment added a second name to the same list — it did not create a new one.',
      ],
      answer:
        '[1, 2, 3]. There is only one list, with two names pointing at it. Appending through either name changes the single object both names refer to.',
      misconceptions: [
        {
          match: ['[1, 2]', '1, 2', 'unchanged', 'still'],
          explain:
            'That would be right if assignment copied the list — but it does not. It only attached a second label to the same object.',
        },
        {
          match: ['error'],
          explain:
            'Nothing here is invalid. This is exactly why the behaviour is dangerous: it runs silently and the surprise arrives much later.',
        },
      ],
    },
    stretch: {
      kind: 'code',
      prompt: 'Write a line that gives you a genuinely separate copy of the list first, called second.',
      requireAll: ['second', 'first'],
      hints: [
        'A slice of the whole list builds a new list, as does list().',
        'Any of first[:], list(first) or first.copy() will do it.',
      ],
      answer: 'second = first[:]        # or list(first), or first.copy()',
    },
  },

  {
    id: 'eng-memory-mutable',
    topicId: 'eng-memory',
    title: 'Mutable and immutable',
    level: 'intermediate',
    difficulty: 4,
    keyIdea: 'Lists, dicts and sets can be changed in place; numbers, strings and tuples cannot — they are replaced.',
    explanation: [
      'Some objects can be modified after they are created. Lists, dictionaries and sets are mutable. Numbers, strings, tuples and booleans are immutable.',
      'When you "change" a string, you are not changing it. `name = name + "!"` builds a brand new string and repoints the label. The original is untouched, and if nothing else refers to it, it is thrown away.',
      'This explains behaviour that otherwise looks inconsistent. Passing a list into a function lets the function change your list. Passing a string does not, because the function can only repoint its own local label.',
      'The rule of thumb: if it is mutable, sharing it means sharing the ability to change it. That is powerful and dangerous in equal measure.',
    ],
    example: {
      code: `def add_item(basket, label):
    basket.append("apple")     # mutates the caller's list
    label = label + " (new)"   # only repoints a local name
    return label

my_basket = []
my_label = "cart"
returned = add_item(my_basket, my_label)

print(my_basket)   # changed
print(my_label)    # unchanged
print(returned)`,
      output: "['apple']\ncart\ncart (new)",
      caption: 'Same function, same style of statement, opposite outcomes — because of mutability.',
    },
    question: {
      kind: 'mcq',
      prompt: 'Which of these is immutable in Python?',
      choices: [
        { id: 'a', text: 'list' },
        { id: 'b', text: 'dict' },
        { id: 'c', text: 'tuple' },
        { id: 'd', text: 'set' },
      ],
      correctChoiceId: 'c',
      hints: [
        'Three of these have methods like append, add or update. One has none.',
        'Which one can be used as a dictionary key?',
      ],
      answer:
        'tuple. Once built it cannot be changed, which is exactly why tuples can be dictionary keys and lists cannot.',
      misconceptions: [
        {
          match: ['list', 'a'],
          explain:
            'Lists are the classic mutable type — append, remove and sort all change the list in place.',
        },
        {
          match: ['dict', 'b', 'set', 'd'],
          explain:
            'Both are mutable: you can add and remove entries after creation. Only the tuple refuses all modification.',
        },
      ],
    },
  },

  {
    id: 'eng-memory-copies',
    topicId: 'eng-memory',
    title: 'Shallow copies and nested data',
    level: 'advanced',
    difficulty: 5,
    keyIdea: 'Copying a list copies the labels inside it, not the objects they point to.',
    explanation: [
      'You learned that `new = old[:]` makes a real copy. That is true, but only one level deep — and the gap catches experienced people, not just beginners.',
      'A list of lists contains references. Copying the outer list makes a new outer list holding the same inner references. Change an inner list through either copy and both see it, because the inner lists were never duplicated.',
      'This is called a shallow copy. When you need every level duplicated, `copy.deepcopy()` walks the whole structure and rebuilds it.',
      'deepcopy is not a free upgrade: it is slower, it uses more memory, and it can choke on objects holding things like open files. Reach for it deliberately, when your data really is nested and really is shared.',
    ],
    example: {
      code: `import copy

grid = [[0, 0], [0, 0]]
shallow = grid[:]
deep = copy.deepcopy(grid)

shallow[0][0] = 9

print(grid)      # changed
print(deep)      # protected`,
      output: '[[9, 0], [0, 0]]\n[[0, 0], [0, 0]]',
      caption: 'The outer list was copied. The two inner lists were shared.',
    },
    question: {
      kind: 'short',
      prompt:
        'rows = [[1], [2]] and copy_of = rows[:]. You run copy_of[0].append(99). What is rows now?',
      accept: ['[[1, 99], [2]]', '[[1,99],[2]]', '1, 99'],
      requireAll: ['99'],
      hints: [
        'The slice copied the outer list only.',
        'copy_of[0] and rows[0] are still the very same inner list.',
      ],
      answer:
        '[[1, 99], [2]]. The slice duplicated the outer list but not the inner ones, so both outer lists still point at the same inner list you just appended to.',
      misconceptions: [
        {
          match: ['[[1], [2]]', 'unchanged', 'no change'],
          explain:
            'That would be true for a deep copy. A slice only duplicates the top level, so the inner lists stayed shared.',
        },
      ],
    },
  },

  {
    id: 'eng-memory-default-args',
    topicId: 'eng-memory',
    title: 'The mutable default argument trap',
    level: 'advanced',
    difficulty: 5,
    keyIdea: 'A default value is created once when the function is defined, not each time it is called.',
    explanation: [
      'This is the single most notorious surprise in Python, and it follows directly from everything in Day 4.',
      'Default argument values are evaluated once, at the moment the `def` line runs. If that default is a mutable object like a list, every call that relies on the default shares the same one.',
      'So a function that looks like it starts with a fresh empty list actually accumulates results across calls, forever, for the lifetime of the program.',
      'The fix is a fixed idiom worth memorising: default to None, and build the real object inside the function body, where it is created once per call.',
    ],
    example: {
      code: `def broken(item, basket=[]):        # created ONCE
    basket.append(item)
    return basket

print(broken("a"))
print(broken("b"))    # leaks from the previous call

def fixed(item, basket=None):
    if basket is None:
        basket = []                 # created every call
    basket.append(item)
    return basket

print(fixed("a"))
print(fixed("b"))`,
      output: "['a']\n['a', 'b']\n['a']\n['b']",
      caption: 'The second broken() call is the bug. It should have printed ["b"].',
    },
    question: {
      kind: 'short',
      prompt:
        'What should you use as the default instead of an empty list, to avoid this trap?',
      accept: ['none'],
      hints: [
        'You need a default that cannot be mutated, then build the real value inside the body.',
        'It is the value Python uses to mean "nothing here".',
      ],
      answer:
        'None. Default to None, then inside the function do `if basket is None: basket = []`. That runs on every call, so each call gets a genuinely fresh list.',
      misconceptions: [
        {
          match: ['empty list', '[]', 'tuple', '()'],
          explain:
            'An empty tuple avoids the mutation but you cannot append to it. The standard fix is None plus a check in the body.',
        },
        {
          match: ['0', 'false'],
          explain:
            'Those are real values a caller might legitimately pass. None is the conventional "nothing was given" marker precisely because it is unambiguous.',
        },
      ],
    },
  },

  /* ---------------- Day 5 — Thinking like an engineer ---------------- */
  {
    id: 'eng-thinking-decompose',
    topicId: 'eng-thinking',
    title: 'Decomposition: from a vague task to steps',
    level: 'intermediate',
    difficulty: 3,
    keyIdea: 'Break a problem into steps small enough that you already know how to write each one.',
    explanation: [
      '"Build a program that tracks my expenses" is not something you can type. It is a wish. The engineering skill is turning it into a list of steps you can actually write.',
      'The method is to keep splitting until every step is something you already know how to do. If a step still makes you hesitate, it is too big — split it again.',
      'Write the steps in plain English first. This is not a formality; it is where you catch the questions you had not thought about, while changing your mind is still free.',
      'A good sign you have gone far enough: each step maps to roughly one function, and you could explain any single step to someone without mentioning the others.',
    ],
    example: {
      code: `# "Track my expenses" becomes:
#   1. read the saved expenses from a file      -> load_expenses()
#   2. ask the user for a new expense           -> prompt_expense()
#   3. check the amount is a valid number       -> parse_amount()
#   4. add it to the list                       -> add_expense()
#   5. write the list back to the file          -> save_expenses()
#   6. show the total                           -> total_of()
#
# Six small functions. Each is now obvious to write.`,
      output: 'A wish became six things you already know how to do.',
      caption: 'Notice that step 3 only appeared once the steps were written down.',
    },
    question: {
      kind: 'short',
      prompt:
        'You have broken a problem into steps, but one step still feels unclear and you do not know how to start it. What should you do?',
      accept: [
        'split', 'break it down', 'decompose', 'smaller', 'break it up',
        'divide', 'break it further', 'sub-steps',
      ],
      hints: [
        'The rule is that every step should be something you already know how to write.',
        'Apply the same method again to that one step.',
      ],
      answer:
        'Split that step further. A step you cannot start is still too big — break it into smaller steps until each one is something you already know how to write.',
      misconceptions: [
        {
          match: ['start coding', 'just write', 'begin anyway', 'try it'],
          explain:
            'Writing code to discover what you meant is how projects get stuck. Five more minutes of splitting saves hours of tangled code.',
        },
        {
          match: ['skip', 'ignore', 'leave it'],
          explain:
            'The unclear step is usually the real problem, and the whole program often depends on it. Skipping it just moves the difficulty later.',
        },
      ],
    },
  },

  {
    id: 'eng-thinking-edge-cases',
    topicId: 'eng-thinking',
    title: 'Edge cases: zero, one, and everything wrong',
    level: 'intermediate',
    difficulty: 4,
    keyIdea: 'Code written for the normal case breaks at the boundaries: empty, single, huge, and malformed input.',
    explanation: [
      'Beginners write for the case they imagined. Engineers write for that case and then deliberately ask what happens at the edges.',
      'The standard checklist is short and catches most real bugs. What if the input is empty? What if there is exactly one item? What if it is enormous? What if it is the wrong type entirely, or negative, or None?',
      'Averaging a list is the classic example. It works beautifully for [10, 20, 30] and raises ZeroDivisionError for []. The bug is not in the maths — it is in never having asked the question.',
      'Deciding what should happen at each edge is a design decision, not a detail. Should an empty list return 0, return None, or raise? Any of those can be right; silently crashing is not.',
    ],
    example: {
      code: `def average(numbers):
    return sum(numbers) / len(numbers)

print(average([10, 20, 30]))   # fine
print(average([]))             # ZeroDivisionError

def safe_average(numbers):
    if not numbers:
        return 0               # a decision, made on purpose
    return sum(numbers) / len(numbers)`,
      output: '20.0\nZeroDivisionError: division by zero',
      caption: 'The fix is one line. Noticing the need for it is the actual skill.',
    },
    question: {
      kind: 'short',
      prompt:
        'You wrote a function that finds the largest number in a list. Name one edge case you should test.',
      accept: [
        'empty', 'no items', 'one item', 'single', 'negative', 'all negative',
        'duplicate', 'none', 'not a number', 'strings', 'huge', 'large', 'equal',
      ],
      hints: [
        'Run through the checklist: empty, one item, huge, wrong type.',
        'An empty list is the one that breaks most naive implementations.',
      ],
      answer:
        'The empty list is the big one — there is no largest value, so you must decide what to do. Also worth testing: a single item, all-negative numbers, duplicates of the maximum, and non-numbers.',
      misconceptions: [
        {
          match: ['normal', 'three numbers', 'typical', 'ordinary'],
          explain:
            'That is the case you already had in mind while writing it, so it is the least likely to reveal a bug. Edge cases are the ones you did not picture.',
        },
      ],
    },
  },

  {
    id: 'eng-thinking-invariants',
    topicId: 'eng-thinking',
    title: 'Invariants: what must always be true',
    level: 'advanced',
    difficulty: 5,
    keyIdea: 'An invariant is a fact your program must never violate — naming them turns vague bugs into precise ones.',
    explanation: [
      'An invariant is something that must be true every time, no matter what path the code took. A bank balance is never negative. A shopping cart total always equals the sum of its items. A user is never logged in and deleted at once.',
      'Naming your invariants is unglamorous and disproportionately useful. Most serious bugs are an invariant quietly broken somewhere, then discovered much later somewhere unrelated.',
      'Once named, you can check them. An assert placed where an invariant should hold turns a mysterious failure three functions later into an immediate, precise error at the exact point things went wrong.',
      'This is also how you decide where validation belongs. Check at the boundary where data enters your system, then let the inside of the system trust its own invariants instead of re-checking everywhere.',
    ],
    example: {
      code: `class Account:
    def __init__(self, balance):
        self.balance = balance

    def withdraw(self, amount):
        if amount > self.balance:
            raise ValueError("insufficient funds")
        self.balance -= amount
        # The invariant, stated and enforced:
        assert self.balance >= 0, "balance went negative"
        return self.balance`,
      output: 'The assert fails loudly at the cause, not three screens later at a symptom.',
      caption: 'The check documents the rule and catches the day someone edits this method carelessly.',
    },
    question: {
      kind: 'mcq',
      prompt: 'What is the main benefit of asserting an invariant inside your code?',
      choices: [
        { id: 'a', text: 'It makes the program run faster' },
        { id: 'b', text: 'It fails immediately at the cause, instead of later at a symptom' },
        { id: 'c', text: 'It replaces the need for tests' },
        { id: 'd', text: 'It automatically fixes bad data' },
      ],
      correctChoiceId: 'b',
      hints: [
        'Think about the difference between finding out now and finding out in an hour.',
        'The value is in where and when the failure appears.',
      ],
      answer:
        'It fails immediately at the cause. Without it, a broken invariant travels silently through the system and surfaces somewhere unrelated, where the real cause is much harder to find.',
      misconceptions: [
        {
          match: ['faster', 'a'],
          explain:
            'Assertions cost a tiny amount of time, not save it. Their payoff is entirely in debugging speed, not runtime speed.',
        },
        {
          match: ['replaces', 'c', 'tests'],
          explain:
            'They complement tests rather than replacing them. Tests check known scenarios in advance; assertions watch the real system continuously.',
        },
        {
          match: ['fixes', 'd', 'automatically'],
          explain:
            'An assertion never repairs anything. It stops the program so the damage cannot spread further.',
        },
      ],
    },
  },
];
