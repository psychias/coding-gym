window.LESSONS = [
 {
  "id": "classes",
  "title": "Classes and state",
  "group": "OOP basics",
  "idea": "A class keeps data and the functions that work with it in one place. Write one when several functions need the same data again and again. For a single calculation, a function is enough.",
  "when": [
   "Something has a state that changes: a chat, a cart, a cache.",
   "You want to protect a rule, for example \"the balance is never negative\"."
  ],
  "code": "class Chat:\n    def __init__(self, system):\n        self.messages = [system]        # belongs to this one chat\n\n    def add(self, text):\n        self.messages.append(text)\n\na, b = Chat(\"be nice\"), Chat(\"be short\")\na.add(\"hi\")\nlen(a.messages), len(b.messages)        # (2, 1)",
  "watch": [
   "A list directly in the class body is shared by all objects. Create it in `__init__`.",
   "The same trap: `def f(items=[])`. The list is created only once. Use `None`.",
   "A class with only one method besides `__init__` can often be a function."
  ],
  "say": "I put this in a class because the methods share a state that must stay correct.",
  "links": [
   [
    "Python classes",
    "https://realpython.com/python-classes/"
   ]
  ]
 },
 {
  "id": "composition",
  "title": "Composition or inheritance",
  "group": "OOP basics",
  "idea": "Inheritance says \"is a\": a CsvLoader is a Loader. Composition says \"has a\": an OrderService has a mailer. Composition is usually the better start, because you can exchange the parts one by one.",
  "when": [
   "Inheritance: a few real subtypes that can replace each other everywhere.",
   "Composition: you only want to use the abilities of another object."
  ],
  "code": "class Engine:\n    def start(self):\n        return \"brumm\"\n\nclass Car:                              # a car has an engine\n    def __init__(self, engine):\n        self.engine = engine\n\n    def start(self):\n        return self.engine.start()\n\nCar(Engine()).start()                   # 'brumm'",
  "watch": [
   "Subclasses that switch off a method of the parent are a sign of wrong inheritance.",
   "More than two levels of inheritance are hard to follow.",
   "If types only differ in a value, you need a field, not a subclass. A parking lot needs no class Motorcycle."
  ],
  "say": "I prefer composition here. Then I can change the pricing without touching the vehicles.",
  "links": [
   [
    "Inheritance and composition",
    "https://realpython.com/inheritance-composition-python/"
   ]
  ]
 },
 {
  "id": "solid",
  "title": "SOLID in five sentences",
  "group": "OOP basics",
  "idea": "Five rules for classes that are easy to change. Interviewers like to hear the reason more than the name.",
  "when": [
   "**S**ingle responsibility: a class has one reason to change.",
   "**O**pen/closed: you add a new class for a new case, and don't edit the old ones.",
   "**L**iskov: a subclass can replace its parent without surprises.",
   "**I**nterface segregation: many small interfaces, not a large one.",
   "**D**ependency inversion: important code depends on an interface, not on Stripe or Postgres."
  ],
  "code": "RULES = {\"percent\": lambda total: total // 10,\n         \"fixed\": lambda total: 500}\n\ndef discount(kind, total):              # open/closed: a new rule is a new entry\n    return RULES[kind](total)\n\nRULES[\"none\"] = lambda total: 0\ndiscount(\"percent\", 2000), discount(\"none\", 2000)       # (200, 0)",
  "watch": [
   "Don't apply all five to a script with 30 lines.",
   "An interface with only one implementation often helps nobody. A fake for tests is a second implementation."
  ],
  "say": "The shop changes its discounts often, so I want to add a rule without editing the cart.",
  "links": [
   [
    "SOLID principles in Python",
    "https://realpython.com/solid-principles-python/"
   ]
  ]
 },
 {
  "id": "interfaces",
  "title": "Interfaces: Protocol and ABC",
  "group": "OOP basics",
  "idea": "An interface says which methods an object must have. Python doesn't need one to run, because any object with the right method works (duck typing). But an interface shows readers and tools what you expect.",
  "when": [
   "`Protocol`: any class with the right methods fits, without inheriting. Good for other people's classes.",
   "`ABC`: classes must inherit, and Python complains if a method is missing. Good for your own family of classes."
  ],
  "code": "from typing import Protocol\n\nclass LLM(Protocol):\n    def complete(self, prompt: str) -> str: ...\n\nclass FakeLLM:                          # fits, without inheriting from LLM\n    def complete(self, prompt: str) -> str:\n        return \"hello\"\n\ndef ask(llm: LLM, text: str) -> str:\n    return llm.complete(text)\n\nask(FakeLLM(), \"hi\")                    # 'hello'",
  "watch": [
   "A Protocol is checked by tools such as mypy, not while the program runs.",
   "Keep it small. An interface with one or two methods is easy to replace in tests."
  ],
  "say": "I define a small Protocol for the LLM, so the service doesn't depend on one provider.",
  "links": [
   [
    "Protocols",
    "https://realpython.com/python-protocol/"
   ],
   [
    "Interfaces: ABC and Protocol",
    "https://realpython.com/python-interface/"
   ]
  ]
 },
 {
  "id": "lld-steps",
  "title": "How to answer \"Design a ...\"",
  "group": "OOP basics",
  "idea": "Questions such as parking lot, elevator or vending machine don't test whether you know the answer. They test how you get from a vague sentence to clean, working code.",
  "when": [
   "1. **Ask** 3 or 4 questions: who uses it, which cases, what is not needed? (3 minutes)",
   "2. **Write down the methods** that the user calls, with one example call each. (3 minutes)",
   "3. **Choose the data**: what must the object remember? Often one or two dictionaries.",
   "4. **Write the simplest version** and run it.",
   "5. **Add the edge cases**: full, empty, twice, unknown.",
   "6. **Show where change fits**: new price rule, new size, new elevator strategy.",
   "7. **Talk about limits**: two requests at the same time, many entries, a crash."
  ],
  "code": "# Step 2 for a parking lot, before any code:\ncalls = [\"park(plate, size) -> spot\", \"leave(plate) -> price\", \"free() -> numbers\"]\n# Step 3: what must it remember?\nparked = {}                             # plate -> (spot, size, start)\nlen(calls), parked                      # (3, {})",
  "watch": [
   "Don't start with a list of ten classes. Start with what the user can do.",
   "Don't name a pattern without a reason.",
   "When the interviewer changes a rule, change a small part. Don't start again."
  ],
  "say": "Before I write classes, I would like to agree on the three or four things a user can do.",
  "links": [
   [
    "Low-level design interview: seven steps",
    "https://www.designgurus.io/blog/low-level-design-interview"
   ],
   [
    "How to prepare for object-oriented design interviews",
    "https://engineeringenablement.substack.com/p/how-i-would-prepare-for-object-oriented"
   ]
  ]
 },
 {
  "id": "dependency-injection",
  "title": "Dependency injection",
  "group": "Design patterns",
  "idea": "An object gets the things it needs from outside, and doesn't create them itself. That is all. The main profit: in a test you give it a fake.",
  "when": [
   "A class talks to the outside world: database, API, mail, clock, random numbers.",
   "You want to exchange a part, for example the LLM provider."
  ],
  "code": "import time\n\nclass Greeter:\n    def __init__(self, clock=time.time):    # the clock comes from outside\n        self.clock = clock\n\n    def greet(self):\n        return \"Good morning\" if self.clock() % 86400 < 43200 else \"Hello\"\n\nGreeter(clock=lambda: 3600).greet()     # 'Good morning'",
  "watch": [
   "You don't need a framework. Arguments of `__init__` are enough. FastAPI has `Depends` for the same idea.",
   "Create the real objects in one place, at the start of the program.",
   "Seven arguments in `__init__` mean that the class does too much."
  ],
  "say": "The service gets its repository and clock from outside, so I can test \"24 hours later\" without waiting.",
  "links": [
   [
    "Dependency injection (Martin Fowler)",
    "https://martinfowler.com/articles/injection.html"
   ],
   [
    "Chapter from \"Architecture Patterns with Python\"",
    "https://www.cosmicpython.com/book/chapter_13_dependency_injection"
   ]
  ]
 },
 {
  "id": "repository",
  "title": "Repository",
  "group": "Design patterns",
  "idea": "A repository hides the database behind a few simple methods, such as get and save. The business code doesn't know the database, and the tests use a dictionary.",
  "when": [
   "The rules of your app should be testable without a database.",
   "The same query is in several places."
  ],
  "code": "class MemoryRepo:                       # for tests\n    def __init__(self):\n        self.rows = {}\n\n    def save(self, order):\n        self.rows[order[\"id\"]] = dict(order)\n\n    def get(self, id):\n        return dict(self.rows[id])\n\nrepo = MemoryRepo()\nrepo.save({\"id\": 1, \"status\": \"paid\"})\nrepo.get(1)[\"status\"]                   # 'paid'",
  "watch": [
   "Return copies, or a change somewhere else silently changes your \"database\".",
   "Don't write a method for every possible query. Add them when you need them.",
   "For a small app with an ORM, the ORM can be enough."
  ],
  "say": "I keep the database code in a repository. The service only knows get and save.",
  "links": [
   [
    "Repository pattern",
    "https://www.cosmicpython.com/book/chapter_02_repository"
   ]
  ]
 },
 {
  "id": "strategy",
  "title": "Strategy",
  "group": "Design patterns",
  "idea": "There are several ways to do one step, and you choose one from outside: price rules, ways to split a bill, ways to choose an elevator. In Python, a strategy is often just a function.",
  "when": [
   "You see an if/elif over a \"kind\", and new kinds keep coming.",
   "The customer or a setting decides which rule is used."
  ],
  "code": "def hourly(minutes):\n    return -(-minutes // 60) * 200\n\ndef flat(minutes):\n    return 500\n\nclass Ticket:\n    def __init__(self, price):          # the strategy\n        self.price = price\n\n    def pay(self, minutes):\n        return self.price(minutes)\n\nTicket(hourly).pay(61), Ticket(flat).pay(61)            # (400, 500)",
  "watch": [
   "Two fixed cases that never change: a simple `if` is better.",
   "A class instead of a function makes sense if the rule has its own settings or several methods."
  ],
  "say": "The price rule changes more often than the parking lot, so I pass it in as a function.",
  "links": [
   [
    "Strategy",
    "https://refactoring.guru/design-patterns/strategy"
   ],
   [
    "Strategy in Python",
    "https://refactoring.guru/design-patterns/strategy/python/example"
   ]
  ]
 },
 {
  "id": "factory",
  "title": "Factory and registry",
  "group": "Design patterns",
  "idea": "A factory decides which class to create, so that the rest of the code doesn't have to. A registry is the Python way: a dictionary from a name to a class.",
  "when": [
   "The type is only known when the program runs: file ending, setting, name of a tool.",
   "Other people should add new types without editing your code."
  ],
  "code": "class Pdf: pass\nclass Text: pass\n\nLOADERS = {\".pdf\": Pdf, \".txt\": Text}\n\ndef create(filename):\n    ending = filename[filename.rfind(\".\"):].lower()\n    if ending not in LOADERS:\n        raise ValueError(f\"no loader for {filename}\")\n    return LOADERS[ending]()\n\ntype(create(\"CV.PDF\")).__name__         # 'Pdf'",
  "watch": [
   "Give a clear error for unknown names, not a KeyError deep in the code.",
   "If there is only one class, call it directly. You don't need a factory.",
   "Python classes are normal values. You don't need the large version with creator subclasses."
  ],
  "say": "I use a dictionary from file ending to loader. A new format is one new line.",
  "links": [
   [
    "Factory Method",
    "https://refactoring.guru/design-patterns/factory-method"
   ]
  ]
 },
 {
  "id": "adapter",
  "title": "Adapter",
  "group": "Design patterns",
  "idea": "Your app wants one shape, a foreign library has another one. An adapter sits in between and translates the call, the result and the errors.",
  "when": [
   "Several providers for the same thing: payments, LLMs, mail.",
   "A library that you can't change, or that you want to replace later."
  ],
  "code": "class OldPrinter:                       # foreign code\n    def print_text(self, text, copies):\n        return f\"{copies}x {text}\"\n\nclass PrinterAdapter:                   # the shape that your app wants\n    def __init__(self, printer):\n        self.printer = printer\n\n    def print(self, text):\n        return self.printer.print_text(text, copies=1)\n\nPrinterAdapter(OldPrinter()).print(\"CV\")                # '1x CV'",
  "watch": [
   "Translate the errors too. If a StripeError reaches your business code, the adapter leaks.",
   "No business rules inside. An adapter only translates."
  ],
  "say": "I wrap each provider in an adapter, so the checkout only knows charge().",
  "links": [
   [
    "Adapter in Python",
    "https://refactoring.guru/design-patterns/adapter/python/example"
   ]
  ]
 },
 {
  "id": "function-decorators",
  "title": "Python decorators (@)",
  "group": "Design patterns",
  "idea": "A decorator is a function that gets a function and returns a new one. `@timer` above a function is the same as `load = timer(load)`. Interviewers like to ask for one live.",
  "when": [
   "The same extra work around many functions: measure the time, log, try again, check rights."
  ],
  "code": "import functools\n\ndef loud(func):\n    @functools.wraps(func)              # keeps the name and the docstring\n    def wrapper(*args, **kwargs):\n        return func(*args, **kwargs).upper()\n    return wrapper\n\ndef times(n):                           # with an argument: one more level\n    def decorator(func):\n        @functools.wraps(func)\n        def wrapper(*args, **kwargs):\n            return func(*args, **kwargs) * n\n        return wrapper\n    return decorator\n\n@times(2)\n@loud\ndef hello(name):\n    return f\"hi {name} \"\n\nhello(\"ann\"), hello.__name__            # ('HI ANN HI ANN ', 'hello')",
  "watch": [
   "Forgetting `return` in the wrapper: the function then returns None.",
   "The decorator next to the function runs first. Here: loud, then times.",
   "For an async function, the wrapper must be async too."
  ],
  "say": "With arguments I need three levels: the settings, the function and the call.",
  "links": [
   [
    "Decorators cheat sheet",
    "https://realpython.com/cheatsheets/decorators/"
   ],
   [
    "functools",
    "https://docs.python.org/3/library/functools.html"
   ]
  ]
 },
 {
  "id": "decorator-pattern",
  "title": "Decorator pattern (wrappers)",
  "group": "Design patterns",
  "idea": "The same idea with objects: a wrapper has the same methods as the object inside and adds one thing. You can put wrappers into each other: cache around retry around log around LLM.",
  "when": [
   "Several extras that you want to combine freely, such as cache, log, retry.",
   "You can't or don't want to change the class inside."
  ],
  "code": "class LLM:\n    def complete(self, prompt):\n        return f\"answer to {prompt}\"\n\nclass Cached:\n    def __init__(self, llm):\n        self.llm, self.saved = llm, {}\n\n    def complete(self, prompt):         # the same method\n        if prompt not in self.saved:\n            self.saved[prompt] = self.llm.complete(prompt)\n        return self.saved[prompt]\n\nllm = Cached(LLM())\nllm.complete(\"a\") is llm.complete(\"a\")  # True",
  "watch": [
   "The order matters. A log outside of the cache also sees the answers from the cache.",
   "Adapter changes the shape, decorator keeps it and adds something.",
   "Many small wrappers make error messages longer to read."
  ],
  "say": "Cache, retry and logging are separate wrappers, so I can test and order them on their own.",
  "links": [
   [
    "Decorator",
    "https://refactoring.guru/design-patterns/decorator"
   ],
   [
    "Decorator in Python",
    "https://refactoring.guru/design-patterns/decorator/python/example"
   ]
  ]
 },
 {
  "id": "observer",
  "title": "Observer and events",
  "group": "Design patterns",
  "idea": "One object says \"this happened\", and others react. The sender doesn't know who listens. So you can add a reaction without touching the sender.",
  "when": [
   "One event has several independent results: index the file, send a mail, count it.",
   "Parts of the app should not know each other."
  ],
  "code": "class Upload:\n    def __init__(self):\n        self.listeners = []\n\n    def finish(self, name):\n        return [listener(name) for listener in list(self.listeners)]\n\nupload = Upload()\nupload.listeners.append(lambda name: f\"index {name}\")\nupload.listeners.append(lambda name: f\"mail about {name}\")\nupload.finish(\"cv.pdf\")                 # ['index cv.pdf', 'mail about cv.pdf']",
  "watch": [
   "One failing listener must not stop the others.",
   "Loop over a copy, because a listener may remove itself.",
   "If you need the result at once, a normal function call is clearer.",
   "In one process, events are lost in a crash. A message queue keeps them."
  ],
  "say": "The upload publishes one event. Indexing and mails are listeners, so I can add more later.",
  "links": [
   [
    "Observer",
    "https://refactoring.guru/design-patterns/observer"
   ],
   [
    "Observer in Python",
    "https://refactoring.guru/design-patterns/observer/python/example"
   ]
  ]
 },
 {
  "id": "state",
  "title": "State machine",
  "group": "Design patterns",
  "idea": "An object behaves differently in each state, and only some changes are allowed. Write the states down first. Most bugs are changes that nobody thought about.",
  "when": [
   "Orders, payments, uploads, machines, agents that wait for approval.",
   "You see several flags such as is_paid, is_sent, is_cancelled."
  ],
  "code": "ALLOWED = {\"new\": {\"paid\", \"cancelled\"}, \"paid\": {\"sent\", \"refunded\"},\n           \"sent\": set(), \"refunded\": set(), \"cancelled\": set()}\n\ndef move(state, to):\n    if to not in ALLOWED[state]:\n        raise ValueError(f\"{state} -> {to} is not allowed\")\n    return to\n\nmove(\"new\", \"paid\")                     # 'paid'",
  "watch": [
   "One `status` field is better than three flags. Flags allow impossible mixes.",
   "A table of allowed changes is enough for most cases. A class for each state is worth it if the states behave very differently.",
   "First check, then change. An error must not leave a half finished change."
  ],
  "say": "Let me write down the states and the allowed changes first.",
  "links": [
   [
    "State",
    "https://refactoring.guru/design-patterns/state"
   ],
   [
    "State in Python",
    "https://refactoring.guru/design-patterns/state/python/example"
   ]
  ]
 },
 {
  "id": "command",
  "title": "Command, undo and transactions",
  "group": "Design patterns",
  "idea": "Turn a change into data that you can save. Then you can undo it, repeat it or write it to a log. Undo in an editor and rollback in a database are the same idea.",
  "when": [
   "Undo and redo.",
   "Transactions, or a history of who changed what."
  ],
  "code": "data, undo = {\"a\": 1}, []\n\ndef change(key, value):\n    undo.append((key, data.get(key)))   # first remember the old value\n    data[key] = value\n\nchange(\"a\", 2)\nchange(\"a\", 3)\nwhile undo:                             # from the end to the start\n    key, old = undo.pop()\n    data[key] = old\ndata                                    # {'a': 1}",
  "watch": [
   "Undo runs in the opposite order.",
   "A copy of everything for each step is simple, but needs a lot of memory. Say this trade-off.",
   "A new change after an undo deletes the redo steps."
  ],
  "say": "Every change goes through one method that writes down the old value. So undo is simple.",
  "links": [
   [
    "Command",
    "https://refactoring.guru/design-patterns/command"
   ]
  ]
 },
 {
  "id": "chain-of-responsibility",
  "title": "Chain of responsibility (middleware)",
  "group": "Design patterns",
  "idea": "A request goes through a row of steps. Each step can answer, change the request, or pass it on. FastAPI middleware works like this.",
  "when": [
   "Checks before the real work: login, limit, length, guardrails for a chatbot.",
   "The order and the number of steps should be easy to change."
  ],
  "code": "def run(steps, request):\n    if not steps:\n        return f\"answer to {request}\"\n    return steps[0](request, lambda changed: run(steps[1:], changed))\n\ndef no_empty(request, next_step):\n    return next_step(request) if request else \"say something\"\n\ndef small(request, next_step):\n    return next_step(request.lower())\n\nrun([no_empty, small], \"HI\"), run([no_empty, small], \"\")    # ('answer to hi', 'say something')",
  "watch": [
   "Order: cheap checks first, expensive ones later.",
   "Don't keep the position in the object. Two requests at the same time would mix it up.",
   "A step that forgets to call the next one stops everything silently."
  ],
  "say": "The guardrails are a chain of small functions. Each one is easy to test alone.",
  "links": [
   [
    "Chain of responsibility",
    "https://refactoring.guru/design-patterns/chain-of-responsibility"
   ],
   [
    "In Python",
    "https://refactoring.guru/design-patterns/chain-of-responsibility/python/example"
   ]
  ]
 },
 {
  "id": "errors",
  "title": "Good error handling",
  "group": "Reliable backends",
  "idea": "Decide for each error: can I solve it here? If not, let it go up. Catch only what you expect, because `except Exception` also hides your own bugs.",
  "when": [
   "At the border of your system: foreign APIs, files, users.",
   "When you translate a foreign error into one of your own."
  ],
  "code": "class PaymentFailed(Exception):\n    pass\n\ndef pay(provider):\n    try:\n        return provider()\n    except ConnectionError as error:\n        raise PaymentFailed(\"try again later\") from error   # keeps the cause\n\ndef down():\n    raise ConnectionError(\"no route\")\n\ntry:\n    pay(down)\nexcept PaymentFailed as error:\n    result = (str(error), str(error.__cause__))\nresult                                  # ('try again later', 'no route')",
  "watch": [
   "`except: pass` is the most expensive line in Python.",
   "Keep the `try` block short, so you know which line failed.",
   "In a batch, one bad row must not stop the others. Collect the errors and report them."
  ],
  "say": "I catch only the errors I can handle here. The rest should be loud.",
  "links": [
   [
    "Errors and exceptions",
    "https://docs.python.org/3/tutorial/errors.html"
   ]
  ]
 },
 {
  "id": "retries",
  "title": "Retries and backoff",
  "group": "Reliable backends",
  "idea": "Many errors are gone after a second. So try again, but wait longer each time (1, 2, 4 seconds) and add a random part (jitter). Otherwise all clients come back in the same moment.",
  "when": [
   "Timeouts, \"too many requests\" (429), server errors (5xx).",
   "Not for \"not found\" or \"wrong input\": they fail again."
  ],
  "code": "def waits(tries, base=1, longest=30):\n    return [min(longest, base * 2 ** n) for n in range(tries - 1)]\n\nwaits(7)                                # [1, 2, 4, 8, 16, 30]",
  "watch": [
   "Always limit the number of tries and the waiting time.",
   "Only repeat what is safe to repeat. For payments you need an idempotency key.",
   "Retries on three levels multiply: 3 x 3 x 3 = 27 calls. Retry on one level only.",
   "If the API tells you how long to wait (`Retry-After`), use that."
  ],
  "say": "I retry only temporary errors, with backoff, jitter and a limit.",
  "links": [
   [
    "Timeouts, retries and backoff with jitter (AWS)",
    "https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/"
   ]
  ]
 },
 {
  "id": "circuit-breaker",
  "title": "Circuit breaker",
  "group": "Reliable backends",
  "idea": "If a service is down, stop calling it for a while. The user gets an answer at once, and the service gets time to recover. Three states: closed (normal), open (no calls), half-open (one test).",
  "when": [
   "Your app depends on a slow or unreliable service, for example an LLM provider.",
   "Waiting requests would block your own servers."
  ],
  "code": "class Breaker:\n    failures = 0\n\n    def call(self, func):\n        if self.failures >= 2:\n            return \"not available\"      # open: no call\n        try:\n            return func()\n        except ConnectionError:\n            self.failures += 1\n            return \"error\"\n\ndef down():\n    raise ConnectionError\n\nb = Breaker()\n[b.call(down) for i in range(3)]        # ['error', 'error', 'not available']",
  "watch": [
   "Count failures in a row, or the rate in a time window. Not all failures since the start.",
   "Errors of the caller (wrong input) don't count.",
   "Think about what the user sees: a cached answer, another provider, or a clear message."
  ],
  "say": "Retries help with short problems. The breaker helps when the provider is really down.",
  "links": [
   [
    "Circuit breaker pattern (AWS)",
    "https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/circuit-breaker.html"
   ]
  ]
 },
 {
  "id": "idempotency",
  "title": "Idempotency",
  "group": "Reliable backends",
  "idea": "Doing it twice has the same result as doing it once. Networks lose answers, so clients send requests again. With an idempotency key, the server recognises the second try.",
  "when": [
   "Payments, orders, mails, everything that must not happen twice.",
   "Jobs from a queue, because most queues can deliver a message twice."
  ],
  "code": "answers = {}\n\ndef pay(key, amount):\n    if key not in answers:\n        answers[key] = f\"paid {amount}, number {len(answers) + 1}\"\n    return answers[key]\n\npay(\"k1\", 5), pay(\"k1\", 5)              # ('paid 5, number 1', 'paid 5, number 1')",
  "watch": [
   "Save the key before the work starts. Otherwise two requests at the same time both pay.",
   "In a real app the keys are in a database, with a unique index.",
   "The same key with other data is a mistake. Report it.",
   "GET, PUT and DELETE should be idempotent anyway. POST needs the key."
  ],
  "say": "The client sends a key. I save it with a unique index before I charge.",
  "links": [
   [
    "Idempotency (Stripe)",
    "https://stripe.com/blog/idempotency"
   ]
  ]
 },
 {
  "id": "rate-limiting",
  "title": "Rate limiting",
  "group": "Reliable backends",
  "idea": "Limits protect your service and your money. Token bucket: a bucket with tokens, each request takes some, and new ones come back steadily. Sliding window: count the requests of the last 60 seconds.",
  "when": [
   "Token bucket: short peaks are fine, the average counts. Good for LLM tokens.",
   "Sliding window: \"at most 10 per minute\" must be exact."
  ],
  "code": "from collections import deque\n\ntimes = deque()\n\ndef allowed(now, limit=2, window=60):\n    while times and now - times[0] >= window:\n        times.popleft()                 # forget the old ones\n    if len(times) >= limit:\n        return False\n    times.append(now)\n    return True\n\n[allowed(t) for t in (0, 10, 20, 60)]   # [True, True, False, True]",
  "watch": [
   "A fixed window (\"per calendar minute\") allows twice the limit around the full minute.",
   "With several servers, the counter must be in one place, for example Redis.",
   "Tell the client when to come back: status 429 with `Retry-After`.",
   "No timers needed. Calculate from the clock at each call."
  ],
  "say": "I would take a token bucket, because users send in bursts and one call costs more than another.",
  "links": [
   [
    "Rate limiters (Stripe)",
    "https://stripe.com/blog/rate-limiters"
   ]
  ]
 },
 {
  "id": "caching",
  "title": "Caching and LRU",
  "group": "Reliable backends",
  "idea": "A cache saves results so that you don't calculate them again. The hard questions: when is an entry too old, and which one goes when the cache is full? LRU removes the one that nobody used for the longest time.",
  "when": [
   "The same question comes often, and the answer changes rarely.",
   "The calculation is slow or costs money."
  ],
  "code": "from collections import OrderedDict\n\ncache = OrderedDict(a=1, b=2, c=3)\ncache.move_to_end(\"a\")                  # \"a\" was used: now it is the newest\ncache.popitem(last=False)               # removes the oldest\nlist(cache)                             # ['c', 'a']",
  "watch": [
   "The key must contain everything that changes the answer: user, language, version of the model.",
   "Never give the cached answer of one user to another one.",
   "Always set a size or a maximum age. A cache without a limit is a memory leak.",
   "For a simple function, `functools.lru_cache` is enough."
  ],
  "say": "An ordered dictionary gives me get and put in constant time.",
  "links": [
   [
    "LRU cache in Python",
    "https://realpython.com/lru-cache-python/"
   ]
  ]
 },
 {
  "id": "rag",
  "title": "How RAG works",
  "group": "LLM and RAG",
  "idea": "The LLM doesn't know your documents. So: 1. split them into chunks, 2. save a vector for each chunk, 3. find the best chunks for a question, 4. put them into the prompt, 5. let the LLM answer with sources.",
  "when": [
   "Answers must come from your own documents, and you want to show the source.",
   "The documents change often. Then training a model on them makes no sense."
  ],
  "code": "chunks = {\"d1\": \"A refund takes 14 days.\", \"d2\": \"Tea costs CHF 5.\"}\n\ndef retrieve(question):                 # a toy: count common words\n    words = set(question.lower().split())\n    return max(chunks, key=lambda d: len(words & set(chunks[d].lower().split())))\n\nbest = retrieve(\"how long takes a refund\")\nf\"Answer with: [{best}] {chunks[best]}\"  # 'Answer with: [d1] A refund takes 14 days.'",
  "watch": [
   "Most wrong answers come from the search, not from the LLM. Look at the chunks first.",
   "Chunks without their headers lose the context. Put the path of headers in front.",
   "If nothing fits, say \"I don't know\" and don't ask the LLM.",
   "Check who may see a document before the search, not after it."
  ],
  "say": "I would first measure the search on its own: is the right chunk in the top 5?",
  "links": [
   [
    "What is RAG?",
    "https://www.elastic.co/what-is/retrieval-augmented-generation"
   ],
   [
    "Contextual retrieval",
    "https://www.anthropic.com/engineering/contextual-retrieval"
   ]
  ]
 },
 {
  "id": "vector-similarity",
  "title": "Vectors and cosine similarity",
  "group": "LLM and RAG",
  "idea": "An embedding model turns a text into a list of numbers. Texts with a similar meaning point in a similar direction. Cosine similarity measures the angle: 1 is the same direction, 0 means nothing in common.",
  "when": [
   "Search by meaning: \"holiday\" also finds \"vacation\".",
   "Find duplicates or group texts."
  ],
  "code": "import math\n\ndef cosine(a, b):\n    lengths = math.hypot(*a) * math.hypot(*b)\n    return sum(x * y for x, y in zip(a, b)) / lengths if lengths else 0\n\ncosine([1, 0], [2, 0]), cosine([1, 0], [0, 3])      # (1.0, 0.0)",
  "watch": [
   "A vector of zeros gives a division by zero.",
   "Only compare vectors of the same model.",
   "If all vectors have the length 1, the dot product is enough, and faster.",
   "Up to some ten thousand vectors, a simple loop with numpy is fine. After that you want an index."
  ],
  "say": "With normalised vectors, cosine similarity is just a dot product.",
  "links": [
   [
    "Vector similarity explained",
    "https://www.pinecone.io/learn/vector-similarity/"
   ]
  ]
 },
 {
  "id": "hybrid-search",
  "title": "BM25 and hybrid search",
  "group": "LLM and RAG",
  "idea": "Keyword search (BM25) finds exact words such as \"E-404\". Vector search finds the meaning. Hybrid search uses both and combines the two rankings, often with reciprocal rank fusion: each ranking gives 1 / (60 + position) points.",
  "when": [
   "Names, codes and numbers matter, and also normal questions.",
   "It is a good first step to improve a RAG search."
  ],
  "code": "def fuse(*rankings):\n    points = {}\n    for ranking in rankings:\n        for position, doc in enumerate(ranking, 1):\n            points[doc] = points.get(doc, 0) + 1 / (60 + position)\n    return sorted(points, key=lambda d: (-points[d], d))\n\nfuse([\"a\", \"b\", \"c\"], [\"b\", \"d\", \"a\"])  # ['b', 'a', 'd', 'c']",
  "watch": [
   "Don't add BM25 points and cosine values directly. They have different sizes.",
   "BM25 in one sentence: rare words count more, repeated words count less and less, long documents get a small penalty.",
   "Filter by rights and language before you combine."
  ],
  "say": "I combine the positions, not the scores, because the scores are not comparable.",
  "links": [
   [
    "Hybrid search",
    "https://www.elastic.co/what-is/hybrid-search"
   ],
   [
    "Reciprocal rank fusion",
    "https://www.elastic.co/what-is/reciprocal-rank-fusion"
   ]
  ]
 },
 {
  "id": "semantic-cache",
  "title": "Semantic cache",
  "group": "LLM and RAG",
  "idea": "A normal cache needs exactly the same question. A semantic cache compares vectors: a similar question gets the saved answer, without an LLM call. This saves money and time, but it can be wrong.",
  "when": [
   "Many users ask the same things, for example in support.",
   "The answers are the same for everybody and change rarely."
  ],
  "code": "def lookup(cache, vector, similarity, threshold=0.9):\n    best = max(cache, key=lambda e: similarity(vector, e[0]), default=None)\n    if best and similarity(vector, best[0]) >= threshold:\n        return best[1]\n    return None                         # ask the LLM\n\ndot = lambda a, b: sum(x * y for x, y in zip(a, b))\nsaved = [([1, 0], \"14 days\"), ([0, 1], \"CHF 5\")]\nlookup(saved, [0.98, 0.2], dot), lookup(saved, [0.7, 0.7], dot)     # ('14 days', None)",
  "watch": [
   "The threshold is a risk decision. Too low means wrong answers. Test it with real questions.",
   "\"With\" and \"without\" can have similar vectors, but opposite answers.",
   "Separate the caches per user or per right.",
   "Delete entries when their documents change."
  ],
  "say": "I would start with an exact cache, measure the hit rate, and only then try a semantic one.",
  "links": [
   [
    "What is semantic caching?",
    "https://redis.io/blog/what-is-semantic-caching/"
   ]
  ]
 },
 {
  "id": "context-window",
  "title": "Chat history and context",
  "group": "LLM and RAG",
  "idea": "An LLM remembers nothing. You send the whole conversation each time, and there is a limit. So you decide what stays: system message, newest messages, and a summary of the rest.",
  "when": [
   "Every chatbot and every agent with more than a few steps."
  ],
  "code": "def fit(messages, limit):\n    chosen, used = [], 0\n    for message in reversed(messages):  # the newest first\n        size = len(message.split())\n        if used + size > limit:\n            break\n        chosen.insert(0, message)\n        used += size\n    return chosen\n\nfit([\"my name is Ann\", \"tea please\", \"with milk\"], 4)   # ['tea please', 'with milk']",
  "watch": [
   "Keep a tool call and its result together. APIs reject half pairs.",
   "Leave room for the answer. It counts too.",
   "A summary can lose facts. Keep important ones, such as the name, in a separate place.",
   "More context is not always better: it costs more, and the model finds things less well."
  ],
  "say": "I keep the system message, the newest turns and a summary, and I count tokens before each call.",
  "links": [
   [
    "Context engineering for agents",
    "https://www.anthropic.com/research/effective-context-engineering-for-ai-agents"
   ]
  ]
 },
 {
  "id": "tool-use",
  "title": "Tools and agents",
  "group": "LLM and RAG",
  "idea": "The model can't run anything. It only answers \"please call weather with city=Bern\". Your code runs the tool and sends the result back. An agent is this loop, until the model gives a final answer.",
  "when": [
   "Fixed steps: write a normal program with LLM calls in it.",
   "The number and order of the steps is open: use an agent."
  ],
  "code": "answers = iter([{\"tool\": \"add\", \"args\": {\"a\": 2, \"b\": 3}}, {\"text\": \"It is 5.\"}])\ntools, history = {\"add\": lambda a, b: a + b}, [\"What is 2 + 3?\"]\n\nfor step in range(5):                   # always limit the steps\n    reply = next(answers)               # here: model.reply(history)\n    if \"text\" in reply:\n        break\n    history.append(tools[reply[\"tool\"]](**reply[\"args\"]))\nreply[\"text\"], history                  # ('It is 5.', ['What is 2 + 3?', 5])",
  "watch": [
   "Limit the steps and the costs.",
   "Send errors back to the model as text. It can often correct itself.",
   "Dangerous tools (money, delete, mail) need approval by a person.",
   "Text from tools can contain instructions of an attacker (prompt injection). Never trust it.",
   "Few tools with clear names work better than many."
  ],
  "say": "If I know the steps in advance, I write a workflow. I use an agent only when the path is open.",
  "links": [
   [
    "Building effective agents",
    "https://www.anthropic.com/research/building-effective-agents"
   ],
   [
    "Writing tools for agents",
    "https://www.anthropic.com/engineering/writing-tools-for-agents"
   ]
  ]
 },
 {
  "id": "structured-output",
  "title": "Structured output and validation",
  "group": "LLM and RAG",
  "idea": "You need JSON, but a model writes text. So ask for a schema, check the answer, and try again with the error message if it is wrong. In a real project, Pydantic does the checking.",
  "when": [
   "The answer goes into code or a database, not to a person.",
   "Tool arguments, data from documents, classification."
  ],
  "code": "import json\n\ndef read(text):\n    start = text.find(\"{\")\n    try:\n        data, end = json.JSONDecoder().raw_decode(text, max(start, 0))\n    except json.JSONDecodeError:\n        return \"error: no valid JSON\"\n    if not isinstance(data.get(\"age\"), int):\n        return \"error: age must be a number\"\n    return data\n\nread('Sure! {\"age\": 41} Anything else?')     # {'age': 41}\nread('{\"age\": \"41\"}')                        # 'error: age must be a number'",
  "watch": [
   "Valid JSON can still have wrong values. Check types and ranges too.",
   "Limit the new tries. After two or three, give up and report it.",
   "Allow \"unknown\". Otherwise the model invents a value.",
   "`isinstance(True, int)` is True in Python."
  ],
  "say": "I validate the answer against a schema and send the error back to the model once or twice.",
  "links": [
   [
    "Pydantic for LLMs",
    "https://pydantic.dev/articles/llm-intro"
   ]
  ]
 },
 {
  "id": "streaming",
  "title": "Streaming and server-sent events",
  "group": "LLM and RAG",
  "idea": "LLMs send their answer in small pieces, so the user sees the first words at once. The usual format is server-sent events: lines that start with \"data: \", and an empty line after each event.",
  "when": [
   "Every chat interface.",
   "Long answers, where waiting feels broken."
  ],
  "code": "buffer, texts = b\"\", []\nfor chunk in (b\"data: Hel\", b\"lo\\n\\nda\", b\"ta: you\\n\\n\"):    # cut anywhere\n    buffer += chunk\n    *complete, buffer = buffer.split(b\"\\n\\n\")\n    texts += [event.decode().removeprefix(\"data: \") for event in complete]\ntexts, buffer                           # (['Hello', 'you'], b'')",
  "watch": [
   "The network cuts anywhere, even inside of a letter such as \"ü\". Collect bytes and decode complete events only.",
   "An error can come in the middle of an answer. The user has already seen half of it.",
   "You can't check the full answer before you show it."
  ],
  "say": "I keep a buffer of bytes and only parse complete events.",
  "links": [
   [
    "Server-sent events (MDN)",
    "https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events"
   ]
  ]
 },
 {
  "id": "evaluation",
  "title": "Measure a RAG system",
  "group": "LLM and RAG",
  "idea": "Without numbers, every change is a guess. Make a small list of questions with the right documents, and measure the search. Recall: how many of the right documents did we find? Precision: how many of the found ones are right? MRR: how high is the first right one?",
  "when": [
   "Before you change chunks, the model or the prompt.",
   "Automatically, before each release."
  ],
  "code": "found, relevant = [\"d3\", \"d1\", \"d9\"], {\"d1\", \"d2\"}\n\nhits = [d for d in found if d in relevant]\nrecall = len(hits) / len(relevant)\nprecision = len(hits) / len(found)\nrank = 1 / (found.index(hits[0]) + 1)\nrecall, round(precision, 2), rank       # (0.5, 0.33, 0.5)",
  "watch": [
   "Measure the search and the answer separately.",
   "Look at single cases too. An average can hide that important questions got worse.",
   "An LLM as a judge is useful, but check it against people first.",
   "30 to 50 real questions are enough to start."
  ],
  "say": "I would build a test set of 50 real questions before I tune anything.",
  "links": [
   [
    "Information retrieval in RAG, with metrics (Microsoft)",
    "https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/rag/rag-information-retrieval"
   ]
  ]
 },
 {
  "id": "asyncio",
  "title": "asyncio in ten lines",
  "group": "Python and data",
  "idea": "While one call waits for the network, others can run. `await` means \"I wait, somebody else may work\". `gather` starts many jobs, and a `Semaphore` limits how many run at the same time.",
  "when": [
   "Many calls that wait: LLMs, APIs, databases.",
   "Not for heavy calculations. They block everything."
  ],
  "code": "import asyncio\n\nasync def ask(gate, n):\n    async with gate:                    # at most 2 at the same time\n        await asyncio.sleep(0)          # here: await llm.complete(...)\n        return n * 10\n\nasync def main():\n    gate = asyncio.Semaphore(2)\n    return await asyncio.gather(*(ask(gate, n) for n in range(4)))\n\n# asyncio.run(main()) returns [0, 10, 20, 30]",
  "watch": [
   "A forgotten `await` returns a coroutine object, not the result.",
   "`time.sleep()` or `requests.get()` in async code stops all jobs.",
   "`gather` stops at the first error, unless you catch errors in each job or use `return_exceptions=True`.",
   "Don't wait for a retry inside of the semaphore. That blocks a place."
  ],
  "say": "The calls only wait for the network, so asyncio fits. A semaphore respects the limit of the provider.",
  "links": [
   [
    "Coroutines and tasks",
    "https://docs.python.org/3/library/asyncio-task.html"
   ],
   [
    "Semaphore",
    "https://docs.python.org/3/library/asyncio-sync.html"
   ]
  ]
 },
 {
  "id": "recursion",
  "title": "Recursion and trees",
  "group": "Python and data",
  "idea": "A function that calls itself for the smaller parts. It fits data that contains itself: JSON, folders, comments, headers in a document. You need a case that stops.",
  "when": [
   "Nested data with an unknown depth.",
   "If the levels come in a flat list with depth numbers, a stack is often easier."
  ],
  "code": "def depth(data):\n    if isinstance(data, dict):\n        data = list(data.values())\n    if not isinstance(data, list):\n        return 0                        # the case that stops\n    return 1 + max((depth(part) for part in data), default=0)\n\ndepth({\"a\": [1, {\"b\": 2}], \"c\": 3})     # 3",
  "watch": [
   "Empty dictionaries and lists are the usual forgotten case.",
   "Python stops at about 1,000 levels. For deeper data, use your own stack.",
   "Return new values. Don't change a shared list by accident."
  ],
  "say": "The structure is recursive, so I write one function for one level and let it call itself.",
  "links": [
   [
    "Thinking recursively in Python",
    "https://realpython.com/python-thinking-recursively/"
   ]
  ]
 },
 {
  "id": "data-cleaning",
  "title": "Messy data",
  "group": "Python and data",
  "idea": "Real data is never clean. The order that works: 1. look at examples, 2. normalise (spaces, capital letters, dates, phone numbers), 3. check, 4. calculate, 5. report what you left out.",
  "when": [
   "CSV files, exports, scans, logs, everything from customers."
  ],
  "code": "import re\n\ndef phone(text):\n    digits = re.sub(r\"\\D\", \"\", text)\n    if digits.startswith(\"00\"):\n        digits = digits[2:]\n    elif digits.startswith(\"0\"):\n        digits = \"41\" + digits[1:]\n    return \"+\" + digits\n\n{phone(t) for t in (\"079 123 45 67\", \"+41 79 123 45 67\", \"0041791234567\")}      # {'+41791234567'}",
  "watch": [
   "Normalise first, compare later. Do it in one function, used everywhere.",
   "Never drop rows silently. Return the errors with the line number.",
   "Dictionaries for matching. A loop inside of a loop is too slow for 100,000 rows.",
   "Ask in the interview: can there be duplicates, empty values, a wrong order?"
  ],
  "say": "Before I write code: can there be duplicates, missing values, or a wrong order?",
  "links": [
   [
    "Regular expressions HOWTO",
    "https://docs.python.org/3.13/howto/regex.html"
   ]
  ]
 },
 {
  "id": "money",
  "title": "Money and rounding",
  "group": "Python and data",
  "idea": "Floats can't store 0.1 exactly. For money, use whole numbers in the smallest unit (rappen), or `Decimal`. And decide who gets the last rappen when you split an amount.",
  "when": [
   "Prices, invoices, balances, costs per token."
  ],
  "code": "from decimal import Decimal\n\n0.1 + 0.2 == 0.3                        # False\nDecimal(\"0.1\") + Decimal(\"0.2\") == Decimal(\"0.3\")       # True\n\ndef split(amount, people):\n    part, rest = divmod(amount, people)\n    return [part + 1] * rest + [part] * (people - rest)\n\nsplit(100, 3)                           # [34, 33, 33]",
  "watch": [
   "Create Decimals from text, not from floats: `Decimal(\"0.1\")`.",
   "Round once, at the end, and say how.",
   "Test that the parts add up to the total."
  ],
  "say": "I calculate in rappen as whole numbers, so nothing gets lost.",
  "links": [
   [
    "decimal",
    "https://docs.python.org/3/library/decimal.html"
   ]
  ]
 },
 {
  "id": "debugging",
  "title": "Debugging in an interview",
  "group": "Python and data",
  "idea": "Don't guess. 1. Read the report. 2. Make the smallest example that shows the problem. 3. Say what you expect and what you get. 4. Cut the search area in half until you find the line. 5. Fix the cause, with a small change. 6. Run the example again.",
  "when": [
   "\"Here is a class with bugs, find them\" is a common round, also with 30 to 50 lines of unknown code."
  ],
  "code": "def average(numbers, seen=[]):          # the report: \"the second call is wrong\"\n    seen.extend(numbers)\n    return sum(seen) / len(seen)\n\naverage([2, 4]), average([10])          # (3.0, 5.333333333333333)",
  "watch": [
   "Usual suspects: default lists, a shared class variable, `<` or `<=`, off by one, a missing `return`, capital letters, changing a list inside of its loop.",
   "Compare the code with the description, line by line. The report shows only some of the bugs.",
   "Don't rewrite everything. The interviewer wants to see a small, safe fix.",
   "`breakpoint()` starts the debugger. In an online editor, use `print()`."
  ],
  "say": "Let me first reproduce it with the smallest example.",
  "links": [
   [
    "pdb, the Python debugger",
    "https://docs.python.org/3/library/pdb.html"
   ]
  ]
 },
 {
  "id": "pagination",
  "title": "APIs with pages",
  "group": "Reliable backends",
  "idea": "An API doesn't send 10,000 rows at once. It sends a page and a cursor: a mark for \"where to go on\". You ask again with this cursor, until there is none.",
  "when": [
   "You load a list from an API: messages, orders, users.",
   "You build an API that returns a list."
  ],
  "code": "pages = {None: ([\"a\", \"b\"], \"p2\"), \"p2\": ([], \"p3\"), \"p3\": ([\"c\"], None)}\n\ndef load_all(get):\n    items, cursor = [], None\n    while True:\n        page, cursor = get(cursor)\n        items += page\n        if cursor is None:              # not: if the page is empty\n            return items\n\nload_all(pages.get)                     # ['a', 'b', 'c']",
  "watch": [
   "An empty page is not always the last one. Only the cursor decides.",
   "New rows can arrive while you read. Then a row can come twice: remember the ids.",
   "With page numbers (page=3), rows move when something is deleted, and you miss some. A cursor doesn't have this problem.",
   "Set a limit for the number of pages. A broken API could go in a circle."
  ],
  "say": "I follow the cursor until it is empty, and I remove repeats by id.",
  "links": [
   [
    "Pagination at Slack",
    "https://slack.engineering/evolving-api-pagination-at-slack/"
   ]
  ]
 },
 {
  "id": "timeouts-fallback",
  "title": "Timeouts and fallback",
  "group": "Reliable backends",
  "idea": "A slow service is worse than a broken one, because everybody waits. So give each call a time limit. After that, use a second provider, an old answer, or an honest error.",
  "when": [
   "Every call over the network, above all to an LLM.",
   "There is a second way to get an answer."
  ],
  "code": "import asyncio\n\nasync def slow():\n    await asyncio.sleep(60)\n    return \"from A\"\n\nasync def fast():\n    return \"from B\"\n\nasync def ask():\n    for provider in (slow, fast):\n        try:\n            return await asyncio.wait_for(provider(), timeout=0.05)\n        except asyncio.TimeoutError:\n            continue",
  "watch": [
   "Think about the total time: three tries of 10 seconds are 30 seconds for the user.",
   "A timeout doesn't tell you if the work was done. Be careful with payments.",
   "Count a call when it starts, not when it ends. Otherwise many calls at the same moment break your limit.",
   "Look at p90 or p99, not only at the average. The average hides the slow calls."
  ],
  "say": "Each call has a timeout, and the whole request has a time budget.",
  "links": [
   [
    "Waiting with a limit (Python)",
    "https://docs.python.org/3/library/asyncio-task.html#timeouts"
   ],
   [
    "Timeouts, retries and backoff (AWS)",
    "https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/"
   ]
  ]
 },
 {
  "id": "log-recovery",
  "title": "Survive a crash with a log",
  "group": "Reliable backends",
  "idea": "What is only in memory is gone after a crash. So write each change to the end of a file first. After a restart, read the file from the top and do all changes again. Databases work like this too (write-ahead log).",
  "when": [
   "The interviewer asks: \"And if the server restarts?\"",
   "Queues, caches, small databases, agents with long tasks."
  ],
  "code": "import json\n\nlog = []                                # in real life: a file, one line for each change\ndef put(data, key, value):\n    log.append(json.dumps([key, value]))\n    data[key] = value\n\ndata = {}\nput(data, \"a\", 1); put(data, \"a\", 2)\n\nafter_crash = dict(json.loads(line) for line in log)\nafter_crash                             # {'a': 2}",
  "watch": [
   "The crash can come in the middle of a line. A line without a new line at its end is not complete: ignore it.",
   "The file grows for ever. From time to time, write a new one with only the current data.",
   "Write the new file under another name and then rename it. So there is always one complete file.",
   "One JSON per line keeps quotes and new lines safe."
  ],
  "say": "I append each change to a log before I change the memory, and I read it again at the start.",
  "links": [
   [
    "Write-ahead log (PostgreSQL)",
    "https://www.postgresql.org/docs/current/wal-intro.html"
   ]
  ]
 },
 {
  "id": "chunking",
  "title": "Chunking: how to cut documents",
  "group": "LLM and RAG",
  "idea": "A chunk is the piece of text that the search finds and the LLM reads. Too large: the vector means everything and nothing. Too small: the answer is cut in two. Good chunks follow the document: headers, paragraphs, sentences.",
  "when": [
   "The first step of each RAG system.",
   "The search finds the right document, but the wrong part of it."
  ],
  "code": "def chunks(words, size, overlap):\n    step = size - overlap\n    return [words[i:i + size] for i in range(0, max(1, len(words) - overlap), step)]\n\nchunks(list(\"abcdefg\"), 3, 1)           # [['a', 'b', 'c'], ['c', 'd', 'e'], ['e', 'f', 'g']]",
  "watch": [
   "The overlap must be smaller than the size. Otherwise the loop never ends.",
   "Put the path of headers in front of each chunk: \"Prices > Refunds\".",
   "Don't cut tables, lists and code in the middle.",
   "Save where each chunk is in the document. You need it to show the source.",
   "The size is a guess until you measure it with real questions."
  ],
  "say": "I cut along the structure of the document first, and only use a fixed size for what is still too long.",
  "links": [
   [
    "Chunking strategies",
    "https://www.pinecone.io/learn/chunking-strategies/"
   ],
   [
    "Contextual retrieval",
    "https://www.anthropic.com/engineering/contextual-retrieval"
   ]
  ]
 },
 {
  "id": "guardrails",
  "title": "Guardrails",
  "group": "LLM and RAG",
  "idea": "Guardrails are checks around the LLM. Before the call: hide private data, stop attacks. After the call: is the answer allowed, does it have the right format, are its sources real? If not: try once more, or give a safe answer.",
  "when": [
   "Customers talk to the LLM directly.",
   "The agent can do something: send, pay, delete.",
   "Private data: banks, health, HR."
  ],
  "code": "import re\n\ndef hide_emails(text):\n    found = re.findall(r\"[\\w.]+@[\\w.]+\\w\", text)\n    for n, email in enumerate(found, 1):\n        text = text.replace(email, f\"[EMAIL_{n}]\")\n    return text, found\n\nhide_emails(\"Write to ann@x.ch.\")       # ('Write to [EMAIL_1].', ['ann@x.ch'])",
  "watch": [
   "A prompt is not a guardrail. \"Never tell the secret\" can be broken, so check the answer in code.",
   "Prompt injection also comes from documents and web pages, not only from the user.",
   "With streaming, a bad word can be cut into two pieces. Hold back the end of the text.",
   "Too strict is also bad. Measure how many good questions you block.",
   "The best protection is few rights: a tool that can't delete can't delete by mistake."
  ],
  "say": "I check the input and the output in code, and the agent only gets the rights that it needs.",
  "links": [
   [
    "The ten largest risks of LLM apps (OWASP)",
    "https://genai.owasp.org/llm-top-10/"
   ]
  ]
 },
 {
  "id": "time-windows",
  "title": "Time windows",
  "group": "Python and data",
  "idea": "\"How many messages in the last 15 minutes?\" Keep the events of the window in order. When time moves on, remove the old ones from the front, and keep a running count. So you never count everything again.",
  "when": [
   "Active users, rate limits, average scores, alerts.",
   "Data that never ends."
  ],
  "code": "from collections import deque\n\ntimes = deque()\n\ndef hit(now, window=15):\n    times.append(now)\n    while times[0] <= now - window:\n        times.popleft()\n    return len(times)\n\n[hit(t) for t in (1, 5, 15, 16, 40)]    # [1, 2, 3, 3, 1]",
  "watch": [
   "Ask whether the ends belong to the window. `<` or `<=` is the most common mistake.",
   "Events can arrive late. Then a deque is not in order any more: use a heap (`heapq`).",
   "\"Now\" can be the real time, or the time of the newest event. Ask.",
   "Also remove users and chats that have no events. Otherwise the memory grows for ever."
  ],
  "say": "I keep only the events of the window, and I remove old ones from the front.",
  "links": [
   [
    "heapq (Python)",
    "https://docs.python.org/3/library/heapq.html"
   ]
  ]
 },
 {
  "id": "task-graphs",
  "title": "Tasks that wait for each other",
  "group": "Python and data",
  "idea": "Some tasks need the result of others. Start with the tasks that need nothing. When a task is finished, look which ones are possible now. If tasks are left but none is possible, they wait in a circle.",
  "when": [
   "Agents with several steps, builds, data pipelines.",
   "You want to run as much as possible at the same time."
  ],
  "code": "from graphlib import TopologicalSorter\n\nneeds = {\"report\": {\"read\", \"prices\"}, \"read\": {\"search\"}}\norder = TopologicalSorter(needs)\norder.prepare()                         # raises CycleError for a circle\nrounds = []\nwhile order.is_active():\n    ready = sorted(order.get_ready())\n    rounds.append(ready)\n    order.done(*ready)\nrounds                                  # [['prices', 'search'], ['read'], ['report']]",
  "watch": [
   "Always say what happens with a circle, and with a task that doesn't exist.",
   "Rounds are simple, but slow tasks stop the fast ones. Better: start a task as soon as its inputs are there.",
   "Don't take a place (Semaphore) before the inputs are there. This can end in a deadlock.",
   "If a task fails, the tasks that need it can't run. The others can."
  ],
  "say": "This is a graph, so I sort it: first the tasks without open needs.",
  "links": [
   [
    "graphlib (Python)",
    "https://docs.python.org/3/library/graphlib.html"
   ]
  ]
 }
];
