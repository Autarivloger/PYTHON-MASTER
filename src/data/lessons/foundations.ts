import type { Lesson } from '../../types';

/**
 * Beginner foundations: what Python is, variables, data types, input/output.
 * Every lesson is small on purpose — one idea, one example, one question.
 */
export const FOUNDATION_LESSONS: Lesson[] = [
  {
    id: 'intro-what-is-python',
    topicId: 'intro',
    title: 'What is Python?',
    level: 'beginner',
    difficulty: 1,
    keyIdea: 'Python is a language for writing instructions a computer runs one line at a time.',
    explanation: [
      'Python is a programming language. You write instructions in a text file, and Python reads that file and does what the instructions say.',
      'Python is popular because the instructions look close to plain English. There are no semicolons at the end of lines and no curly braces around blocks — Python uses indentation (spaces at the start of a line) instead.',
      'A Python file ends in .py. You run it from a terminal with: python file.py. Python reads the file from top to bottom, one line at a time.',
    ],
    example: {
      code: 'print("Hello, Python!")',
      output: 'Hello, Python!',
      caption: 'The smallest useful Python program: one instruction that shows text on the screen.',
    },
    question: {
      kind: 'mcq',
      prompt: 'In what order does Python run the lines of your file?',
      choices: [
        { id: 'a', text: 'Top to bottom, one line at a time' },
        { id: 'b', text: 'All lines at the same time' },
        { id: 'c', text: 'Bottom to top' },
        { id: 'd', text: 'In a random order each run' },
      ],
      correctChoiceId: 'a',
      hints: [
        'Think about reading a recipe. You do not do step 5 before step 1.',
        'Python is sequential: it finishes one instruction, then starts the next.',
      ],
      answer:
        'Top to bottom, one line at a time. Python finishes each instruction before moving to the next one.',
      misconceptions: [
        {
          match: ['same time', 'all at once', 'parallel', 'b'],
          explain:
            'Lines do not run at the same time. Plain Python code is sequential — that is why a variable must be created before you use it.',
        },
        {
          match: ['random', 'd'],
          explain:
            'The order is never random. If it were, the same program could give a different result every run.',
        },
      ],
    },
    stretch: {
      kind: 'short',
      prompt: 'Name one thing Python uses instead of curly braces to group a block of code.',
      accept: ['indentation', 'indent', 'spaces', 'whitespace', 'tabs'],
      hints: ['It is about what sits at the start of the line.', 'Four spaces at the start of a line is the usual style.'],
      answer: 'Indentation — the spaces at the start of a line group code into blocks.',
    },
  },

  {
    id: 'intro-running-code',
    topicId: 'intro',
    title: 'Running Python code',
    level: 'beginner',
    difficulty: 1,
    keyIdea: 'A script runs a whole file; the interactive shell runs one line and shows the result.',
    explanation: [
      'There are two normal ways to run Python. The first is a script: you save your code in a file such as hello.py and run python hello.py in a terminal.',
      'The second is the interactive shell. Type python with no filename, and you get a >>> prompt where each line runs as soon as you press Enter.',
      'In a script, nothing is printed unless you ask for it with print(). In the shell, the value of the line you typed is echoed back to you automatically. This difference confuses almost everyone at first.',
    ],
    example: {
      code: `# saved as hello.py, run with: python hello.py
name = "Ada"
print("Hello,", name)`,
      output: 'Hello, Ada',
      caption: 'A line starting with # is a comment. Python ignores it; it is a note for humans.',
    },
    question: {
      kind: 'short',
      prompt:
        'A file contains one line: 2 + 3. You run it with python file.py and nothing appears. Why?',
      accept: ['print', 'no print', 'not printed', 'need print', 'missing print'],
      hints: [
        'The calculation really did happen. The problem is what happened to the result.',
        'In a script, Python only shows something on screen when you ask it to.',
      ],
      answer:
        'Python did the addition but never showed it. A script only displays what you pass to print(), so you need print(2 + 3).',
      misconceptions: [
        {
          match: ['error', 'syntax', 'invalid', 'wrong'],
          explain:
            'There is no error here — 2 + 3 is perfectly valid Python. The result was simply calculated and thrown away.',
        },
        {
          match: ['comment', '#'],
          explain:
            'Nothing here is a comment. The line ran normally; the result just was not displayed.',
        },
      ],
    },
  },

  {
    id: 'variables-basics',
    topicId: 'variables',
    title: 'Variables: naming a value',
    level: 'beginner',
    difficulty: 1,
    keyIdea: 'A variable is a name that points to a value, created with name = value.',
    explanation: [
      'A variable is a name for a value. You create one with a single equals sign: the name on the left, the value on the right.',
      'Read age = 25 as "age is set to 25", not as "age equals 25". The equals sign here is an instruction, not a question.',
      'You can change a variable later by assigning again. The old value is simply forgotten.',
    ],
    example: {
      code: `age = 25
age = age + 1
print(age)`,
      output: '26',
      caption: 'The right side is worked out first (25 + 1), then stored back into age.',
    },
    question: {
      kind: 'short',
      prompt: 'After these two lines, what does score hold?\n\nscore = 10\nscore = 4',
      accept: ['4', 'four'],
      hints: [
        'Assignment replaces the old value. It does not add to it.',
        'Run the lines in order in your head: first score becomes 10, then the second line runs.',
      ],
      answer: '4. The second assignment replaced the value 10 completely.',
      misconceptions: [
        {
          match: ['14', '10 and 4', 'both'],
          explain:
            'A variable holds exactly one value at a time. The second assignment does not add to the first — it overwrites it.',
        },
        {
          match: ['10'],
          explain:
            'The lines run top to bottom, so the last assignment wins. score = 4 ran after score = 10.',
        },
        {
          match: ['error'],
          explain:
            'Reassigning a variable is completely normal in Python; it is not an error.',
        },
      ],
    },
    stretch: {
      kind: 'code',
      prompt: 'Write one line that creates a variable called city holding the text Kathmandu.',
      requireAll: ['city', '=', 'kathmandu'],
      hints: [
        'Text values need quotation marks around them.',
        'The shape is: name = "value".',
      ],
      answer: 'city = "Kathmandu"',
    },
  },

  {
    id: 'variables-naming',
    topicId: 'variables',
    title: 'Naming variables well',
    level: 'beginner',
    difficulty: 2,
    keyIdea: 'Names use lowercase words joined by underscores and must not start with a digit.',
    explanation: [
      'A variable name may contain letters, digits and underscores. It cannot start with a digit and cannot contain spaces or dashes.',
      'Python style is lowercase words joined by underscores: total_price, user_name, is_ready. This is called snake_case.',
      'Names are case sensitive: Total and total are two different variables. Choose names that say what the value means — n is rarely worth the confusion later.',
    ],
    example: {
      code: `total_price = 19.99
tax_rate = 0.13
final_price = total_price * (1 + tax_rate)
print(final_price)`,
      output: '22.5887',
      caption: 'Good names make the last line readable without a comment.',
    },
    question: {
      kind: 'mcq',
      prompt: 'Which of these is NOT a valid Python variable name?',
      choices: [
        { id: 'a', text: 'user_age' },
        { id: 'b', text: '2nd_place' },
        { id: 'c', text: '_count' },
        { id: 'd', text: 'itemTotal' },
      ],
      correctChoiceId: 'b',
      hints: [
        'Look at the very first character of each name.',
        'Python needs to tell names and numbers apart, so one of these first characters is not allowed.',
      ],
      answer:
        '2nd_place is invalid because a name cannot start with a digit. The others are all legal (itemTotal works but snake_case is the usual style).',
      misconceptions: [
        {
          match: ['_count', 'c', 'underscore'],
          explain:
            'A leading underscore is legal. It is often used to mean "internal, do not touch", but Python accepts it fine.',
        },
        {
          match: ['itemtotal', 'd', 'camel'],
          explain:
            'camelCase is legal Python — just not the usual style. Legal and stylish are two different questions.',
        },
      ],
    },
  },

  {
    id: 'types-numbers-and-text',
    topicId: 'types',
    title: 'Numbers and text',
    level: 'beginner',
    difficulty: 2,
    keyIdea: 'int and float are numbers; str is text and always sits inside quotes.',
    explanation: [
      'Every value in Python has a type. The three you meet first are int (whole numbers), float (numbers with a decimal point) and str (text, short for "string").',
      'Text must sit inside quotes: "hello" or \'hello\'. Both kinds of quote work, as long as you match them.',
      'The quotes matter. 25 is a number you can do arithmetic with. "25" is text that happens to look like a number.',
    ],
    example: {
      code: `print(2 + 3)
print("2" + "3")
print(type(2.5))`,
      output: "5\n23\n<class 'float'>",
      caption: 'With numbers, + adds. With strings, + joins them end to end.',
    },
    question: {
      kind: 'short',
      prompt: 'What does print("7" + "2") show?',
      accept: ['72', '"72"'],
      hints: [
        'Both values are in quotes, so neither one is a number.',
        'For text, + means "stick these together", not "add".',
      ],
      answer: '72. Both values are strings, so + joins them instead of adding them.',
      misconceptions: [
        {
          match: ['9', 'nine'],
          explain:
            'That would be the answer without the quotes. Because both values are strings, Python joins them rather than adding.',
        },
        {
          match: ['error', 'typeerror'],
          explain:
            'String + string is allowed and means joining. You only get an error when you mix a string with a number, like "7" + 2.',
        },
      ],
    },
  },

  {
    id: 'types-booleans-none',
    topicId: 'types',
    title: 'Booleans and None',
    level: 'beginner',
    difficulty: 2,
    keyIdea: 'bool is True or False; None is a real value meaning "nothing here yet".',
    explanation: [
      'A boolean (type bool) has exactly two possible values: True and False. Both start with a capital letter — true with a small t is an error.',
      'Comparisons produce booleans. 5 > 3 is not a question Python leaves open; it evaluates to True.',
      'None is separate. It is Python\'s way of saying "no value". A variable set to None exists but holds nothing meaningful yet.',
    ],
    example: {
      code: `is_adult = 20 >= 18
print(is_adult)

winner = None
print(winner is None)`,
      output: 'True\nTrue',
      caption: 'Use "is None" to test for None, not "== None".',
    },
    question: {
      kind: 'short',
      prompt: 'What is the value of the expression 10 == 10.0 ?',
      accept: ['true'],
      reject: ['not true'],
      hints: [
        'The == operator asks "are these equal?" and answers with True or False.',
        'Python compares numbers by value, not by type, so an int and a float can be equal.',
      ],
      answer: 'True. 10 and 10.0 are different types but the same numeric value, so == says True.',
      misconceptions: [
        {
          match: ['false'],
          explain:
            'Different types does not mean unequal. == compares the numeric value here, and 10 equals 10.0. (Use "is" only for identity, not for numbers.)',
        },
        {
          match: ['10', '10.0'],
          explain:
            'The == operator does not give back a number. It answers a yes/no question, so the result is a boolean.',
        },
      ],
    },
  },

  {
    id: 'types-conversion',
    topicId: 'types',
    title: 'Converting between types',
    level: 'beginner',
    difficulty: 2,
    keyIdea: 'int(), float() and str() convert values; mixing str and int without converting is an error.',
    explanation: [
      'Python will not quietly turn text into a number for you. "5" + 1 raises a TypeError.',
      'You convert on purpose with int(), float() and str(). int("5") gives the number 5, and str(5) gives the text "5".',
      'int() on text only works if the text really looks like a whole number. int("hello") and int("3.7") both raise a ValueError.',
    ],
    example: {
      code: `count = "5"
total = int(count) + 1
print(total)
print("Total: " + str(total))`,
      output: '6\nTotal: 6',
      caption: 'Convert the string to a number to add, and the number back to a string to join.',
    },
    question: {
      kind: 'code',
      prompt:
        'The variable price holds the text "20". Write one line that prints it as a number doubled (it should show 40).',
      requireAll: ['int(', 'price', 'print'],
      hints: [
        'You cannot multiply text by 2 and get 40 — "20" * 2 gives "2020".',
        'Wrap price in int() first, then multiply by 2.',
      ],
      answer: 'print(int(price) * 2)',
      misconceptions: [
        {
          match: ['price * 2', 'price*2'],
          explain:
            'Multiplying a string repeats it: "20" * 2 is "2020". You need int(price) so Python does arithmetic.',
        },
        {
          match: ['str('],
          explain:
            'str() goes the other way — it makes text. Here you need to go from text to a number, which is int().',
        },
      ],
    },
  },

  {
    id: 'io-print',
    topicId: 'io',
    title: 'Showing output with print()',
    level: 'beginner',
    difficulty: 1,
    keyIdea: 'print() displays values; commas separate several values and add a space.',
    explanation: [
      'print() shows values on the screen. You can pass several values separated by commas, and Python puts a single space between them.',
      'An f-string is usually clearer: put f before the opening quote and write variable names inside curly braces.',
      'print() adds a line break at the end. You can change that with end="", which is handy when building one line from several prints.',
    ],
    example: {
      code: `name = "Sam"
score = 92
print("Player", name, "scored", score)
print(f"{name} scored {score} points")`,
      output: 'Player Sam scored 92\nSam scored 92 points',
      caption: 'The f-string version reads like the sentence it produces.',
    },
    question: {
      kind: 'code',
      prompt:
        'Using an f-string, write one line that prints: Hello, Ada!  — where the name comes from a variable called name.',
      requireAll: ['print', 'f"', 'name'],
      hints: [
        'An f-string starts with f right before the opening quote.',
        'Inside the quotes, put the variable name in curly braces: {name}.',
      ],
      answer: 'print(f"Hello, {name}!")',
      misconceptions: [
        {
          match: ['+ name', 'name +'],
          explain:
            'Joining with + works, but the question asked for an f-string. An f-string avoids the type errors that + causes with numbers.',
        },
        {
          match: ['{name}'],
          explain:
            'The braces are right, but without the f before the quote Python prints the braces literally instead of the value.',
        },
      ],
    },
  },

  {
    id: 'io-input',
    topicId: 'io',
    title: 'Reading input with input()',
    level: 'beginner',
    difficulty: 2,
    keyIdea: 'input() always returns a string, so convert it when you need a number.',
    explanation: [
      'input() pauses the program, waits for the user to type something and press Enter, then hands back what they typed.',
      'The text you pass to input() is shown as the prompt: input("Your name: ").',
      'This is the important part: input() always gives you a string. Even if the user types 25, you receive the text "25". Wrap it in int() or float() when you need to do arithmetic.',
    ],
    example: {
      code: `age = int(input("How old are you? "))
print(f"Next year you will be {age + 1}")`,
      output: 'How old are you? 25\nNext year you will be 26',
      caption: 'Without int(), age + 1 would raise a TypeError.',
    },
    question: {
      kind: 'short',
      prompt:
        'A learner writes: age = input("Age: ") then print(age + 1). Python raises a TypeError. What is wrong?',
      accept: ['string', 'str', 'not a number', 'text', 'int(', 'convert'],
      hints: [
        'Think about what type input() hands back, whatever the user types.',
        'You cannot add a number to text. Something needs converting first.',
      ],
      answer:
        'input() returns a string, so age holds text. Adding 1 to text is a TypeError. Fix it with age = int(input("Age: ")).',
      misconceptions: [
        {
          match: ['prompt', 'colon', 'space'],
          explain:
            'The prompt text is fine — it is only decoration. The problem is the type of the value that comes back.',
        },
        {
          match: ['print'],
          explain:
            'print() is not the problem. The error happens while working out age + 1, before print() is even called.',
        },
      ],
    },
  },
];
