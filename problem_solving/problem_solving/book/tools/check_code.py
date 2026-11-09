#!/usr/bin/env python3
"""Run every Python and Java code block in the given HTML pages.

Usage:  python3 -I tools/check_code.py page1.html [page2.html ...]
        python3 -I tools/check_code.py --all

Rules (see STYLE_GUIDE.md):
  * <pre><code class="language-python"> blocks run with `python3 -I`; must exit 0.
  * <pre><code class="language-java"> blocks must contain `public class Name` with a main;
    compiled with javac and run with java; must exit 0.
  * Put data-norun on the <pre> to skip a block (fragments, pseudo-code, intentionally broken code).
  * Blocks that use threads must finish within the timeout (default 20s).
"""
import html
import os
import re
import subprocess
import sys
import tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PRE_RE = re.compile(r"<pre(?P<attrs>[^>]*)>\s*<code[^>]*class=\"[^\"]*language-(?P<lang>\w+)[^\"]*\"[^>]*>(?P<body>.*?)</code>\s*</pre>", re.S)
TIMEOUT = int(os.environ.get("CHECK_TIMEOUT", "20"))


def blocks(path):
    src = open(path, encoding="utf-8").read()
    for m in PRE_RE.finditer(src):
        if "data-norun" in m.group("attrs"):
            continue
        lang = m.group("lang")
        if lang not in ("python", "java"):
            continue
        body = html.unescape(re.sub(r"<[^>]+>", "", m.group("body")))
        line = src.count("\n", 0, m.start()) + 1
        yield lang, body, line


def run_python(code, tmp):
    f = os.path.join(tmp, "snippet.py")
    open(f, "w").write(code)
    return subprocess.run([sys.executable, "-I", f], capture_output=True, text=True, timeout=TIMEOUT, cwd=tmp)


def run_java(code, tmp):
    m = re.search(r"public\s+(?:final\s+)?class\s+(\w+)", code)
    if not m:
        return subprocess.CompletedProcess([], 1, "", "no `public class Name` found")
    name = m.group(1)
    d = os.path.join(tmp, "j")
    os.makedirs(d, exist_ok=True)
    for f in os.listdir(d):
        os.remove(os.path.join(d, f))
    open(os.path.join(d, name + ".java"), "w").write(code)
    c = subprocess.run(["javac", "-nowarn", "-d", d, os.path.join(d, name + ".java")], capture_output=True, text=True, timeout=120)
    if c.returncode != 0:
        return c
    return subprocess.run(["java", "-ea", "-cp", d, name], capture_output=True, text=True, timeout=TIMEOUT)


def main(argv):
    files = argv[1:]
    if files == ["--all"]:
        files = sorted(os.path.join(ROOT, f) for f in os.listdir(ROOT) if f.endswith(".html"))
    total = failed = 0
    with tempfile.TemporaryDirectory() as tmp:
        for path in files:
            for lang, code, line in blocks(path):
                total += 1
                try:
                    r = run_python(code, tmp) if lang == "python" else run_java(code, tmp)
                    ok = r.returncode == 0
                    err = (r.stderr or r.stdout)[-1500:]
                except subprocess.TimeoutExpired:
                    ok, err = False, f"timed out after {TIMEOUT}s"
                if not ok:
                    failed += 1
                    print(f"FAIL {os.path.basename(path)}:{line} [{lang}]\n{err}\n")
    print(f"{total - failed}/{total} code blocks passed")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
