import type { Lesson } from '../../types';

/** Lists, dictionaries and files — how real programs hold and store data. */
export const DATA_STRUCTURE_LESSONS: Lesson[] = [
  {
    id: 'lists-basics',
    topicId: 'lists',
    title: 'Lists and indexing',
    level: 'intermediate',
    difficulty: 3,
    keyIdea: 'A list holds items in order, and counting starts at 0.',
    explanation: [
      'A list holds several values in order, written inside square brackets and separated by commas.',
      'You reach an item by its position, called its index. Indexes start at 0, so the first item is items[0] and the third is items[2].',
      'Negative indexes count from the end: items[-1] is the last item. Asking for an index that does not exist raises an IndexError.',
    ],
    example: {
      code: `colors = ["red", "green", "blue"]
print(colors[0])
print(colors[-1])
print(len(colors))`,
      output: 'red\nblue\n3',
      caption: 'len() gives the number of items, so the last valid index is len - 1.',
    },
    question: {
      kind: 'short',
      prompt: 'Given colors = ["red", "green", "blue"], what does colors[1] give?',
      accept: ['green'],
      hints: [
        'Counting starts at 0, not 1.',
        'Index 0 is "red", so what sits at index 1?',
      ],
      answer: 'green. Index 0 is "red", index 1 is "green", index 2 is "blue".',
      misconceptions: [
        {
          match: ['red'],
          explain:
            'That is index 0. Python starts counting at 0, so index 1 is the second item, not the first.',
        },
        {
          match: ['blue'],
          explain:
            'blue is at index 2 (or -1). Index 1 is the middle item.',
        },
        {
          match: ['error', 'indexerror'],
          explain:
            'Index 1 is valid here — the list has three items, so indexes 0, 1 and 2 all work.',
        },
      ],
    },
  },

  {
    id: 'lists-methods',
    topicId: 'lists',
    title: 'Changing a list',
    level: 'intermediate',
    difficulty: 3,
    keyIdea: 'append, insert, remove and pop change the list in place and return None.',
    explanation: [
      'Lists are mutable — you can change them after creating them. append() adds to the end, insert(i, value) adds at a position, remove(value) deletes the first match, and pop() removes and returns the last item.',
      'These methods change the list in place. They do not give you a new list back.',
      'That is why numbers = numbers.append(4) is a classic bug: append returns None, so you throw the list away and keep None.',
    ],
    example: {
      code: `tasks = ["write", "test"]
tasks.append("ship")
tasks.insert(0, "plan")
print(tasks)
last = tasks.pop()
print(last, tasks)`,
      output: "['plan', 'write', 'test', 'ship']\nship ['plan', 'write', 'test']",
      caption: 'pop() is the one that both changes the list and gives you the removed item.',
    },
    question: {
      kind: 'short',
      prompt:
        'What does items hold afterwards?\n\nitems = [1, 2]\nitems = items.append(3)',
      accept: ['none'],
      hints: [
        'append changes the list in place. Ask what it hands back.',
        'Methods that modify a list return None.',
      ],
      answer:
        'None. append() modified the list but returned None, and that None was assigned over items. Write items.append(3) on its own line instead.',
      misconceptions: [
        {
          match: ['[1, 2, 3]', '1,2,3', '1, 2, 3'],
          explain:
            'The list really did become [1, 2, 3] for a moment — but then the assignment replaced items with append\'s return value, which is None.',
        },
        {
          match: ['error'],
          explain:
            'No error is raised, which is what makes this bug annoying. It only shows up later when you use items.',
        },
      ],
    },
  },

  {
    id: 'lists-slicing-loops',
    topicId: 'lists',
    title: 'Slicing and looping over lists',
    level: 'intermediate',
    difficulty: 4,
    keyIdea: 'A slice list[a:b] includes a and stops before b, and gives back a new list.',
    explanation: [
      'A slice takes a section of a list: items[1:4] gives items at indexes 1, 2 and 3. As with range, the end is not included.',
      'Leaving a side blank means "all the way": items[:2] is the first two, items[2:] is everything from index 2 on.',
      'To loop over a list, use for item in items. If you also need the position, use enumerate(items), which gives you index and item together.',
    ],
    example: {
      code: `letters = ["a", "b", "c", "d"]
print(letters[1:3])

for i, letter in enumerate(letters):
    print(i, letter)`,
      output: "['b', 'c']\n0 a\n1 b\n2 c\n3 d",
      caption: 'letters[1:3] has two items, not three — the end index is excluded.',
    },
    question: {
      kind: 'short',
      prompt: 'Given nums = [10, 20, 30, 40, 50], what is nums[1:3]?',
      accept: ['[20, 30]', '20, 30', '[20,30]', '20 30'],
      requireAll: ['20', '30'],
      reject: ['40'],
      hints: [
        'Start at index 1 and stop BEFORE index 3.',
        'That means indexes 1 and 2 only.',
      ],
      answer: '[20, 30]. Indexes 1 and 2 are included; index 3 is where it stops.',
      misconceptions: [
        {
          match: ['40'],
          explain:
            'Index 3 (the value 40) is the stopping point, so it is excluded. A slice a:b always stops just before b.',
        },
        {
          match: ['10'],
          explain:
            'The slice starts at index 1, so 10 (index 0) is left out.',
        },
      ],
    },
    stretch: {
      kind: 'code',
      prompt:
        'Write a list comprehension that builds a list of the squares of the numbers in nums.',
      requireAll: ['[', 'for', 'in', 'nums', ']'],
      hints: [
        'The shape is [expression for item in collection].',
        'The expression is n * n (or n ** 2).',
      ],
      answer: 'squares = [n * n for n in nums]',
    },
  },

  {
    id: 'dicts-basics',
    topicId: 'dicts',
    title: 'Dictionaries: looking things up by key',
    level: 'intermediate',
    difficulty: 3,
    keyIdea: 'A dictionary stores key/value pairs, and you look values up by key, not position.',
    explanation: [
      'A dictionary holds pairs: a key and the value it points to. You write it with curly braces and colons: {"name": "Ada", "age": 36}.',
      'You read a value with person["name"]. There are no positions — the key is the address.',
      'Asking for a missing key raises a KeyError. person.get("email") returns None instead, and person.get("email", "unknown") lets you choose a fallback.',
    ],
    example: {
      code: `person = {"name": "Ada", "age": 36}
print(person["name"])

person["city"] = "London"
print(person.get("email", "not set"))
print(person)`,
      output: "Ada\nnot set\n{'name': 'Ada', 'age': 36, 'city': 'London'}",
      caption: 'Assigning to a new key adds it; assigning to an existing key replaces its value.',
    },
    question: {
      kind: 'short',
      prompt:
        'Given person = {"name": "Ada"}, what happens when you run print(person["age"])?',
      accept: ['keyerror', 'key error', 'error'],
      hints: [
        'The key "age" is not in the dictionary at all.',
        'Square-bracket lookup is strict about missing keys.',
      ],
      answer:
        'It raises a KeyError, because "age" is not a key in the dictionary. Use person.get("age") if you want None instead of a crash.',
      misconceptions: [
        {
          match: ['none'],
          explain:
            'That is what .get() would give. Square brackets are stricter — a missing key is a KeyError.',
        },
        {
          match: ['0', 'empty', 'blank'],
          explain:
            'Python never invents a default for a missing key. It raises a KeyError so the mistake is visible.',
        },
      ],
    },
  },

  {
    id: 'dicts-iteration',
    topicId: 'dicts',
    title: 'Looping over a dictionary',
    level: 'intermediate',
    difficulty: 4,
    keyIdea: 'Looping over a dict gives its keys; .items() gives key and value together.',
    explanation: [
      'for key in scores loops over the keys only. That surprises people who expect values.',
      'scores.values() loops over the values, and scores.items() gives both at once, which you unpack into two loop variables.',
      'The "in" test also checks keys: "Ada" in scores asks whether Ada is a key, not whether it is a value.',
    ],
    example: {
      code: `scores = {"Ada": 90, "Sam": 78}

for name, score in scores.items():
    print(f"{name} scored {score}")

print("Ada" in scores)`,
      output: 'Ada scored 90\nSam scored 78\nTrue',
      caption: 'items() hands back pairs, which the two loop variables unpack.',
    },
    question: {
      kind: 'short',
      prompt:
        'What does this print?\n\nscores = {"Ada": 90, "Sam": 78}\nfor x in scores:\n    print(x)',
      accept: ['keys', 'ada', 'names', 'ada and sam', 'ada, sam'],
      reject: ['90', '78'],
      hints: [
        'Looping over a dictionary directly does not give you the values.',
        'It gives one particular half of each pair.',
      ],
      answer:
        'The keys: Ada then Sam. Use scores.values() for the numbers, or scores.items() for both.',
      misconceptions: [
        {
          match: ['90', '78', 'values', 'scores'],
          explain:
            'Looping over a dict gives keys, not values. You need .values() to get the numbers.',
        },
        {
          match: ['both', 'pairs', 'tuple'],
          explain:
            'You only get pairs when you ask for them with .items(). A plain loop gives the keys alone.',
        },
      ],
    },
  },

  {
    id: 'dicts-nested',
    topicId: 'dicts',
    title: 'Nesting lists and dictionaries',
    level: 'advanced',
    difficulty: 4,
    keyIdea: 'Values can be lists or dictionaries themselves, so you chain lookups left to right.',
    explanation: [
      'A dictionary value can be anything, including another dictionary or a list. This is how most real data (JSON, API responses, config files) is shaped.',
      'You read nested data left to right: data["users"][0]["name"] means "the users list, its first item, that item\'s name".',
      'Build the path one step at a time when debugging. Print data["users"] first, then data["users"][0], and the mistake usually becomes obvious.',
    ],
    example: {
      code: `data = {
    "users": [
        {"name": "Ada", "tags": ["admin"]},
        {"name": "Sam", "tags": []},
    ]
}

print(data["users"][0]["name"])
print(len(data["users"][1]["tags"]))`,
      output: 'Ada\n0',
      caption: 'Each step of the chain narrows the data down by one level.',
    },
    question: {
      kind: 'short',
      prompt:
        'With the data above, what expression gives the text "admin"?',
      accept: ['data["users"][0]["tags"][0]', "data['users'][0]['tags'][0]"],
      requireAll: ['users', '0', 'tags'],
      hints: [
        'Start from data, then the users list, then the first user.',
        'tags is a list, so you still need an index after it.',
      ],
      answer: 'data["users"][0]["tags"][0]',
      misconceptions: [
        {
          match: ['data["tags"]', "data['tags']"],
          explain:
            'tags is not a key of the top-level dictionary. It lives inside one of the user dictionaries, so you must go through data["users"][0] first.',
        },
      ],
    },
  },

  {
    id: 'files-reading',
    topicId: 'files',
    title: 'Reading a file',
    level: 'intermediate',
    difficulty: 4,
    keyIdea: 'open a file with `with`, and it closes itself even if something goes wrong.',
    explanation: [
      'open("notes.txt") gives you a file object. Reading it gives you text — everything from a file arrives as strings.',
      'Always use the with statement. When the indented block ends, Python closes the file for you, even if an error happened.',
      'f.read() gives the whole file as one string. Looping over the file gives one line at a time, which is better for large files. Each line keeps its newline character, so .strip() is usually next.',
    ],
    example: {
      code: `with open("notes.txt") as f:
    for line in f:
        print(line.strip())`,
      output: 'Each line of notes.txt, without the trailing newline.',
      caption: 'No f.close() needed — the with block handles it.',
    },
    question: {
      kind: 'mcq',
      prompt: 'Why is `with open(...) as f:` preferred over `f = open(...)`?',
      choices: [
        { id: 'a', text: 'It reads the file faster' },
        { id: 'b', text: 'It closes the file automatically, even if an error happens' },
        { id: 'c', text: 'It is the only way to read text files' },
        { id: 'd', text: 'It converts the text into numbers for you' },
      ],
      correctChoiceId: 'b',
      hints: [
        'Think about what has to happen after you finish with a file.',
        'The benefit shows up most when the code inside the block crashes.',
      ],
      answer:
        'It closes the file automatically when the block ends, including when an error is raised. That prevents leaked file handles and half-written files.',
      misconceptions: [
        {
          match: ['faster', 'a', 'speed'],
          explain:
            'Speed is unchanged. The benefit is guaranteed cleanup, not performance.',
        },
        {
          match: ['only way', 'c'],
          explain:
            'f = open(...) works too — you just have to remember f.close() yourself, and it gets skipped whenever an error jumps over that line.',
        },
      ],
    },
  },

  {
    id: 'files-writing',
    topicId: 'files',
    title: 'Writing to a file',
    level: 'intermediate',
    difficulty: 4,
    keyIdea: 'Mode "w" erases the file first; mode "a" adds to the end.',
    explanation: [
      'open() takes a mode. "r" reads (the default), "w" writes, and "a" appends.',
      'Mode "w" empties the file the moment you open it, before you write anything. If you meant to add to the file, that is data lost — use "a".',
      'write() does not add a newline. You add "\\n" yourself when you want one.',
    ],
    example: {
      code: `with open("log.txt", "w") as f:
    f.write("first line\\n")

with open("log.txt", "a") as f:
    f.write("second line\\n")`,
      output: 'log.txt now contains two lines.',
      caption: 'The "w" block created (or emptied) the file; the "a" block added to it.',
    },
    question: {
      kind: 'short',
      prompt:
        'A file already has 100 lines. You open it with mode "w" and write one line. How many lines does it have now?',
      accept: ['1', 'one'],
      reject: ['101'],
      hints: [
        'Mode "w" does something to the existing contents before you write.',
        'It truncates the file to empty as soon as it opens.',
      ],
      answer:
        'One. Mode "w" empties the file on open, so the 100 old lines are gone. Use "a" to keep them.',
      misconceptions: [
        {
          match: ['101'],
          explain:
            'That is what mode "a" would give. Mode "w" wipes the file first, so only the new line remains.',
        },
        {
          match: ['100'],
          explain:
            'The write definitely happened. The catch is that opening with "w" removed the old contents first.',
        },
      ],
    },
  },
];
