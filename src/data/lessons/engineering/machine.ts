import type { Lesson } from '../../../types';

/**
 * Days 1-3: the machine underneath.
 *
 * Most beginners learn syntax and never learn what the syntax is instructing.
 * These lessons fix that, because almost every confusing bug later on comes
 * from a wrong mental model of what the computer is actually doing.
 */
export const ENG_MACHINE_LESSONS: Lesson[] = [
  /* ---------------- Day 1 — What a computer actually is ---------------- */
  {
    id: 'eng-machine-parts',
    topicId: 'eng-machine',
    title: 'The three parts that matter',
    level: 'beginner',
    difficulty: 1,
    keyIdea: 'The CPU does the work, RAM holds what it is working on, and the disk keeps things after the power goes off.',
    explanation: [
      'A computer has many parts, but for a programmer three of them explain almost everything: the CPU, the memory (RAM), and the storage (disk or SSD).',
      'The CPU is the part that actually does things. It is astonishingly simple and astonishingly fast: it fetches one tiny instruction, does it, and fetches the next. Billions of times a second. It cannot do anything clever on its own — the cleverness is entirely in the order of the instructions, which is what you write.',
      'RAM is the workspace. It is fast, and it is where your variables live while the program runs. It is also wiped the moment the power goes off. The disk is the opposite: slower by a huge margin, but it keeps what you put there.',
      'Almost every performance question in your career comes down to this gap. Reading a value from RAM takes nanoseconds. Reading from an SSD takes microseconds — roughly a thousand times longer. Reading over a network takes milliseconds — roughly a million times longer.',
    ],
    example: {
      code: `# This lives in RAM — gone when the program ends.
scores = [10, 20, 30]

# This is written to disk — still there tomorrow.
with open("scores.txt", "w") as f:
    f.write("10,20,30")`,
      output: 'The list disappears at the end of the program. The file does not.',
      caption: 'The difference between a variable and a file is exactly the difference between RAM and disk.',
    },
    question: {
      kind: 'mcq',
      prompt:
        'You run a program that builds a big list, then the computer loses power. What happened to the list?',
      choices: [
        { id: 'a', text: 'It is saved automatically and will be there on restart' },
        { id: 'b', text: 'It is gone — it lived in RAM, which needs power' },
        { id: 'c', text: 'It moved to the disk when the power failed' },
        { id: 'd', text: 'It is in the CPU, which keeps it safe' },
      ],
      correctChoiceId: 'b',
      hints: [
        'Ask which of the three parts survives without electricity.',
        'Variables live in RAM, and RAM is wiped when power stops.',
      ],
      answer:
        'It is gone. Variables live in RAM, which only holds its contents while powered. Anything you want to keep has to be written to disk on purpose.',
      misconceptions: [
        {
          match: ['saved automatically', 'a', 'restart'],
          explain:
            'Nothing is saved automatically. Persistence is always something your program does deliberately — usually by writing a file or a database row.',
        },
        {
          match: ['moved to the disk', 'c'],
          explain:
            'There is no emergency transfer. Power loss is instant; there is no moment in which RAM could copy itself to disk.',
        },
        {
          match: ['cpu', 'd'],
          explain:
            'The CPU holds only a handful of values at a time, and it loses those too. It is a worker, not a warehouse.',
        },
      ],
    },
    stretch: {
      kind: 'short',
      prompt:
        'Roughly how much slower is reading from an SSD than reading from RAM — about 10 times, about 1,000 times, or about 1,000,000 times?',
      accept: ['1000', '1,000', 'thousand'],
      hints: [
        'RAM is measured in nanoseconds, an SSD in microseconds.',
        'A microsecond is a thousand nanoseconds.',
      ],
      answer:
        'About 1,000 times slower. RAM answers in nanoseconds, an SSD in microseconds. A network request is another thousand times slower again.',
    },
  },

  {
    id: 'eng-machine-process',
    topicId: 'eng-machine',
    title: 'What "running a program" means',
    level: 'beginner',
    difficulty: 2,
    keyIdea: 'Running a program copies it from disk into memory and gives it a slice of the CPU — that living copy is a process.',
    explanation: [
      'A program sitting on disk is just a file. It does nothing. It is a recipe, not a meal.',
      'When you run it, the operating system copies it into RAM, sets aside a region of memory for its data, and starts feeding its instructions to the CPU. That living, running copy is called a process.',
      'You can run the same program twice and get two processes. They share the same code but have completely separate memory — which is why one browser tab crashing does not always take the others with it.',
      'The operating system is the thing juggling all this. Your laptop has a handful of CPU cores but hundreds of processes, so the OS switches between them thousands of times a second. It only looks simultaneous.',
    ],
    example: {
      code: `# Terminal, not Python:
#   python tutor.py     -> starts one process
#   python tutor.py     -> starts a SECOND, separate process
#
# Each has its own variables. Neither can see the other's.`,
      output: 'Two processes, same code, two independent sets of memory.',
      caption: 'This is why running a script twice does not continue where the first run left off.',
    },
    question: {
      kind: 'short',
      prompt:
        'You run the same script twice at the same time. The first sets a variable count = 5. Can the second one see that count?',
      accept: ['no'],
      reject: ['yes'],
      hints: [
        'Think about whether the two runs share anything other than the file on disk.',
        'Each process gets its own separate region of memory.',
      ],
      answer:
        'No. Each run is a separate process with its own memory. They share the code file, nothing else. To share data they would have to go through something outside themselves — a file, a database, or a network connection.',
      misconceptions: [
        {
          match: ['yes'],
          explain:
            'Processes are isolated from each other by design — that isolation is what stops one crashing program from corrupting every other one. Two runs share the file on disk, not the variables in memory.',
        },
      ],
    },
  },

  {
    id: 'eng-machine-os',
    topicId: 'eng-machine',
    title: 'Why your program cannot do whatever it likes',
    level: 'beginner',
    difficulty: 2,
    keyIdea: 'Your program asks the operating system for anything outside its own memory, and the OS can say no.',
    explanation: [
      'Your program cannot touch the disk, the network or the screen directly. It asks the operating system, through requests called system calls, and the OS does it on your behalf.',
      'This is not bureaucracy — it is the only reason a computer is usable. It means a buggy program cannot overwrite another program\'s memory, and a downloaded script cannot silently read your saved passwords.',
      'It also explains a whole category of errors that beginners find mysterious. "Permission denied" is not Python failing. It is the OS refusing a request Python made on your behalf.',
      'The practical lesson: when something fails at the boundary — files, network, hardware — the problem is often not in your logic at all. It is in what you were allowed to do.',
    ],
    example: {
      code: `try:
    with open("/etc/shadow") as f:
        print(f.read())
except PermissionError as e:
    print("The OS refused:", e)`,
      output: 'The OS refused: [Errno 13] Permission denied',
      caption: 'The code is valid. The operating system simply declined.',
    },
    question: {
      kind: 'mcq',
      prompt: 'Your script raises PermissionError when opening a file. What does that tell you?',
      choices: [
        { id: 'a', text: 'There is a bug in your Python code' },
        { id: 'b', text: 'The file does not exist' },
        { id: 'c', text: 'The operating system refused the request your program made' },
        { id: 'd', text: 'Python needs to be reinstalled' },
      ],
      correctChoiceId: 'c',
      hints: [
        'The error names the reason: permission.',
        'Ask who decides whether a program is allowed to open a particular file.',
      ],
      answer:
        'The operating system refused. Your code asked correctly; the OS declined because this user does not have rights to that file. The fix is about permissions or file location, not about your logic.',
      misconceptions: [
        {
          match: ['bug', 'a'],
          explain:
            'The code can be perfectly correct and still get this error. The refusal comes from outside your program.',
        },
        {
          match: ['does not exist', 'b'],
          explain:
            'A missing file gives FileNotFoundError instead. Python distinguishes the two precisely because the fixes are different.',
        },
      ],
    },
  },

  /* ---------------- Day 2 — Everything is numbers ---------------- */
  {
    id: 'eng-numbers-bits',
    topicId: 'eng-numbers',
    title: 'Bits, bytes and why 8 matters',
    level: 'beginner',
    difficulty: 2,
    keyIdea: 'A bit is one on/off switch; eight of them make a byte, which has 256 possible values.',
    explanation: [
      'At the bottom, a computer stores exactly one kind of thing: a bit, which is either 0 or 1. That is genuinely all there is. Everything else is a convention layered on top.',
      'Eight bits grouped together make a byte. Because each bit doubles the possibilities, a byte has 2 to the power of 8 = 256 possible values — usually read as 0 to 255.',
      'This is why so many limits in computing are strange-looking numbers. 255, 65535, 4294967295 are not arbitrary: they are what you can count to with 8, 16 and 32 bits.',
      'It is also why file sizes and memory usage are measured in bytes. When you read that a string takes 50 bytes, you now know exactly what that claims: 400 on/off switches somewhere in RAM.',
    ],
    example: {
      code: `n = 200
print(bin(n))          # how the number looks in bits
print(n.bit_length())  # how many bits it needs

text = "hello"
print(len(text.encode("utf-8")), "bytes")`,
      output: "0b11001000\n8\n5 bytes",
      caption: 'bin() shows the actual switches. The 0b prefix just means "this is binary".',
    },
    question: {
      kind: 'short',
      prompt: 'How many different values can a single byte hold?',
      accept: ['256', '2^8', '2**8'],
      hints: [
        'A byte is 8 bits, and each bit doubles the number of possibilities.',
        'Work out 2 multiplied by itself 8 times.',
      ],
      answer:
        '256. Eight bits, each with two states, gives 2 to the power of 8 = 256 distinct values — normally numbered 0 to 255.',
      misconceptions: [
        {
          match: ['255'],
          explain:
            'Close, and a common slip. 255 is the largest value, but counting starts at 0 — so there are 256 values in total.',
        },
        {
          match: ['8'],
          explain:
            'Eight is the number of bits, not the number of values. Each of those bits doubles the possibilities, giving 2^8.',
        },
      ],
    },
  },

  {
    id: 'eng-numbers-text',
    topicId: 'eng-numbers',
    title: 'Text is numbers too',
    level: 'intermediate',
    difficulty: 3,
    keyIdea: 'Characters are stored as numbers via an encoding, and using the wrong encoding is what produces garbled text.',
    explanation: [
      'A computer cannot store the letter A. It stores a number, and everyone agrees that this number means A. That agreement is called an encoding.',
      'The modern agreement is Unicode, which assigns a number to every character in every writing system — Latin, Devanagari, Chinese, emoji. UTF-8 is the most common way of writing those numbers as bytes.',
      'UTF-8 uses one byte for plain English letters but two, three or four for other characters. This is why len() of a string and the number of bytes it takes are often different numbers, and why both are correct answers to different questions.',
      'When you see text like "Ã©" where "é" should be, you are watching a decoding mistake: bytes written with one encoding were read with another. The bytes were never damaged — they were misinterpreted.',
    ],
    example: {
      code: `word = "café"
print(len(word))                    # characters
print(len(word.encode("utf-8")))    # bytes

# Reading UTF-8 bytes as if they were Latin-1:
broken = word.encode("utf-8").decode("latin-1")
print(broken)`,
      output: '4\n5\ncafÃ©',
      caption: 'Four characters, five bytes — because é needs two. Read with the wrong rule, it garbles.',
    },
    question: {
      kind: 'short',
      prompt:
        'A file you open shows "Ã©" everywhere instead of "é". Is the file damaged, or is something else wrong?',
      accept: [
        'encoding', 'wrong encoding', 'not damaged', 'decoded', 'decoding',
        'read with the wrong', 'misinterpreted', 'utf-8',
      ],
      hints: [
        'The bytes on disk did not change when you opened the file.',
        'Think about which agreement was used to write it, and which to read it.',
      ],
      answer:
        'The file is fine. It was written as UTF-8 and read with a different encoding, so correct bytes were interpreted by the wrong rule. Reopen it specifying encoding="utf-8".',
      misconceptions: [
        {
          match: ['damaged', 'corrupt', 'broken file'],
          explain:
            'Nothing was damaged. Reading a file never changes it — you applied the wrong decoding rule to perfectly good bytes.',
        },
        {
          match: ['font'],
          explain:
            'A missing font shows boxes or blanks, not a specific wrong character. Seeing "Ã©" is the signature of a UTF-8/Latin-1 mix-up.',
        },
      ],
    },
  },

  {
    id: 'eng-numbers-floats',
    topicId: 'eng-numbers',
    title: 'Why 0.1 + 0.2 is not 0.3',
    level: 'intermediate',
    difficulty: 4,
    keyIdea: 'Decimals are stored in binary fractions, so most of them are stored slightly wrong — never compare floats with ==.',
    explanation: [
      'Try 0.1 + 0.2 in Python and you get 0.30000000000000004. This is not a bug in Python. Every language on every machine does this, and it is worth understanding once, properly.',
      'The reason is that floats are stored in binary. In binary you can write 1/2, 1/4 and 1/8 exactly, but 1/10 is a repeating fraction — like trying to write 1/3 in decimal. The computer stores the closest value it can and moves on.',
      'Those tiny errors are invisible until they accumulate or until you compare. This is why `if total == 0.3:` can be False when total obviously looks like 0.3.',
      'Two practical rules follow. Compare floats with a tolerance, using math.isclose(). And never store money as a float — use integer counts of the smallest unit (paise, cents) or the decimal module.',
    ],
    example: {
      code: `import math

print(0.1 + 0.2)
print(0.1 + 0.2 == 0.3)
print(math.isclose(0.1 + 0.2, 0.3))

# Money: count the smallest unit instead.
price_paise = 1999
print(price_paise / 100)`,
      output: '0.30000000000000004\nFalse\nTrue\n19.99',
      caption: 'isclose() asks "near enough?", which is the only sensible question to ask a float.',
    },
    question: {
      kind: 'mcq',
      prompt: 'You are writing a shopping cart. How should you store a price of 19.99?',
      choices: [
        { id: 'a', text: 'As a float, 19.99 — it is the natural way to write it' },
        { id: 'b', text: 'As an integer number of the smallest unit, 1999' },
        { id: 'c', text: 'As the text "19.99"' },
        { id: 'd', text: 'It makes no difference which you choose' },
      ],
      correctChoiceId: 'b',
      hints: [
        'Think about what happens after a thousand additions of slightly-wrong values.',
        'Which option can never drift, because it never stores a fraction at all?',
      ],
      answer:
        'As an integer of the smallest unit — 1999 paise or cents. Integers are exact, so totals never drift. Convert to a decimal string only when displaying it. (Python\'s decimal module is the other correct answer.)',
      misconceptions: [
        {
          match: ['float', 'a', '19.99 —'],
          explain:
            'Floats accumulate tiny errors with every operation. Over thousands of transactions those become real, visible discrepancies in money — the kind that fail an audit.',
        },
        {
          match: ['text', 'string', 'c'],
          explain:
            'Text cannot be added or compared numerically without converting first, and you would be converting to the very type you were trying to avoid.',
        },
        {
          match: ['no difference', 'd'],
          explain:
            'It makes a large difference. This exact choice is the subject of well-known financial software bugs.',
        },
      ],
    },
  },

  /* ---------------- Day 3 — How code becomes something that runs ------- */
  {
    id: 'eng-execution-translate',
    topicId: 'eng-execution',
    title: 'Compilers and interpreters',
    level: 'intermediate',
    difficulty: 3,
    keyIdea: 'A CPU only understands machine code, so your source must be translated — ahead of time, or as it runs.',
    explanation: [
      'The CPU understands only machine code: raw numbers meaning "add these", "jump there". Nobody writes that by hand any more, so every language needs a translation step.',
      'A compiler translates the whole program ahead of time, producing a file the CPU can run directly. C and Rust work this way. The translation is slow, the running is fast, and mistakes in the code are caught before it ever runs.',
      'An interpreter translates and executes as it goes, line by line, every time. Python works this way. Starting is instant and you can try things one line at a time, but it is slower at runtime and many mistakes only surface when that line is finally reached.',
      'This single difference explains one of Python\'s most frustrating traits for beginners: a typo on line 200 will not be noticed until execution actually gets there, possibly after ten minutes of work.',
    ],
    example: {
      code: `def process(data):
    if data:
        return data.uppr()   # typo — but Python does not care yet
    return ""

print("This prints fine.")
print(process("hello"))      # AttributeError only NOW`,
      output: 'This prints fine.\nAttributeError: \'str\' object has no attribute \'uppr\'',
      caption: 'A compiled language would have refused to build. Python happily runs until it arrives at the typo.',
    },
    question: {
      kind: 'short',
      prompt:
        'Why does a misspelled method name inside a Python function not cause an error until the function is actually called?',
      accept: [
        'interpreter', 'interpreted', 'line by line', 'as it runs', 'runtime',
        'not checked until', 'only when it runs', 'when it reaches',
      ],
      hints: [
        'Think about when Python does its translating.',
        'The line inside the function body is never reached until the call happens.',
      ],
      answer:
        'Because Python is interpreted: it checks and executes a line only when it reaches it. Until the function is called, that line is just text in memory. A compiler would have inspected the whole file first.',
      misconceptions: [
        {
          match: ['python is slow', 'because python is slow'],
          explain:
            'Speed is a consequence of interpretation, not the cause of this behaviour. The reason is when the checking happens, not how fast it is.',
        },
        {
          match: ['bug in python', 'python bug'],
          explain:
            'This is a deliberate design trade-off, not a defect. It is the price of being able to run a line the instant you type it.',
        },
      ],
    },
  },

  {
    id: 'eng-execution-bytecode',
    topicId: 'eng-execution',
    title: 'What Python really does with your file',
    level: 'advanced',
    difficulty: 4,
    keyIdea: 'Python compiles your source to bytecode, then a virtual machine executes that — __pycache__ is the saved result.',
    explanation: [
      'Calling Python "interpreted" is a simplification. It does compile — just not to machine code.',
      'Python first parses your file and compiles it to bytecode: a compact set of simple instructions for an imaginary machine. Then the Python Virtual Machine, a loop written in C, executes those instructions one at a time.',
      'This is what the __pycache__ folder is. When you import a module, Python saves its compiled bytecode there so it does not have to redo the parsing next time. You can delete that folder safely; it will be rebuilt.',
      'Knowing this makes several mysteries ordinary. A SyntaxError appears before any code runs because it happens at the compile step. And `import` being slow the first time but fast afterwards is exactly this cache doing its job.',
    ],
    example: {
      code: `import dis

def add_tax(price):
    return price * 1.13

dis.dis(add_tax)`,
      output: 'LOAD_FAST price\nLOAD_CONST 1.13\nBINARY_MULTIPLY\nRETURN_VALUE',
      caption: 'dis shows the actual bytecode. Four tiny steps is all that function really is.',
    },
    question: {
      kind: 'short',
      prompt: 'What is the __pycache__ folder, and is it safe to delete?',
      accept: ['bytecode', 'compiled', 'cache', 'safe to delete', 'yes'],
      hints: [
        'It appears after you import one of your own modules.',
        'It holds the result of a step Python would otherwise repeat.',
      ],
      answer:
        'It holds compiled bytecode so Python can skip re-parsing modules on later runs. It is safe to delete — Python rebuilds it automatically, and the next import is just slightly slower.',
      misconceptions: [
        {
          match: ['source code', 'backup', 'copy of my code'],
          explain:
            'It is not a backup of your source. It is the compiled bytecode form, and it is regenerated from your source whenever your source is newer.',
        },
        {
          match: ['no', 'not safe', 'do not delete'],
          explain:
            'It is entirely safe to delete — that is why it is normally listed in .gitignore. Python simply recreates it.',
        },
      ],
    },
  },

  {
    id: 'eng-execution-errors',
    topicId: 'eng-execution',
    title: 'Syntax errors versus runtime errors',
    level: 'intermediate',
    difficulty: 3,
    keyIdea: 'A syntax error stops the file before anything runs; a runtime error happens mid-flight, with work already done.',
    explanation: [
      'These two failures feel similar and are completely different, and telling them apart makes you much faster at fixing them.',
      'A SyntaxError means Python could not even understand your file. It happens at the compile step, so nothing at all runs — not even line 1. A missing colon or unclosed bracket is enough.',
      'A runtime error means the file was understood perfectly and started running, then hit an impossible situation: dividing by zero, a missing key, a wrong type. Everything before that point already happened, including anything written to a file or sent over a network.',
      'That distinction matters enormously in real systems. A syntax error is safe — nothing happened. A runtime error halfway through can leave your data in a half-updated state, which is why serious code wraps multi-step changes so they either all happen or none do.',
    ],
    example: {
      code: `print("step one")     # this DID run
data = {"a": 1}
print(data["b"])      # KeyError here
print("step three")   # never reached`,
      output: 'step one\nKeyError: \'b\'',
      caption: 'Compare: leaving off a colon anywhere in this file would mean even "step one" never prints.',
    },
    question: {
      kind: 'mcq',
      prompt:
        'Your script writes a row to a file, then crashes with a ZeroDivisionError. Was the row written?',
      choices: [
        { id: 'a', text: 'No — the crash cancels everything the script did' },
        { id: 'b', text: 'Yes — that line already ran before the crash' },
        { id: 'c', text: 'Only if the script is restarted' },
        { id: 'd', text: 'It depends on the operating system' },
      ],
      correctChoiceId: 'b',
      hints: [
        'A runtime error stops the program from that point onward — it does not rewind.',
        'Ask whether anything undoes work that already completed.',
      ],
      answer:
        'Yes, it was written. A runtime error stops execution going forward; it does not undo what already happened. This is exactly why partial updates are such a common source of corrupted data.',
      misconceptions: [
        {
          match: ['cancels', 'a', 'undo', 'rollback'],
          explain:
            'Nothing rolls back automatically. Rollback is a feature you get from databases and transactions, and only because someone built it deliberately.',
        },
        {
          match: ['restarted', 'c'],
          explain:
            'Restarting runs the script again from the top — it has no knowledge of what the crashed run had already done.',
        },
      ],
    },
  },
];
