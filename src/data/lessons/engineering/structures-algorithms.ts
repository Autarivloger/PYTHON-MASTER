import type { Lesson } from '../../../types';

/**
 * Days 10-11: why each data structure is fast at what it is fast at, and the
 * handful of algorithmic moves that cover most problems you will meet.
 */
export const ENG_STRUCTURES_ALGORITHMS_LESSONS: Lesson[] = [
  /* ---------------- Day 10 — Data structures ---------------- */
  {
    id: 'eng-structures-arrays',
    topicId: 'eng-structures',
    title: 'Why indexing is instant',
    level: 'advanced',
    difficulty: 4,
    keyIdea: 'A list stores items in a row in memory, so the position of any item can be calculated rather than searched for.',
    explanation: [
      'Reaching items[5000] in a list of a million takes the same time as items[0]. That is worth understanding rather than accepting.',
      'The reason is layout. The items sit in a contiguous run of memory, each taking the same amount of space. So the machine calculates the address directly: start plus five thousand slots. One arithmetic step, no searching.',
      'That layout also explains the weaknesses. Inserting at the front means shifting every other item along to make room — O(n). Appending at the end is usually free, which is why building lists by appending is idiomatic and inserting at position 0 in a loop is a trap.',
      'It explains growth too. When a list fills its allocated space, Python allocates a bigger block and copies everything across. Individual appends are occasionally expensive, but averaged out they are cheap — which is called amortised O(1).',
    ],
    example: {
      code: `items = list(range(1_000_000))

items[999_999]      # instant — one calculation
items.append(1)     # cheap
items.insert(0, 1)  # slow — shifts a million items

# Building a list backwards is the classic mistake:
result = []
for x in data:
    result.insert(0, x)   # O(n^2) overall
# Append, then reverse once — O(n).`,
      output: 'Two ways to build the same list, wildly different cost.',
      caption: 'Use collections.deque when you genuinely need fast inserts at the front.',
    },
    question: {
      kind: 'mcq',
      prompt: 'Why is items.insert(0, x) so much slower than items.append(x)?',
      choices: [
        { id: 'a', text: 'Python checks the whole list for duplicates first' },
        { id: 'b', text: 'Every existing item must shift one position to make room' },
        { id: 'c', text: 'Inserting always creates a brand new list' },
        { id: 'd', text: 'There is no real difference' },
      ],
      correctChoiceId: 'b',
      hints: [
        'The items sit in a contiguous row in memory with no gaps.',
        'To free up position 0, what has to happen to everything else?',
      ],
      answer:
        'Every existing item must move one slot along. That is n moves, while appending usually writes into space already reserved at the end.',
      misconceptions: [
        {
          match: ['duplicates', 'a'],
          explain:
            'Lists never check for duplicates — they are perfectly happy to hold the same value many times.',
        },
        {
          match: ['new list', 'c'],
          explain:
            'insert modifies the list in place. The cost is the shifting, not a rebuild.',
        },
        {
          match: ['no real difference', 'd'],
          explain:
            'On a million items the difference is roughly a million-fold. It is one of the biggest easy wins in everyday code.',
        },
      ],
    },
  },

  {
    id: 'eng-structures-hash',
    topicId: 'eng-structures',
    title: 'How a dictionary finds things instantly',
    level: 'advanced',
    difficulty: 5,
    keyIdea: 'A hash function turns a key into a position, so lookup is a calculation instead of a search.',
    explanation: [
      'A dictionary with a million entries finds a key about as fast as one with ten. This seems impossible if you imagine it searching.',
      'It does not search. A hash function converts the key into a number, and that number determines which slot to look in. Computing the hash and jumping to that slot takes the same time regardless of how many entries exist.',
      'Two keys can hash to the same slot — a collision — and the dictionary handles it, at a small cost. Good hash functions make collisions rare enough that lookup stays effectively O(1).',
      'This is why dictionary keys must be immutable. The slot is chosen from the key\'s value; if the key could change afterwards, the entry would be filed under an address that no longer matches, and it would become unfindable. Hence: strings and tuples yes, lists no.',
    ],
    example: {
      code: `prices = {"apple": 50, "mango": 120}

print(hash("apple"))     # a big number
print(prices["apple"])   # hash -> slot -> value. No scanning.

# Why lists cannot be keys:
try:
    {[1, 2]: "value"}
except TypeError as e:
    print(e)`,
      output: '4602934857203948572\n50\nunhashable type: \'list\'',
      caption: '"Unhashable" means "can change, so its slot could not stay valid".',
    },
    question: {
      kind: 'short',
      prompt: 'Why can a tuple be a dictionary key when a list cannot?',
      accept: ['immutable', 'cannot change', 'unchangeable', 'hashable', 'does not change'],
      hints: [
        'The key determines which slot the entry is stored in.',
        'What would happen if the key changed after the entry was filed?',
      ],
      answer:
        'Because a tuple is immutable. Its hash cannot change, so the slot it maps to stays correct. A list could be modified after insertion, and the entry would be filed at an address that no longer matches.',
      misconceptions: [
        {
          match: ['faster', 'smaller', 'less memory'],
          explain:
            'Size and speed are not the issue. The requirement is that a key cannot change after it is used, because its value decides where the entry lives.',
        },
        {
          match: ['ordered', 'order'],
          explain:
            'Both are ordered. The distinction that matters here is mutability.',
        },
      ],
    },
  },

  {
    id: 'eng-structures-choosing',
    topicId: 'eng-structures',
    title: 'Choosing the right structure',
    level: 'advanced',
    difficulty: 5,
    keyIdea: 'Pick the structure from the operation you do most: order means list, lookup by key means dict, membership means set.',
    explanation: [
      'Most people default to a list for everything, because it is the first one they learned. The right question is which operation you will do most often.',
      'Need order and position? A list. Need to look something up by name? A dictionary. Need to ask "have I seen this?" or remove duplicates? A set. Need a fixed record that must not change? A tuple.',
      'The set case deserves emphasis because it is so commonly missed. Membership testing is O(n) on a list and O(1) on a set — the single most valuable data-structure swap in everyday Python.',
      'One trade-off to know: sets and dicts use more memory per item than lists, and sets do not keep duplicates or support indexing. That is usually a good trade, but it should be a choice rather than an accident.',
    ],
    example: {
      code: `# Order matters, duplicates allowed
history = ["login", "view", "view", "logout"]

# Look up by name
user = {"name": "Ada", "role": "admin"}

# "Have I seen this?" and de-duplication
seen = {"a1", "b2"}
print("a1" in seen)          # O(1)

# Fixed record that should not change
point = (12.5, 41.2)`,
      output: 'True',
      caption: 'Four structures, four different questions they answer well.',
    },
    question: {
      kind: 'short',
      prompt:
        'You are processing a stream of user IDs and only need to know whether each one has appeared before. Which structure should you use?',
      accept: ['set'],
      hints: [
        'You do not need order, and you do not need duplicates.',
        'The only operation is "have I seen this?"',
      ],
      answer:
        'A set. It answers membership in O(1), stores each value once, and needs no ordering — exactly matching the operation you are doing.',
      misconceptions: [
        {
          match: ['list'],
          explain:
            'A list works but each "have I seen this?" scans the whole thing. Over a large stream that becomes O(n²) and grinds to a halt.',
        },
        {
          match: ['dict', 'dictionary'],
          explain:
            'A dict would work, with the same O(1) lookup — but you would be storing a value you never use. A set is a dict without the values, which is exactly what you need here.',
        },
      ],
    },
  },

  {
    id: 'eng-structures-trees',
    topicId: 'eng-structures',
    title: 'Trees and nested data',
    level: 'advanced',
    difficulty: 5,
    keyIdea: 'A tree is data where each item holds children — folders, HTML, JSON and org charts are all trees.',
    explanation: [
      'Not all data is a flat row. A folder holds files and other folders. A web page holds elements holding elements. A JSON response holds objects holding objects. All of these are trees.',
      'The vocabulary is small: the top is the root, an item that holds others is a parent, the ones it holds are children, and an item with no children is a leaf.',
      'What makes trees powerful is that they are self-similar: any node with its children is itself a tree. This is why recursion and trees fit together so naturally — the function that processes a tree can call itself on each child.',
      'Balanced trees are also why some databases stay fast. Each step down eliminates half or more of the remaining data, so searching a million sorted records takes about twenty steps rather than a million.',
    ],
    example: {
      code: `tree = {
    "name": "project",
    "children": [
        {"name": "src", "children": [{"name": "app.py", "children": []}]},
        {"name": "README.md", "children": []},
    ],
}

def count_nodes(node):
    return 1 + sum(count_nodes(child) for child in node["children"])

print(count_nodes(tree))`,
      output: '4',
      caption: 'The function handles any depth without knowing the depth in advance.',
    },
    question: {
      kind: 'mcq',
      prompt: 'Which of these is NOT naturally a tree?',
      choices: [
        { id: 'a', text: 'A folder structure on disk' },
        { id: 'b', text: 'A shopping list of five items' },
        { id: 'c', text: 'The HTML of a web page' },
        { id: 'd', text: 'A company org chart' },
      ],
      correctChoiceId: 'b',
      hints: [
        'A tree needs items that contain other items.',
        'Which one is just a flat sequence?',
      ],
      answer:
        'A shopping list. It is a flat sequence with no nesting — a list. The other three all have items containing other items.',
      misconceptions: [
        {
          match: ['folder', 'a'],
          explain:
            'Folders are the classic tree: each one can hold files and further folders, to any depth.',
        },
        {
          match: ['html', 'c'],
          explain:
            'HTML is so tree-shaped that browsers literally call it the DOM tree.',
        },
      ],
    },
  },

  /* ---------------- Day 11 — Algorithms ---------------- */
  {
    id: 'eng-algorithms-search',
    topicId: 'eng-algorithms',
    title: 'Linear search and binary search',
    level: 'advanced',
    difficulty: 4,
    keyIdea: 'Checking every item is O(n); halving a sorted collection each step is O(log n).',
    explanation: [
      'Linear search checks each item until it finds a match. It works on anything and costs O(n).',
      'Binary search needs sorted data, and it is dramatically better. Look at the middle item. Too big? The answer is in the left half. Too small? The right half. Either way, half of everything is eliminated in one comparison.',
      'The numbers are hard to believe until you write them out. Finding an item among a million takes at most twenty comparisons. Among a billion, thirty.',
      'The catch is the precondition: the data must be sorted, and sorting costs O(n log n). So binary search pays off when you search many times, and not when you search once — in which case a single linear scan is cheaper than sorting first.',
    ],
    example: {
      code: `import bisect

names = sorted(["ada", "brian", "grace", "linus", "ken"])

i = bisect.bisect_left(names, "grace")
print(i, names[i])

# Roughly what it does:
#   middle = "grace"? compare, discard half, repeat.
# 5 names -> 3 steps.  1,000,000 names -> 20 steps.`,
      output: '2 grace',
      caption: 'Use the bisect module rather than writing this by hand — the off-by-one errors are notorious.',
    },
    question: {
      kind: 'short',
      prompt:
        'What must be true of your data before binary search can be used at all?',
      accept: ['sorted', 'in order', 'ordered', 'sort'],
      hints: [
        'The method depends on being able to discard one half after a single comparison.',
        'That only works if position tells you something about value.',
      ],
      answer:
        'It must be sorted. Discarding half the data after one comparison is only valid if order tells you which half the answer could be in.',
      misconceptions: [
        {
          match: ['unique', 'no duplicates'],
          explain:
            'Duplicates are fine — binary search still works, it just may land on any of the equal values.',
        },
        {
          match: ['numbers', 'numeric'],
          explain:
            'Any comparable type works, including strings. The requirement is order, not number-ness.',
        },
      ],
    },
  },

  {
    id: 'eng-algorithms-sorting',
    topicId: 'eng-algorithms',
    title: 'Sorting: what the computer is doing',
    level: 'advanced',
    difficulty: 5,
    keyIdea: 'Good sorts are O(n log n); use the built-in sort with a key rather than writing your own.',
    explanation: [
      'A naive sort compares every item with every other item: O(n²). Good sorts repeatedly split the data, sort the halves and merge them, giving O(n log n).',
      'Python\'s built-in sort is Timsort, which is a hybrid designed for real data. It detects runs that are already in order and exploits them, so partly-sorted input sorts much faster than the worst case.',
      'In practice you should almost never implement a sort. `sorted(items)` and `items.sort()` are written in C, heavily optimised, and correct — three things your hand-written version will not be.',
      'What you do need is the key argument. `sorted(people, key=lambda p: p["age"])` sorts by any property you like, and `reverse=True` flips the order. This covers essentially every real sorting need.',
    ],
    example: {
      code: `people = [
    {"name": "Ada", "age": 36},
    {"name": "Sam", "age": 24},
]

by_age = sorted(people, key=lambda p: p["age"])
print([p["name"] for p in by_age])

# Sort by two things: age, then name
by_both = sorted(people, key=lambda p: (p["age"], p["name"]))
print([p["name"] for p in by_both])`,
      output: "['Sam', 'Ada']\n['Sam', 'Ada']",
      caption: 'A tuple key sorts by the first element, then breaks ties with the second.',
    },
    question: {
      kind: 'code',
      prompt:
        'Write a line that sorts a list called books by each book\'s "title" key.',
      requireAll: ['sorted', 'books', 'key', 'title'],
      hints: [
        'Use sorted(collection, key=...)',
        'The key is a small function: lambda b: b["title"]',
      ],
      answer: 'by_title = sorted(books, key=lambda b: b["title"])',
      misconceptions: [
        {
          match: ['books.sort()', 'sorted(books)'],
          explain:
            'Without a key, Python tries to compare the dictionaries themselves and raises a TypeError. It needs to be told which field to sort on.',
        },
      ],
    },
  },

  {
    id: 'eng-algorithms-recursion',
    topicId: 'eng-algorithms',
    title: 'Recursion',
    level: 'advanced',
    difficulty: 5,
    keyIdea: 'A recursive function calls itself on a smaller piece, and must have a base case that stops it.',
    explanation: [
      'Recursion is a function that calls itself. It fits problems that contain smaller copies of themselves — trees, folders, nested data.',
      'Every recursive function needs two parts. The base case is the simplest input, answered directly with no further call. The recursive case reduces the problem and calls itself on the smaller version.',
      'Missing or unreachable base case means infinite recursion, and Python stops it with a RecursionError at around a thousand levels deep. That limit exists because each call consumes stack memory.',
      'Recursion is not always the right choice. Anything recursive can be written with a loop, and loops avoid the depth limit. Use recursion when the data is genuinely nested — walking a folder tree, parsing JSON — where the loop version is markedly uglier.',
    ],
    example: {
      code: `def count_files(folder):
    if not folder["children"]:      # base case
        return 1
    return sum(count_files(child)   # recursive case
               for child in folder["children"])

# Depth limit is real:
def forever(n):
    return forever(n + 1)           # RecursionError`,
      output: 'The base case is what turns recursion into an answer instead of a crash.',
      caption: 'Write the base case first. It is the part people forget.',
    },
    question: {
      kind: 'short',
      prompt:
        'A recursive function crashes with RecursionError. What is almost certainly missing or wrong?',
      accept: ['base case', 'base', 'stopping', 'stop condition', 'termination', 'exit condition'],
      hints: [
        'Something has to tell the function when to stop calling itself.',
        'It is the simplest case, answered without another call.',
      ],
      answer:
        'The base case. Either there is none, or the recursive calls never actually reach it — so the function keeps calling itself until Python\'s depth limit stops it.',
      misconceptions: [
        {
          match: ['too slow', 'memory', 'ram'],
          explain:
            'Depth, not speed or total memory, is what triggers this. Python caps recursion at around a thousand nested calls to protect the stack.',
        },
        {
          match: ['loop', 'use a loop'],
          explain:
            'A loop avoids the symptom but does not identify the mistake. The bug is a missing or unreachable stopping condition.',
        },
      ],
    },
  },
];
