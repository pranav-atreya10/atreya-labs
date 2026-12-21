# Helper for the papers' independent numbers checks. Each paper folder has its own copy (check_lib.py), loaded by its
# check_numbers.py with exec(); it shares no code with make_figures.py.
import re

def read_macros(path):
    out = {}
    for line in open(path):
        m = re.match(r"\\newcommand\{\\(N\w+)\}\{(.*)\}\s*$", line)
        if m: out[m.group(1)] = m.group(2)
    return out

def plain(s):
    return s.replace("$-$", "-").replace("\\%", "%").replace("\\,", "").replace("~", " ")

def tex_unescape(s):
    s = s.replace("$\\rightarrow$", "\u2192").replace("$\\times$", "\u00d7").replace("$\\le$", "\u2264").replace("$\\ge$", "\u2265").replace("$-$", "\u2212")
    for a, b in [("\\textbackslash{}", "\\"), ("\\textasciitilde{}", "~"), ("\\textasciicircum{}", "^"), ("\\&", "&"), ("\\%", "%"), ("\\$", "$"), ("\\#", "#"), ("\\_", "_"), ("\\{", "{"), ("\\}", "}")]:
        s = s.replace(a, b)
    return s

def prose(tex, macros):
    """The paper's own prose (abstract to end), with macros expanded, verbatim plan quotes, \\input files, citations,
    labels, URLs, paths, table column specs and commit hashes removed. Returns plain text."""
    body = tex.split("\\begin{document}", 1)[1]
    body = re.sub(r"(?m)(?<!\\)%.*$", "", body)
    body = re.sub(r"\\begin\{quote\}.*?\\end\{quote\}", " ", body, flags=re.S)
    body = re.sub(r"\\begin\{tabular\}\{[^\n]*", " ", body)
    body = re.sub(r"\\setlength\\itemsep\{[^}]*\}", " ", body)
    body = re.sub(r"\\(input|inputrows)\s*\{?[\w/.]+\}?", " ", body)
    body = re.sub(r"\\(cite|citep|citet|ref|label|url|path|includegraphics|bibliography|bibliographystyle|cmidrule)(\[[^\]]*\])?(\([^)]*\))?\{[^}]*\}", " ", body)
    body = re.sub(r"\\expandafter\\path\\expandafter\{\\NCsvSha\}", " ", body)
    body = body.replace("\\multicolumn{3}{c}", " ").replace("\\multicolumn{4}{c}", " ")
    for k in sorted(macros, key=len, reverse=True):          # macro values are checked one by one elsewhere
        body = body.replace("\\" + k + "{}", "[M]").replace("\\" + k, "[M]")
    body = plain(body)
    body = re.sub(r"\\texttt\{[0-9a-f]{7}\}", " ", body)
    body = re.sub(r"\\(rho|theta|le|ge|times|tfrac|text|frac)\b", " ", body)
    return re.sub(r"\s+", " ", body)

NUM = r"(?<![\w.])-?\d[\d,]*(?:\.\d+)?"

class Report:
    def __init__(self): self.ok, self.bad = [], []
    def eq(self, what, got, want):
        (self.ok if got == want else self.bad).append(f"{what}: paper={got!r} recomputed={want!r}")
    def true(self, what, cond, detail=""):
        (self.ok if cond else self.bad).append(f"{what} {detail}")

def scan(R, text, claims, constants):
    """claims: list of (description, phrase as printed in the paper, phrase rebuilt from recomputed values).
    constants: list of (phrase, source) for numbers that are plan settings, model constants, sources or dates.
    Every phrase must appear in the text; then all are removed and any number left is reported as unchecked."""
    for what, got, want in claims:
        R.eq("prose: " + what, got, want)
        R.true("prose phrase present: " + got, got in text)
    for ph, src in constants:
        R.true(f"constant present: {ph!r} ({src})", ph in text)
    for ph in sorted([c[1] for c in claims] + [c[0] for c in constants], key=len, reverse=True):
        text = text.replace(ph, " ")
    R.leftover = text
    return sorted(set(t.rstrip(",") for t in re.findall(NUM, text)))

def show_left(R, toks):
    for tok in toks:
        for m in re.finditer(r"(?<![\w.])" + re.escape(tok) + r"(?![\w]|\.\d)", R.leftover):
            print("   left:", tok, "|", R.leftover[max(0, m.start() - 70):m.end() + 40])
