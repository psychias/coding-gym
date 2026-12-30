// The Python code that runs your solution and compares the results.
window.RUNNER = String.raw`import ast, asyncio, contextlib, inspect, io, json, pprint, traceback

NAME, OWN = "your code", "your test"


class InstantLoop(asyncio.BaseEventLoop):
    """Runs async code without real waiting: the clock jumps forward."""

    def __init__(self):
        super().__init__()
        self.now = 0.0
        self._selector = self

    def time(self):
        return self.now

    def select(self, seconds):
        if seconds is None:
            raise RuntimeError("your code waits for something that never happens")
        self.now += seconds
        return []

    def _process_events(self, events):
        pass


def run_async(job, **options):
    outside = asyncio._get_running_loop()
    asyncio._set_running_loop(None)
    loop = InstantLoop()
    try:
        return loop.run_until_complete(job)
    finally:
        loop.close()
        asyncio._set_running_loop(outside)


asyncio.run = run_async         # so that asyncio.run() works in the browser too


def nice(value):
    text = pprint.pformat(value, width=72, sort_dicts=False)
    return text if len(text) < 6000 else text[:6000] + " ..."


def describe(error, name=NAME):
    lines = [f.lineno for f in traceback.extract_tb(error.__traceback__) if f.filename == name]
    line, message = (lines[-1] if lines else None), str(error)
    if isinstance(error, SyntaxError) and error.filename == name:
        line, message = error.lineno, error.msg
    return {"text": f"{type(error).__name__}: {message}" if message else type(error).__name__, "line": line}


def load(code):
    """Runs the code of the user. Returns its names, an error or None, and the output."""
    env, printed, error = {"__name__": "__main__"}, io.StringIO(), None
    with contextlib.redirect_stdout(printed):
        try:
            exec(compile(code, NAME, "exec"), env)
        except BaseException as problem:
            error = describe(problem)
    return env, error, printed.getvalue()[:8000]


def try_case(env, case):
    title, setup, call, expected = case
    printed, scope, problem, result = io.StringIO(), dict(env, run_async=run_async), None, None
    with contextlib.redirect_stdout(printed):
        try:
            exec(setup, scope)
            result = eval(call, scope)
            if inspect.iscoroutine(result):
                result = run_async(result)
        except BaseException as error:
            problem = error
    want = eval(expected, scope)
    if inspect.isclass(want):
        good, shown = isinstance(problem, want), f"{want.__name__} is raised"
    else:
        good, shown = problem is None and result == want, nice(want)
    got = describe(problem) if problem else None
    if good and problem:
        result, got = None, None
    return {"title": title, "input": f"{setup}\n{call}".strip("\n"), "ok": good, "want": shown,
            "got": shown if good else None if problem else nice(result), "error": got,
            "printed": printed.getvalue()[:8000]}


def notebook(code, env, name):
    """Runs the code and shows the value of every line, like a notebook."""
    printed, error = io.StringIO(), None
    with contextlib.redirect_stdout(printed):
        try:
            for node in ast.parse(code, name).body:
                if isinstance(node, ast.Expr):
                    value = eval(compile(ast.Expression(node.value), name, "eval"), env)
                    if inspect.iscoroutine(value):
                        value = run_async(value)
                    if value is not None:
                        print(nice(value))
                else:
                    exec(compile(ast.Module([node], []), name, "exec"), env)
        except BaseException as problem:
            error = describe(problem, name)
    return {"printed": printed.getvalue()[:8000], "error": error}


def main(message):
    job = json.loads(message)
    if job["mode"] == "play":
        return json.dumps(notebook(job["code"], {"__name__": "__main__"}, NAME))
    env, error, printed = load(job["code"])
    answer = {"error": error, "printed": printed}
    if error:
        return json.dumps(answer)
    if job["mode"] == "run":
        answer["cases"] = [try_case(env, case) for case in job["cases"]]
        if job.get("own", "").strip():
            answer["own"] = notebook(job["own"], dict(env, run_async=run_async), OWN)
        return json.dumps(answer)
    answer.update(passed=0, fail=None, good=0, total=0)
    for level in job["levels"]:
        for number, case in enumerate(level):
            result = try_case(env, case)
            if not result["ok"]:
                answer.update(fail=result, good=number, total=len(level))
                return json.dumps(answer)
        answer["passed"] += 1
    return json.dumps(answer)
`;
