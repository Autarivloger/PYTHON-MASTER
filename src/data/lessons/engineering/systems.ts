import type { Lesson } from '../../../types';

/**
 * Days 14-16: how programs talk to each other, how data survives, and how you
 * work inside a codebase other people also touch.
 */
export const ENG_SYSTEMS_LESSONS: Lesson[] = [
  /* ---------------- Day 14 — How the internet works ---------------- */
  {
    id: 'eng-web-request',
    topicId: 'eng-web',
    title: 'Clients, servers, requests and responses',
    level: 'advanced',
    difficulty: 4,
    keyIdea: 'A client sends a request, a server sends one response back, and then the connection is finished.',
    explanation: [
      'Everything on the web is one pattern: a client asks, a server answers. Your browser is a client. So is a Python script using requests.',
      'The exchange is strictly one request, one response. The server cannot decide later to send you something extra — that connection is done. Anything that looks like a server pushing updates (chat, live scores) is built on top of this, with either repeated requests or a special long-lived connection.',
      'A request carries a method (what you want to do), a URL (what you want it done to), headers (context like who you are), and sometimes a body (data you are sending).',
      'The critical mental shift is that the network is not reliable and not fast. Requests fail, time out, and arrive out of order. Code that assumes a request always succeeds will break in production — always set a timeout and always handle failure.',
    ],
    example: {
      code: `import requests

try:
    response = requests.get(
        "https://api.example.com/users/1",
        timeout=5,                      # never omit this
    )
    response.raise_for_status()         # turn 4xx/5xx into an error
    print(response.json())
except requests.Timeout:
    print("The server took too long.")
except requests.RequestException as e:
    print("Request failed:", e)`,
      output: 'Every network call is a call that can fail.',
      caption: 'Without timeout=, a hung server can freeze your program indefinitely.',
    },
    question: {
      kind: 'mcq',
      prompt: 'Why should every network request in real code specify a timeout?',
      choices: [
        { id: 'a', text: 'It makes the request faster' },
        { id: 'b', text: 'Without one, your program can wait indefinitely if the server never responds' },
        { id: 'c', text: 'It is required by HTTP' },
        { id: 'd', text: 'It encrypts the connection' },
      ],
      correctChoiceId: 'b',
      hints: [
        'Think about what your code does while waiting for an answer that never comes.',
        'The default in many libraries is to wait forever.',
      ],
      answer:
        'Without a timeout your program can block indefinitely waiting for a server that has hung. A timeout converts a silent freeze into an error you can handle.',
      misconceptions: [
        {
          match: ['faster', 'a'],
          explain:
            'A timeout does not speed anything up. It puts a limit on how long you are willing to wait before giving up.',
        },
        {
          match: ['required', 'c', 'http'],
          explain:
            'HTTP does not require it. It is a client-side decision, which is exactly why forgetting it is so easy.',
        },
        {
          match: ['encrypt', 'd'],
          explain:
            'Encryption comes from HTTPS. Timeouts are entirely about how long you wait.',
        },
      ],
    },
  },

  {
    id: 'eng-web-http',
    topicId: 'eng-web',
    title: 'Methods and status codes',
    level: 'advanced',
    difficulty: 4,
    keyIdea: 'The method says what you want done; the status code says what happened, and the first digit tells you who is at fault.',
    explanation: [
      'HTTP methods express intent. GET reads without changing anything. POST creates. PUT and PATCH update. DELETE removes.',
      'GET being safe to repeat matters more than it sounds. A GET should never change data, which is why a link that deletes something is a genuine bug — anything that crawls your pages will trigger it.',
      'Status codes come in bands, and the first digit is the whole story. 2xx succeeded, 3xx go elsewhere, 4xx you made a mistake, 5xx the server made a mistake.',
      'That 4xx/5xx split is the most practically useful thing here. A 404 or 401 means fix your request — wrong URL, missing credentials. A 500 means stop debugging your code and tell whoever runs the server.',
    ],
    example: {
      code: `# 200 OK             — worked
# 201 Created        — worked, something new exists
# 400 Bad Request    — your data was malformed
# 401 Unauthorized   — you did not prove who you are
# 403 Forbidden      — you did, and you still may not
# 404 Not Found      — no such thing
# 429 Too Many       — you are being rate limited
# 500 Server Error   — their bug, not yours

if response.status_code == 429:
    time.sleep(retry_after)     # back off and retry`,
      output: '4xx: look at your request. 5xx: look at their server.',
      caption: '401 means "who are you?" and 403 means "I know, and no."',
    },
    question: {
      kind: 'short',
      prompt:
        'Your API call returns 500. Is the problem most likely in your request, or on the server?',
      accept: ['server', 'their', 'on the server', 'server side'],
      hints: [
        'The first digit identifies which side went wrong.',
        '4xx is the client\'s fault; 5xx is the server\'s.',
      ],
      answer:
        'The server. 5xx means the server failed while handling an otherwise acceptable request. If your request were malformed you would get a 4xx instead.',
      misconceptions: [
        {
          match: ['my request', 'mine', 'my code', 'my fault'],
          explain:
            'That is the 4xx band. A 500 means the server crashed processing your request — retrying may help, but changing your request usually will not.',
        },
      ],
    },
  },

  {
    id: 'eng-web-json',
    topicId: 'eng-web',
    title: 'JSON and APIs',
    level: 'advanced',
    difficulty: 4,
    keyIdea: 'JSON is text that maps onto dicts and lists, so parsing it gives you ordinary Python data.',
    explanation: [
      'Two programs written in different languages need a shared format to exchange data. JSON is that format almost everywhere now.',
      'It is just text, and it maps very neatly onto Python: JSON objects become dicts, arrays become lists, strings, numbers and booleans become their obvious equivalents, and null becomes None.',
      'json.loads() turns text into Python data; json.dumps() goes the other way. The requests library gives you .json() as a shortcut for the first.',
      'The discipline worth building: never trust the shape of data you did not create. An API can omit a field, return null, or change without telling you. Use .get() with sensible defaults rather than assuming every key is present.',
    ],
    example: {
      code: `import json

text = '{"name": "Ada", "tags": ["admin"], "email": null}'
data = json.loads(text)

print(type(data))                     # dict
print(data["tags"][0])                # list indexing
print(data["email"])                  # None

# Defensive: the field may simply not be there tomorrow
print(data.get("phone", "not provided"))`,
      output: "<class 'dict'>\nadmin\nNone\nnot provided",
      caption: 'JSON null becomes None, and a missing key is different from a null one.',
    },
    question: {
      kind: 'short',
      prompt:
        'A JSON response sometimes omits the "phone" field. What is the safe way to read it in Python?',
      accept: ['get', '.get(', 'get(', 'data.get'],
      hints: [
        'Square brackets raise KeyError when the key is missing.',
        'There is a dictionary method that returns a default instead.',
      ],
      answer:
        'Use .get() with a default: data.get("phone", "not provided"). Square brackets raise KeyError the first time the field is absent.',
      misconceptions: [
        {
          match: ['data["phone"]', "data['phone']", 'square bracket', 'brackets'],
          explain:
            'That crashes the moment the field is missing — which is exactly the case you were told to expect.',
        },
        {
          match: ['try', 'except'],
          explain:
            'It works, but .get() expresses "this may be absent" in one line without wrapping every field access in a try block.',
        },
      ],
    },
  },

  /* ---------------- Day 15 — Data that outlives your program ---------------- */
  {
    id: 'eng-data-files-vs-db',
    topicId: 'eng-data',
    title: 'Files versus databases',
    level: 'advanced',
    difficulty: 4,
    keyIdea: 'A file must be read whole and offers no safety when two writers collide; a database queries, indexes and protects.',
    explanation: [
      'A file is the obvious way to save data, and it is genuinely right for small, simple, single-user cases. Config files and logs are files for good reasons.',
      'It stops being right sooner than people expect. To find one record you must read and parse the whole file. To update one row you must rewrite everything. And if two processes write at once, you get corruption with no warning.',
      'A database solves exactly those problems. It queries without loading everything, indexes so lookups stay fast as data grows, and handles concurrent writers safely.',
      'It also gives you transactions: a group of changes that either all happen or none do. This is what prevents the half-updated state you met on Day 3 — money leaving one account but never arriving in the other.',
    ],
    example: {
      code: `import sqlite3   # a real database, in one file, no server

conn = sqlite3.connect("tutor.db")
conn.execute("CREATE TABLE IF NOT EXISTS notes (id INTEGER PRIMARY KEY, body TEXT)")

with conn:                                   # transaction: all or nothing
    conn.execute("INSERT INTO notes (body) VALUES (?)", ("first note",))

for row in conn.execute("SELECT * FROM notes WHERE body LIKE ?", ("%first%",)):
    print(row)`,
      output: "(1, 'first note')",
      caption: 'SQLite ships with Python — a real database with nothing to install.',
    },
    question: {
      kind: 'mcq',
      prompt:
        'You need to find one record among 500,000. What does a database give you that a text file does not?',
      choices: [
        { id: 'a', text: 'It can find the record without reading all 500,000' },
        { id: 'b', text: 'It uses less disk space' },
        { id: 'c', text: 'It is written in a faster language' },
        { id: 'd', text: 'Nothing — they are equivalent' },
      ],
      correctChoiceId: 'a',
      hints: [
        'Think about what an index does, and about Day 9.',
        'A file has to be parsed from the beginning to find anything.',
      ],
      answer:
        'It can find the record without reading everything. An index turns an O(n) scan into roughly O(log n), so the lookup stays fast as data grows.',
      misconceptions: [
        {
          match: ['disk space', 'b'],
          explain:
            'A database usually uses more disk, because indexes cost space. You trade storage for speed deliberately.',
        },
        {
          match: ['faster language', 'c'],
          explain:
            'The win is the data structure, not the implementation language. A scan is a scan however fast the code is.',
        },
      ],
    },
  },

  {
    id: 'eng-data-sql',
    topicId: 'eng-data',
    title: 'Tables, rows and SQL',
    level: 'advanced',
    difficulty: 5,
    keyIdea: 'SQL describes what you want, not how to fetch it — the database works out the how.',
    explanation: [
      'A relational database stores tables. A table has columns with fixed types, and rows of actual data — much like a spreadsheet with rules enforced.',
      'SQL is how you talk to it, and it is declarative: you state what you want and the database decides how to get it. That is unusual and powerful. You do not write the loop.',
      'Four statements cover most work. SELECT reads, INSERT adds, UPDATE changes, DELETE removes. WHERE filters, ORDER BY sorts, and JOIN combines rows from two tables that share a value.',
      'One warning worth internalising early: UPDATE and DELETE without a WHERE clause apply to every row in the table. Run the equivalent SELECT first to see exactly what you are about to affect.',
    ],
    example: {
      code: `-- Read with a filter and an order
SELECT name, score FROM students
WHERE score >= 50
ORDER BY score DESC;

-- Combine two tables on a shared value
SELECT students.name, courses.title
FROM students
JOIN courses ON students.course_id = courses.id;

-- Check before you change:
SELECT * FROM students WHERE id = 7;   -- see it
UPDATE students SET score = 80 WHERE id = 7;`,
      output: 'You describe the result; the database plans the work.',
      caption: 'An UPDATE missing its WHERE rewrites every row, silently and instantly.',
    },
    question: {
      kind: 'short',
      prompt: 'What happens if you run `DELETE FROM students;` with no WHERE clause?',
      accept: [
        'all rows', 'every row', 'deletes everything', 'all the rows', 'whole table',
        'all data', 'everything',
      ],
      hints: [
        'WHERE is what limits which rows a statement applies to.',
        'With no limit, what is the scope?',
      ],
      answer:
        'Every row in the table is deleted. Without WHERE there is nothing restricting the scope. Always run the matching SELECT first to see what you are about to affect.',
      misconceptions: [
        {
          match: ['error', 'refuse', 'nothing happens', 'syntax'],
          explain:
            'It is completely valid SQL and it runs immediately. That is exactly why it is dangerous — the database assumes you meant it.',
        },
        {
          match: ['one row', 'first row'],
          explain:
            'SQL statements apply to every matching row, and with no WHERE every row matches.',
        },
      ],
    },
  },

  {
    id: 'eng-data-injection',
    topicId: 'eng-data',
    title: 'Why SQL injection happens',
    level: 'advanced',
    difficulty: 5,
    keyIdea: 'Building SQL by joining strings lets user input become code — always pass values as parameters.',
    explanation: [
      'If you build a query by gluing user input into a string, the database cannot tell your instructions apart from their data. Everything the user typed is read as SQL.',
      'So a user who types `\'; DROP TABLE students; --` into a login box is not entering a name. They are appending a command, and the database will run it, because as far as it can tell you wrote it.',
      'The fix is not to check for suspicious characters — that approach has failed repeatedly for thirty years. The fix is parameterised queries: put ? placeholders in the SQL and pass the values separately.',
      'Then the database receives structure and data as two separate things. A value can never become a command, no matter what it contains, because it was never part of the query text at all.',
    ],
    example: {
      code: `# NEVER do this
name = input("Name: ")
cursor.execute("SELECT * FROM users WHERE name = '" + name + "'")
# Input:  '; DROP TABLE users; --
# Runs:   SELECT * FROM users WHERE name = ''; DROP TABLE users; --'

# Always do this
cursor.execute("SELECT * FROM users WHERE name = ?", (name,))
# The value stays a value, whatever it contains.`,
      output: 'Same query, one is an open door and the other is not.',
      caption: 'The comma matters: (name,) is a tuple of one value.',
    },
    question: {
      kind: 'mcq',
      prompt: 'What is the correct defence against SQL injection?',
      choices: [
        { id: 'a', text: 'Remove quotes and semicolons from user input' },
        { id: 'b', text: 'Use parameterised queries with placeholders' },
        { id: 'c', text: 'Limit how long the input can be' },
        { id: 'd', text: 'Hide the error messages' },
      ],
      correctChoiceId: 'b',
      hints: [
        'The real problem is that data and instructions are travelling as one string.',
        'Which option keeps them separate rather than trying to sanitise?',
      ],
      answer:
        'Parameterised queries. Passing values separately from the SQL means input is never parsed as a command, whatever characters it contains.',
      misconceptions: [
        {
          match: ['remove quotes', 'a', 'semicolon', 'sanitis', 'sanitiz'],
          explain:
            'Filtering characters has been defeated over and over by encodings and edge cases. Parameterisation removes the whole class of attack instead of playing catch-up.',
        },
        {
          match: ['length', 'c', 'limit how long'],
          explain:
            'A destructive injection can be very short. Length limits are a reasonable input rule, not a security measure.',
        },
        {
          match: ['hide', 'd', 'error messages'],
          explain:
            'Hiding errors makes attacks slightly slower to develop and does nothing to prevent them. The vulnerability is unchanged.',
        },
      ],
    },
  },

  /* ---------------- Day 16 — Working as an engineer ---------------- */
  {
    id: 'eng-practice-reading',
    topicId: 'eng-practice',
    title: 'Reading code you did not write',
    level: 'advanced',
    difficulty: 4,
    keyIdea: 'Find the entry point and follow one path — never try to read a codebase from top to bottom.',
    explanation: [
      'Most of your working life is spent reading code, usually written by someone else, often with no explanation. Reading it well is a skill you can practise deliberately.',
      'Do not start at the top of a file and read down. Find the entry point — the main function, the route handler, the command — and follow one single path through the system, ignoring every branch you do not need.',
      'Run it. Add prints or set a breakpoint and watch the actual values move. Ten seconds of observed behaviour beats ten minutes of guessing at what a function probably does.',
      'Read the tests. A test suite is executable documentation: it shows exactly how the author intended each piece to be called and what they expected back, without the drift that afflicts written docs.',
    ],
    example: {
      code: `# Approaching an unfamiliar repo, in order:
#
# 1. README            -> what is this and how do I run it?
# 2. Entry point        -> main.py, app.py, the CLI, the route
# 3. ONE path            -> follow a single request all the way down
# 4. Tests               -> how is this meant to be used?
# 5. git log --oneline   -> what has changed recently, and why?
#
# Never: open every file and try to hold it all at once.`,
      output: 'One complete path teaches more than a hundred skimmed files.',
      caption: 'Recent commits also tell you which parts of the code are actually alive.',
    },
    question: {
      kind: 'short',
      prompt:
        'You have to understand a large unfamiliar codebase. What is the best way to start?',
      accept: [
        'entry point', 'main', 'readme', 'one path', 'follow one', 'run it',
        'start at the entry', 'tests',
      ],
      hints: [
        'Reading every file is not an option — there are too many.',
        'Find where execution begins and follow a single thread through it.',
      ],
      answer:
        'Start at the entry point and follow one path through the system, running it as you go. The README and the tests tell you the intended usage. Reading everything at once is not a strategy.',
      misconceptions: [
        {
          match: ['read every file', 'all the files', 'top to bottom', 'alphabetical'],
          explain:
            'That does not scale past a few thousand lines and gives no sense of how the pieces connect. One traced path teaches far more.',
        },
      ],
    },
  },

  {
    id: 'eng-practice-review',
    topicId: 'eng-practice',
    title: 'Code review',
    level: 'advanced',
    difficulty: 4,
    keyIdea: 'Review is about the code, not the person — and small changes get better reviews than big ones.',
    explanation: [
      'Code review is where someone reads your change before it becomes permanent. Done well it catches bugs early and spreads knowledge through a team; done badly it becomes a source of resentment.',
      'As the author, the most useful thing you control is size. A 50-line change gets real scrutiny. A 2,000-line change gets "looks good to me", because nobody can hold it in their head. Small changes are not just easier to review — they are reviewed better.',
      'Explain the why in the description. Reviewers can see what changed; what they cannot see is which approaches you rejected and what constraint forced this design.',
      'As the reviewer, comment on the code rather than the author, and separate must-fix from preference. "This crashes on an empty list" and "I would name this differently" are very different remarks and should not look identical.',
    ],
    example: {
      code: `# Unhelpful review comments
#   "This is wrong."
#   "Why did you do it like this?"
#
# Helpful ones
#   "This raises IndexError when rows is empty — worth a guard?"
#   "Optional: extracting this into parse_row() would let the
#    test cover it directly. Happy either way."
#
# The second pair says what, why, and how much it matters.`,
      output: 'Specific, about the code, and clear about severity.',
      caption: 'Marking something as optional is what stops review turning into a fight.',
    },
    question: {
      kind: 'mcq',
      prompt: 'Why is a small pull request usually reviewed better than a large one?',
      choices: [
        { id: 'a', text: 'Reviewers are paid per pull request' },
        { id: 'b', text: 'A reviewer can actually hold the whole change in their head' },
        { id: 'c', text: 'Small changes never contain bugs' },
        { id: 'd', text: 'Git struggles with large diffs' },
      ],
      correctChoiceId: 'b',
      hints: [
        'Think about what happens to attention when a diff is two thousand lines long.',
        'Large reviews tend to get approved without real scrutiny.',
      ],
      answer:
        'Because the reviewer can hold the whole change in their head. Beyond a few hundred lines, attention drops sharply and large changes get rubber-stamped.',
      misconceptions: [
        {
          match: ['never contain bugs', 'c'],
          explain:
            'Small changes absolutely contain bugs. The difference is that a reviewer has a real chance of spotting them.',
        },
        {
          match: ['git struggles', 'd'],
          explain:
            'Git handles enormous diffs without difficulty. The limitation is human attention, not the tool.',
        },
      ],
    },
  },

  {
    id: 'eng-practice-docs',
    topicId: 'eng-practice',
    title: 'Documentation people actually read',
    level: 'advanced',
    difficulty: 4,
    keyIdea: 'A README should get someone running in five minutes; everything else is secondary.',
    explanation: [
      'Most documentation fails by explaining the architecture to someone who cannot yet run the program. Answer the urgent question first.',
      'A README that works has a short order: what this is, how to install it, how to run it, and one worked example. Design discussion belongs after that, or in its own file.',
      'Write the commands exactly as they should be typed, and test them on a clean machine. Instructions that assume a tool you happen to have installed are the single most common reason a project will not start for someone new.',
      'Documentation also rots. Out-of-date instructions are worse than none, because they waste time and destroy trust. Update the README in the same commit as the change that invalidated it, or it will not happen.',
    ],
    example: {
      code: `# Project Name

One sentence on what this does and who it is for.

## Setup
    npm install

## Run
    npm run dev
    # then open http://localhost:5173

## Example
    ...one short worked example...

## How it works
    ...architecture, after the reader can already run it...`,
      output: 'Running first, understanding second.',
      caption: 'Exactly the structure of the README you already used to start this app.',
    },
    question: {
      kind: 'short',
      prompt: 'What should the first section of a README help the reader do?',
      accept: [
        'run it', 'get it running', 'install', 'set up', 'start', 'use it',
        'what it is', 'running',
      ],
      hints: [
        'Think about why someone opens a README at all.',
        'They usually have one urgent question before any others.',
      ],
      answer:
        'Understand what it is and get it running. Someone who cannot start the program has no use for its architecture yet.',
      misconceptions: [
        {
          match: ['architecture', 'design', 'internal', 'how it works'],
          explain:
            'That matters, but later. A reader who cannot run the project cannot make use of design detail.',
        },
        {
          match: ['license', 'contributors', 'credits'],
          explain:
            'Necessary in a project, but never the first thing a reader needs.',
        },
      ],
    },
  },

  {
    id: 'eng-practice-done',
    topicId: 'eng-practice',
    title: 'Knowing when it is done',
    level: 'advanced',
    difficulty: 5,
    keyIdea: 'Done means it works, it handles the edges, it is tested, it is readable, and someone else can run it.',
    explanation: [
      '"It works on my machine" is the beginning of the last 20% of the work, not the end of the job.',
      'A usable definition of done: it produces the right answer for normal input, it behaves sensibly at the edges, it has tests for both, someone else can read it, it is committed with a message explaining why, and a stranger can run it from the README.',
      'Equally important is knowing when to stop. Perfect is not on the list. Software that handles the real cases and ships beats software that is still being polished for an edge case nobody will hit.',
      'The judgement is about consequence. Code touching money, safety or personal data deserves far more rigour than a script you will run once and delete. Matching the effort to the stakes is itself an engineering skill.',
    ],
    example: {
      code: `# Before calling it done:
#   [ ] Correct for the normal case
#   [ ] Sensible at the edges (empty, one, huge, wrong type)
#   [ ] Tests cover both
#   [ ] Names and structure are readable
#   [ ] Committed with a message saying why
#   [ ] README lets someone else run it
#
# And: does the rigour match the stakes?`,
      output: 'Six checks, most of which take a minute each.',
      caption: 'The list is short because a list nobody uses is worth nothing.',
    },
    question: {
      kind: 'mcq',
      prompt: 'Your script gives the right answer on your test input. What is the honest status?',
      choices: [
        { id: 'a', text: 'Done — it works' },
        { id: 'b', text: 'Partly done — edge cases, tests, readability and setup instructions still remain' },
        { id: 'c', text: 'Done, as long as you keep the code to yourself' },
        { id: 'd', text: 'Not started' },
      ],
      correctChoiceId: 'b',
      hints: [
        'Working on one input is the first item on the list, not the last.',
        'Think about what happens when someone else runs it, or when the input is empty.',
      ],
      answer:
        'Partly done. Correct output on your input is the first check. Edge cases, tests, readability and setup instructions are what make it something you can rely on later.',
      misconceptions: [
        {
          match: ['done — it works', 'a', 'it works'],
          explain:
            'That is the state most abandoned projects are in. It works on one input, on one machine, and nobody can safely change it afterwards.',
        },
        {
          match: ['not started', 'd'],
          explain:
            'Working code is real progress. The point is that the remaining work is not zero.',
        },
      ],
    },
  },
];
