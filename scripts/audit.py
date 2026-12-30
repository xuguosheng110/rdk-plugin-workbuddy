"""Check tracked files without echoing matched data into public logs."""
import re
import subprocess
import sys
from pathlib import Path

RULES = {
    "private address": r"(?<![\d.])(?:10\.\d+|172\.(?:1[6-9]|2\d|3[01])|192\.168|169\.254)\.\d+\.\d+\b",
    "link address": r"\b(?:[0-9a-f]{2}[:-]){5}[0-9a-f]{2}\b|fe80:[a-f0-9:]{8,}",
    "personal path": r"/[U]sers/|/home/[a-z][\w-]*/|[c-z]:\\+Users\\+",
    "key": r"-----BEGIN (?:[A-Z0-9]+ )?PRIVATE KEY-----|(?:github_pat_|gh[pousr]_|sk-[a-z0-9]|xox[baprs]-|AKIA)[\w-]{13,}|eyJ[\w-]{12,}\.[\w-]{10,}\.",
    "credentials": r"""(?:password|passwd|api[_-]?key|access[_-]?token|secret|authorization|cookie)\s*['"]?\s*[:=]\s*['"][^'"\n]{6,}['"]|Bearer [\w.-]{12,}|https?://[^/\s]{2,}:[^/\s]{2,}@""",
    "email": r"[\w.+-]+@(?:[\w-]+\.)+[A-Za-z]{2,}",
    "collaboration ID": r"(?:ou_|oc_|cli_|tbl|app_)[a-z0-9]{14,}|[a-z0-9-]+\.feishu\.cn/",
}
patterns = {label: re.compile(regex, re.I) for label, regex in RULES.items()}


def scan(name, text):
    for label, pattern in patterns.items():
        for match in pattern.finditer(text):
            value = match[0]
            if label == "email" and value.endswith(("@users.noreply.github.com", "@openssh.com", "@libssh.org", "@lysator.liu.se")):
                continue  # public Git identity and SSH algorithm names
            if label == "key" and text[match.start()-2:match.start()] == "/^" and text[match.end():match.end()+3] == "(?:":
                continue  # ssh2 parser pattern, not key material
            if name == "test/link.test.mjs" and value == "fe80:" + "0:" * 6 + "1":
                continue  # synthetic normalization fixture
            yield label, text.count("\n", 0, match.start()) + 1


if __name__ == "__main__":
    files = subprocess.check_output(["git", "ls-files", "-z"]).decode().split("\0")[:-1]
    failed = False
    for index, name in enumerate(files):
        if re.search(r"(^|/)(?:\.env.*|id_rsa|id_ed25519|.*\.(?:local\.json|pem|key|log|tgz|zip))$", name):
            print(f"Restricted filename at index {index}")
            failed = True
        for label, line in scan(name, name + "\n" + Path(name).read_bytes().decode(errors="replace")):
            print(f"Review file index {index}, line {line-1}, category {label}")
            failed = True
    print(f"Scanned {len(files)} tracked files")
    sys.exit(int(failed))
