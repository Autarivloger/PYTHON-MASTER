import type { Lesson } from '../../types';

/** Conditions, loops, and functions — the shape of every program you write. */
export const CONTROL_FLOW_LESSONS: Lesson[] = [
  {
    id: 'conditions-if-else',
    topicId: 'conditions',
    title: 'if and else',
    level: 'beginner',
    difficulty: 2,
    keyIdea: 'if runs a block only when a condition is True; else covers every other case.',
    explanation: [
      'An if statement runs a block of code only when its condition is True. The line ends with a colon, and the block underneath is indented.',
      'else has no condition. Its block runs whenever the if condition was False.',
      'Only one of the two blocks ever runs. The indentation is what tells Python where the block ends — this is not decoration.',
    ],
    example: {
      code: `temperature = 31

if temperature > 30:
    print("It is hot today")
else:
    print("It is not too hot")`,
      output: 'It is hot today',
      caption: 'Four spaces of indentation mark the body of each branch.',
    },
    question: {
      kind: 'short',
      prompt: 'What does this print?\n\nx = 5\nif x > 10:\n    print("big")\nelse:\n    print("small")',
      accept: ['small'],
      hints: [
        'Work out the condition first: is 5 greater than 10?',
        'When the if condition is False, Python skips that block and runs the else block.',
      ],
      answer: 'small. The condition 5 > 10 is False, so the else block runs.',
      misconceptions: [
        {
          match: ['big'],
          explain:
            'The condition x > 10 is False when x is 5, so the if block is skipped entirely.',
        },
        {
          match: ['both', 'big and small', 'small and big'],
          explain:
            'if/else is a fork in the road, not two stops on one road. Exactly one of the branches runs.',
        },
        {
          match: ['nothing', 'error'],
          explain:
            'Something always prints here: else has no condition, so it catches the False case.',
        },
      ],
    },
  },

  {
    id: 'conditions-elif',
    topicId: 'conditions',
    title: 'elif: more than two paths',
    level: 'beginner',
    difficulty: 3,
    keyIdea: 'elif branches are checked in order and the first True one wins.',
    explanation: [
      'elif means "else, if". It lets you test a second, third or fourth condition when the earlier ones were False.',
      'Python checks the branches top to bottom and stops at the first one that is True. Everything below it is skipped, even if it would also be True.',
      'Because of that, order matters. Put the most specific condition first, or a broader one above it will swallow it.',
    ],
    example: {
      code: `score = 85

if score >= 90:
    grade = "A"
elif score >= 80:
    grade = "B"
elif score >= 70:
    grade = "C"
else:
    grade = "F"

print(grade)`,
      output: 'B',
      caption: 'score >= 70 is also True, but Python already stopped at the B branch.',
    },
    question: {
      kind: 'short',
      prompt:
        'With the grade code above, what does a score of 95 print?',
      accept: ['a', '"a"'],
      hints: [
        'Check the branches in order, starting with score >= 90.',
        'The first True branch wins and the rest are skipped.',
      ],
      answer: 'A. The first branch (score >= 90) is True, so Python never looks at the others.',
      misconceptions: [
        {
          match: ['b'],
          explain:
            'score >= 80 is True for 95, but Python never reaches it — the A branch matched first and elif stops the chain.',
        },
        {
          match: ['f'],
          explain:
            'else only runs when every condition above it was False. Here the first one was True.',
        },
      ],
    },
    stretch: {
      kind: 'short',
      prompt:
        'Someone writes the grade check with the branches in the opposite order: score >= 70 first, then >= 80, then >= 90. What grade does a score of 95 get?',
      accept: ['c', '"c"'],
      hints: [
        'Go top to bottom with 95 and stop at the first True branch.',
        'Is 95 >= 70 True? Then Python stops right there.',
      ],
      answer:
        'C — which is the bug. 95 >= 70 is True, so the first branch wins and the A and B branches are never reached. Order the conditions from most specific to least.',
    },
  },

  {
    id: 'conditions-logic',
    topicId: 'conditions',
    title: 'Combining conditions with and / or / not',
    level: 'beginner',
    difficulty: 3,
    keyIdea: 'and needs both sides True; or needs at least one; not flips the answer.',
    explanation: [
      'and gives True only when both sides are True. or gives True when at least one side is True. not turns True into False and False into True.',
      'Each side must be a complete condition. age > 10 and age < 20 is right; age > 10 and < 20 is a syntax error.',
      'Python also allows the shorter chain 10 < age < 20, which means exactly the same thing as the and version.',
    ],
    example: {
      code: `age = 15
has_ticket = True

if age >= 13 and has_ticket:
    print("Enjoy the film")
elif not has_ticket:
    print("Please buy a ticket")`,
      output: 'Enjoy the film',
      caption: 'has_ticket is already True/False, so it needs no == True comparison.',
    },
    question: {
      kind: 'mcq',
      prompt: 'When x is 5, what is the value of (x > 0) and (x > 10)?',
      choices: [
        { id: 'a', text: 'True' },
        { id: 'b', text: 'False' },
        { id: 'c', text: 'An error, because you cannot use and on numbers' },
        { id: 'd', text: '5' },
      ],
      correctChoiceId: 'b',
      hints: [
        'Work out each side separately first: x > 0 and then x > 10.',
        'and only gives True when BOTH sides are True.',
      ],
      answer: 'False. x > 0 is True but x > 10 is False, and "and" needs both sides to be True.',
      misconceptions: [
        {
          match: ['true', 'a'],
          explain:
            'One True side is not enough for and. That would be enough for or.',
        },
        {
          match: ['error', 'c'],
          explain:
            'Both sides here are comparisons, so they are already booleans. and works on them fine.',
        },
      ],
    },
  },

  {
    id: 'loops-for',
    topicId: 'loops',
    title: 'for loops',
    level: 'beginner',
    difficulty: 2,
    keyIdea: 'A for loop runs its block once for each item in a sequence.',
    explanation: [
      'A for loop repeats a block once for every item in a collection. The loop variable takes on each item in turn.',
      'range(5) produces the numbers 0, 1, 2, 3, 4 — it starts at 0 and stops before the number you give it.',
      'range(2, 6) gives 2, 3, 4, 5. The first number is included, the second is not. This "stop before" rule is the most common source of off-by-one bugs.',
    ],
    example: {
      code: `for number in range(3):
    print("Count:", number)

for fruit in ["apple", "pear"]:
    print(fruit)`,
      output: 'Count: 0\nCount: 1\nCount: 2\napple\npear',
      caption: 'range(3) gives three numbers, starting at 0.',
    },
    question: {
      kind: 'short',
      prompt: 'How many lines does this print, and what is the last number?\n\nfor i in range(1, 5):\n    print(i)',
      accept: ['4 lines, 4', '4 and 4', '4, 4', 'four lines last is 4', '4 lines last 4', '4 4'],
      requireAll: ['4'],
      hints: [
        'range(1, 5) starts at 1 and stops before 5.',
        'Write out the numbers it produces: 1, 2, ... where does it stop?',
      ],
      answer:
        'Four lines: 1, 2, 3, 4. range(1, 5) includes the start and stops before the end value.',
      misconceptions: [
        {
          match: ['5 lines', 'last is 5', '1 to 5', 'five'],
          explain:
            'range never includes its stop value. range(1, 5) ends at 4, which is why it produces four numbers, not five.',
        },
        {
          match: ['0'],
          explain:
            'With two arguments, range starts at the first one. It only starts at 0 when you give a single argument.',
        },
      ],
    },
  },

  {
    id: 'loops-while',
    topicId: 'loops',
    title: 'while loops',
    level: 'beginner',
    difficulty: 3,
    keyIdea: 'A while loop repeats as long as its condition stays True — something inside must change it.',
    explanation: [
      'Use a for loop when you know how many times to repeat. Use a while loop when you repeat until something becomes true.',
      'A while loop checks its condition before every pass. When the condition is False, the loop stops and the program carries on below it.',
      'Something inside the loop must eventually make the condition False. If nothing does, the loop runs forever — press Ctrl+C to stop it.',
    ],
    example: {
      code: `countdown = 3

while countdown > 0:
    print(countdown)
    countdown = countdown - 1

print("Go!")`,
      output: '3\n2\n1\nGo!',
      caption: 'The last line inside the loop is what eventually ends it.',
    },
    question: {
      kind: 'short',
      prompt:
        'This loop never stops. What single change fixes it?\n\nn = 5\nwhile n > 0:\n    print(n)',
      accept: ['n = n - 1', 'n -= 1', 'decrease n', 'subtract', 'decrement', 'n = n-1'],
      hints: [
        'Ask what changes n inside the loop. Right now, nothing does.',
        'The condition is n > 0, so n has to get smaller each pass.',
      ],
      answer:
        'Add n = n - 1 (or n -= 1) inside the loop. Without it n stays 5 forever, so the condition is always True.',
      misconceptions: [
        {
          match: ['break'],
          explain:
            'A bare break would stop after one pass, so it does not really loop. The fix is to make n change so the condition eventually turns False.',
        },
        {
          match: ['n < 0', 'change condition', 'n == 0'],
          explain:
            'Flipping the condition to something already False just skips the loop entirely. The loop body needs to change n.',
        },
      ],
    },
  },

  {
    id: 'loops-break-continue',
    topicId: 'loops',
    title: 'break and continue',
    level: 'beginner',
    difficulty: 3,
    keyIdea: 'break leaves the loop entirely; continue skips to the next pass.',
    explanation: [
      'break stops the loop immediately. Nothing else in the loop runs, and the program continues after it.',
      'continue skips the rest of the current pass and jumps straight to the next item. The loop itself keeps going.',
      'Both only affect the innermost loop they sit in.',
    ],
    example: {
      code: `for n in range(6):
    if n == 3:
        continue
    if n == 5:
        break
    print(n)`,
      output: '0\n1\n2\n4',
      caption: '3 is skipped by continue; the loop ends at 5 because of break, so 5 is never printed.',
    },
    question: {
      kind: 'mcq',
      prompt: 'Inside a loop, what does continue do?',
      choices: [
        { id: 'a', text: 'Ends the loop completely' },
        { id: 'b', text: 'Skips the rest of this pass and starts the next one' },
        { id: 'c', text: 'Restarts the loop from the very first item' },
        { id: 'd', text: 'Pauses until the user presses a key' },
      ],
      correctChoiceId: 'b',
      hints: [
        'One of these describes break instead.',
        'continue means "I am done with this item, move on to the next one".',
      ],
      answer:
        'It skips the rest of the current pass and moves to the next item. The loop keeps running.',
      misconceptions: [
        {
          match: ['ends', 'a', 'stops the loop'],
          explain: 'That is break. continue only ends the current pass, not the whole loop.',
        },
        {
          match: ['first item', 'restart', 'c'],
          explain:
            'continue never rewinds. It moves forward to the next item, so the loop always makes progress.',
        },
      ],
    },
  },

  {
    id: 'functions-define-call',
    topicId: 'functions',
    title: 'Defining and calling a function',
    level: 'intermediate',
    difficulty: 3,
    keyIdea: 'def creates a function; nothing inside it runs until you call it with ().',
    explanation: [
      'A function is a named block of steps. You create one with def, a name, brackets and a colon, then indent the body.',
      'Defining a function does not run it. The body only runs when you call the function by writing its name followed by brackets.',
      'This is why a function can be defined once near the top of a file and used many times below.',
    ],
    example: {
      code: `def greet():
    print("Hello there!")

greet()
greet()`,
      output: 'Hello there!\nHello there!',
      caption: 'Two calls, so the body runs twice.',
    },
    question: {
      kind: 'short',
      prompt:
        'A file contains only these two lines:\n\ndef say_hi():\n    print("hi")\n\nNothing prints when it runs. Why?',
      accept: ['not called', 'never called', 'no call', 'call it', 'say_hi()', 'needs to be called'],
      hints: [
        'Defining a function and running it are two separate steps.',
        'What is missing after the definition?',
      ],
      answer:
        'The function was defined but never called. Add the line say_hi() to run its body.',
      misconceptions: [
        {
          match: ['indent', 'indentation', 'spacing'],
          explain:
            'The indentation is fine here. The body is correctly indented — it simply never got the chance to run.',
        },
        {
          match: ['return'],
          explain:
            'A missing return would change what the function gives back, but print() would still have shown something. The body never ran at all.',
        },
      ],
    },
  },

  {
    id: 'functions-parameters-return',
    topicId: 'functions',
    title: 'Parameters and return',
    level: 'intermediate',
    difficulty: 3,
    keyIdea: 'Parameters pass values in; return hands a value back out — printing is not returning.',
    explanation: [
      'A parameter is a name inside the brackets of the definition. It becomes a variable holding whatever the caller passed in.',
      'return hands a value back to whoever called the function, and ends the function immediately.',
      'print() and return are completely different. print() shows something on screen; return gives a value you can store and reuse. A function without return gives back None.',
    ],
    example: {
      code: `def add(a, b):
    return a + b

total = add(2, 3)
print(total * 10)`,
      output: '50',
      caption: 'Because add returns a value, the result can be used in more arithmetic.',
    },
    question: {
      kind: 'short',
      prompt:
        'This function prints instead of returning:\n\ndef double(n):\n    print(n * 2)\n\nresult = double(4)\n\nWhat does result hold?',
      accept: ['none'],
      hints: [
        'The function shows 8 on screen — but what does it hand back to the caller?',
        'A function with no return statement always gives back the same special value.',
      ],
      answer:
        'None. The function printed 8 but returned nothing, and a function without return gives back None. Change print to return to make result hold 8.',
      misconceptions: [
        {
          match: ['8', 'eight'],
          explain:
            '8 was printed on screen, but printing does not hand a value back. Without return, the caller receives None.',
        },
        {
          match: ['error', 'nothing happens'],
          explain:
            'It runs fine and prints 8. The subtle part is that result ends up as None rather than 8.',
        },
      ],
    },
    stretch: {
      kind: 'code',
      prompt: 'Write a function called square that takes one number and returns it multiplied by itself.',
      requireAll: ['def', 'square', 'return'],
      hints: [
        'Start with: def square(n):',
        'The body is a single return line.',
      ],
      answer: 'def square(n):\n    return n * n',
    },
  },

  {
    id: 'functions-defaults-and-scope',
    topicId: 'functions',
    title: 'Default values and scope',
    level: 'intermediate',
    difficulty: 4,
    keyIdea: 'Parameters can have defaults, and variables made inside a function do not exist outside it.',
    explanation: [
      'A parameter can have a default value: def greet(name, greeting="Hello"). Callers may leave it out, and the default is used.',
      'Parameters with defaults must come after ones without, otherwise Python cannot tell which value is which.',
      'A variable created inside a function is local: it exists only while the function runs and disappears afterwards. Trying to use it outside raises a NameError.',
    ],
    example: {
      code: `def greet(name, greeting="Hello"):
    message = f"{greeting}, {name}!"
    return message

print(greet("Ada"))
print(greet("Ada", "Welcome"))`,
      output: 'Hello, Ada!\nWelcome, Ada!',
      caption: 'message only exists inside greet; print(message) outside would be a NameError.',
    },
    question: {
      kind: 'short',
      prompt:
        'Why does this raise a NameError?\n\ndef setup():\n    count = 10\n\nsetup()\nprint(count)',
      accept: ['local', 'scope', 'inside the function', 'only exists inside', 'not global'],
      hints: [
        'Think about where count lives and how long it lives for.',
        'Variables made inside a function are not visible outside it.',
      ],
      answer:
        'count is local to setup(). It disappears when the function ends, so the outer print() cannot see it. Return the value instead: count = setup().',
      misconceptions: [
        {
          match: ['not called', 'never called'],
          explain:
            'setup() is called on the line before. The problem is not that it never ran — it is that its local variable does not survive the call.',
        },
        {
          match: ['spelling', 'typo'],
          explain:
            'The name is spelled the same in both places. The issue is scope: the outer code simply cannot see a function-local name.',
        },
      ],
    },
  },
];
