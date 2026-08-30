import type { Lesson } from '../../types';

/** Classes, modules, error handling, and finishing real projects. */
export const ADVANCED_LESSONS: Lesson[] = [
  {
    id: 'oop-classes',
    topicId: 'oop',
    title: 'Classes and objects',
    level: 'advanced',
    difficulty: 4,
    keyIdea: 'A class is a blueprint; an object is one thing built from it.',
    explanation: [
      'A class describes a kind of thing: what data it holds and what it can do. An object (or instance) is one actual thing made from that blueprint.',
      'Dog is the class. my_dog = Dog("Rex") makes an object. You can make as many objects from one class as you like, each with its own data.',
      'Calling the class like a function — Dog("Rex") — is what creates an object.',
    ],
    example: {
      code: `class Dog:
    def __init__(self, name):
        self.name = name

    def speak(self):
        return f"{self.name} says woof"

rex = Dog("Rex")
bella = Dog("Bella")
print(rex.speak())
print(bella.speak())`,
      output: 'Rex says woof\nBella says woof',
      caption: 'One class, two objects, each holding its own name.',
    },
    question: {
      kind: 'mcq',
      prompt: 'In the code above, which one is the object?',
      choices: [
        { id: 'a', text: 'Dog' },
        { id: 'b', text: 'rex' },
        { id: 'c', text: 'speak' },
        { id: 'd', text: '__init__' },
      ],
      correctChoiceId: 'b',
      hints: [
        'One of these is the blueprint and one is a thing built from it.',
        'The object is what you get back from calling Dog("Rex").',
      ],
      answer: 'rex. Dog is the class (the blueprint); rex is an object built from it.',
      misconceptions: [
        {
          match: ['dog', 'a'],
          explain:
            'Dog is the class — the description of what every dog has. The object is the individual you create from it.',
        },
        {
          match: ['speak', 'c', '__init__', 'd'],
          explain:
            'Those are methods — things the object can do. The object itself is rex.',
        },
      ],
    },
  },

  {
    id: 'oop-init-self',
    topicId: 'oop',
    title: '__init__ and self',
    level: 'advanced',
    difficulty: 5,
    keyIdea: '__init__ runs automatically when an object is created, and self is that object.',
    explanation: [
      '__init__ is the setup method. Python calls it automatically when you create an object, and its job is to store the starting data.',
      'self is the first parameter of every method and refers to the object the method was called on. You never pass it yourself — Python fills it in.',
      'Data stored on self.something belongs to that one object and stays alive for as long as it does. A plain local variable inside __init__ disappears immediately.',
    ],
    example: {
      code: `class Counter:
    def __init__(self, start=0):
        self.value = start

    def increment(self):
        self.value += 1

c = Counter()
c.increment()
c.increment()
print(c.value)`,
      output: '2',
      caption: 'c.increment() passes c in as self, so self.value is c.value.',
    },
    question: {
      kind: 'short',
      prompt:
        'Inside __init__, a learner writes name = name instead of self.name = name. Later, print(obj.name) raises an AttributeError. Why?',
      accept: ['self', 'local', 'not stored', 'not saved', 'attribute'],
      hints: [
        'name = name creates an ordinary local variable inside the method.',
        'What makes a value stick to the object rather than vanish when the method ends?',
      ],
      answer:
        'Without self., name is just a local variable that disappears when __init__ ends. Only self.name = name attaches the value to the object.',
      misconceptions: [
        {
          match: ['typo', 'spelling'],
          explain:
            'The spelling is fine. The missing piece is the self. prefix, which is what stores the value on the object.',
        },
        {
          match: ['return'],
          explain:
            '__init__ should not return anything. The value is kept by assigning it onto self, not by returning it.',
        },
      ],
    },
    stretch: {
      kind: 'code',
      prompt:
        'Write a class Book whose __init__ takes a title and stores it on the object.',
      requireAll: ['class', 'def __init__', 'self.'],
      hints: [
        'Start with: class Book:',
        'The body of __init__ is one line beginning with self.',
      ],
      answer: 'class Book:\n    def __init__(self, title):\n        self.title = title',
    },
  },

  {
    id: 'oop-inheritance',
    topicId: 'oop',
    title: 'Inheritance',
    level: 'advanced',
    difficulty: 5,
    keyIdea: 'A child class gets the parent\'s methods and can replace any of them.',
    explanation: [
      'A class can build on another: class Cat(Animal) means Cat gets everything Animal has.',
      'The child can add new methods, or replace a parent method by defining one with the same name. That replacement is called overriding.',
      'super() calls the parent version. It is most often used in __init__ so the parent still does its own setup before the child adds to it.',
    ],
    example: {
      code: `class Animal:
    def __init__(self, name):
        self.name = name

    def speak(self):
        return "..."

class Cat(Animal):
    def speak(self):
        return f"{self.name} says meow"

print(Cat("Mia").speak())`,
      output: 'Mia says meow',
      caption: 'Cat never defines __init__, so it uses Animal\'s.',
    },
    question: {
      kind: 'short',
      prompt:
        'Cat has no __init__ of its own. How does Cat("Mia") still end up with a name?',
      accept: ['inherit', 'parent', 'animal', 'from animal', 'inherited'],
      hints: [
        'When a method is missing from a class, Python looks somewhere else.',
        'Where does it look next?',
      ],
      answer:
        'Cat inherits __init__ from Animal. When a method is not found on the child, Python looks it up on the parent.',
      misconceptions: [
        {
          match: ['automatic', 'python creates', 'default'],
          explain:
            'Python does not invent a name attribute. It found and ran Animal.__init__, which set self.name.',
        },
        {
          match: ['super'],
          explain:
            'super() is how you call the parent explicitly. Here nothing calls it — Cat simply has no __init__ of its own, so the inherited one runs.',
        },
      ],
    },
  },

  {
    id: 'modules-import',
    topicId: 'modules',
    title: 'Importing modules',
    level: 'advanced',
    difficulty: 3,
    keyIdea: 'import brings in code someone else wrote; the standard library ships with Python.',
    explanation: [
      'A module is a file of Python code you can reuse. import math gives you the whole module, used as math.sqrt(9).',
      'from math import sqrt brings in just that one name, used as sqrt(9). Both are fine; the first makes the origin obvious in the code.',
      'The standard library (math, random, datetime, json, os, pathlib and many more) comes with Python. Anything else you install with pip.',
    ],
    example: {
      code: `import random
from datetime import date

print(random.choice(["heads", "tails"]))
print(date.today().year)`,
      output: 'tails\n2026',
      caption: 'Two import styles side by side, doing the same kind of job.',
    },
    question: {
      kind: 'short',
      prompt:
        'After `from math import sqrt`, does `math.sqrt(9)` work?',
      accept: ['no'],
      reject: ['yes'],
      hints: [
        'That form imports one name, not the module itself.',
        'Ask whether the name "math" exists in your file at all.',
      ],
      answer:
        'No. That form imports only sqrt, so the name math was never defined — math.sqrt(9) raises a NameError. Use sqrt(9), or import math instead.',
      misconceptions: [
        {
          match: ['yes'],
          explain:
            'from math import sqrt does not create the name math. Only sqrt is brought into your file, so math.sqrt is a NameError.',
        },
      ],
    },
  },

  {
    id: 'modules-own',
    topicId: 'modules',
    title: 'Your own modules and __main__',
    level: 'advanced',
    difficulty: 5,
    keyIdea: 'Any .py file is importable, and the __main__ guard keeps its demo code from running on import.',
    explanation: [
      'Any .py file next to your script can be imported by its filename without the extension: helpers.py becomes import helpers.',
      'Importing a module runs every top-level line in it. If that file also prints things or asks for input, that happens on import too — usually not what you want.',
      'The fix is the guard: if __name__ == "__main__":. Code inside it runs only when the file is executed directly, and is skipped when the file is imported.',
    ],
    example: {
      code: `# helpers.py
def shout(text):
    return text.upper() + "!"

if __name__ == "__main__":
    print(shout("testing"))`,
      output: 'Running python helpers.py prints TESTING! — importing it prints nothing.',
      caption: 'One file that works both as a tool and as a runnable script.',
    },
    question: {
      kind: 'short',
      prompt:
        'What is the value of __name__ inside helpers.py when another file runs `import helpers`?',
      accept: ['helpers', '"helpers"', 'module name', 'the module name'],
      reject: ['__main__'],
      hints: [
        'It is only "__main__" in the file you actually ran.',
        'For an imported file, __name__ is the module\'s own name.',
      ],
      answer:
        '"helpers" — the module\'s name. It is only "__main__" in the file you run directly, which is exactly what the guard checks.',
      misconceptions: [
        {
          match: ['__main__', 'main'],
          explain:
            'It is "__main__" only in the file passed to python. In an imported module, __name__ is that module\'s name — otherwise the guard could not tell the two cases apart.',
        },
      ],
    },
  },

  {
    id: 'errors-try-except',
    topicId: 'errors',
    title: 'try / except',
    level: 'advanced',
    difficulty: 4,
    keyIdea: 'try runs risky code; except catches one named error type and keeps the program alive.',
    explanation: [
      'Put code that might fail inside try. If it raises an error, Python jumps to a matching except block instead of crashing.',
      'Catch a specific type: except ValueError. A bare except catches everything — including your own typos and Ctrl+C — and hides real bugs.',
      'else runs when nothing went wrong; finally always runs, error or not, and is where cleanup goes.',
    ],
    example: {
      code: `try:
    age = int(input("Age: "))
except ValueError:
    print("That was not a whole number.")
else:
    print(f"You are {age}")
finally:
    print("Done")`,
      output: 'Age: abc\nThat was not a whole number.\nDone',
      caption: 'The program keeps running instead of stopping on bad input.',
    },
    question: {
      kind: 'short',
      prompt:
        'Which error type does int("hello") raise — ValueError or TypeError?',
      accept: ['valueerror', 'value error'],
      hints: [
        'The type (a string) is one int() will happily accept — int("5") works.',
        'The problem is the particular value inside the string.',
      ],
      answer:
        'ValueError. int() accepts strings, so the type is fine; it is the value "hello" that cannot be read as a number.',
      misconceptions: [
        {
          match: ['typeerror', 'type error'],
          explain:
            'TypeError would mean int() cannot work with strings at all — but int("5") works. Since the type is acceptable and only the value is wrong, it is a ValueError.',
        },
      ],
    },
    stretch: {
      kind: 'code',
      prompt:
        'Write a try/except that turns text into an int and prints "bad input" if that fails.',
      requireAll: ['try', 'except', 'int('],
      hints: [
        'The try block holds the int() call.',
        'Catch ValueError specifically rather than using a bare except.',
      ],
      answer: 'try:\n    n = int(text)\nexcept ValueError:\n    print("bad input")',
    },
  },

  {
    id: 'errors-raising',
    topicId: 'errors',
    title: 'Raising errors on purpose',
    level: 'advanced',
    difficulty: 5,
    keyIdea: 'raise reports a problem your function cannot sensibly solve itself.',
    explanation: [
      'When a function is handed something it cannot work with, the honest move is to raise an error rather than return a fake value like -1 or None.',
      'raise ValueError("age cannot be negative") stops the function and hands the problem to the caller, who has the context to decide what to do.',
      'Returning a made-up value hides the mistake and pushes the crash somewhere far away, where it is much harder to diagnose.',
    ],
    example: {
      code: `def set_age(age):
    if age < 0:
        raise ValueError("age cannot be negative")
    return age

try:
    set_age(-5)
except ValueError as e:
    print("Rejected:", e)`,
      output: 'Rejected: age cannot be negative',
      caption: 'as e gives you the error object, whose message you can print.',
    },
    question: {
      kind: 'mcq',
      prompt:
        'A function is given a negative age, which makes no sense. What is usually the best response?',
      choices: [
        { id: 'a', text: 'Return -1 so the caller can check for it' },
        { id: 'b', text: 'Raise a ValueError with a clear message' },
        { id: 'c', text: 'Silently use 0 instead' },
        { id: 'd', text: 'Print a warning and carry on' },
      ],
      correctChoiceId: 'b',
      hints: [
        'Which option makes the problem impossible to ignore by accident?',
        'Think about who has enough context to decide what to do next.',
      ],
      answer:
        'Raise a ValueError with a clear message. It stops the bad value spreading and tells the caller exactly what was wrong.',
      misconceptions: [
        {
          match: ['-1', 'a', 'return'],
          explain:
            'A sentinel value only works if every caller remembers to check it. The first one who forgets carries the bad value onward.',
        },
        {
          match: ['0', 'c', 'silent'],
          explain:
            'Quietly substituting a value invents data. The program keeps running and produces wrong results with no clue why.',
        },
        {
          match: ['warning', 'd', 'print'],
          explain:
            'A printed warning is easy to miss and the bad value still spreads. Raising stops it at the source.',
        },
      ],
    },
  },

  {
    id: 'projects-first',
    topicId: 'projects',
    title: 'Building a small project',
    level: 'advanced',
    difficulty: 4,
    keyIdea: 'Finish a tiny version first, then grow it — that is how projects get finished.',
    explanation: [
      'A project is where the pieces meet. The trick is scope: build the smallest version that actually works end to end, then add one feature at a time.',
      'A good first project: a to-do list that stores tasks in a file. It needs lists, dictionaries, loops, conditions, functions, files and error handling — everything you have learned.',
      'Write it as functions from the start (add_task, list_tasks, save, load). Keep input() calls in one place so the logic underneath stays easy to test.',
    ],
    example: {
      code: `def add_task(tasks, title):
    tasks.append({"title": title, "done": False})
    return tasks

def format_task(task):
    mark = "x" if task["done"] else " "
    return f"[{mark}] {task['title']}"

tasks = add_task([], "Learn Python")
print(format_task(tasks[0]))`,
      output: '[ ] Learn Python',
      caption: 'No input() here, so each function is easy to try on its own.',
    },
    question: {
      kind: 'short',
      prompt:
        'Why is it better to keep input() out of add_task and format_task?',
      accept: ['test', 'testing', 'reuse', 'reusable', 'easier to test', 'separate'],
      hints: [
        'Think about how you would check these functions work without typing anything.',
        'A function that asks the user for data can only be used one way.',
      ],
      answer:
        'Because functions that take their data as parameters can be called directly with any value — easy to test, easy to reuse. Once a function stops to ask the user, it can only be used in one way.',
      misconceptions: [
        {
          match: ['faster', 'speed', 'performance'],
          explain:
            'It is not about speed. It is about being able to call the function with any value you like, including from a test.',
        },
      ],
    },
    stretch: {
      kind: 'short',
      prompt:
        'Name one feature you would add to the to-do app after the basic version works.',
      accept: [
        'delete', 'remove', 'save', 'load', 'file', 'due date', 'search', 'edit',
        'priority', 'mark done', 'complete', 'sort', 'filter', 'categories', 'tags',
      ],
      hints: [
        'Think about what you would miss after using it for a day.',
        'Anything reasonable counts — deleting, saving to a file, due dates, search.',
      ],
      answer:
        'Plenty of good answers: saving to a file so tasks survive a restart, deleting a task, marking one done, due dates, or search. Pick one and build only that before starting the next.',
    },
  },
];
