"""Publish the latest public TrendScout pulse through the site's main branch.

DISABLED BY DEFAULT: TrendScout was removed from the public website and its
auto-publisher LaunchAgent was disabled. Pass --allow-public-publish explicitly
only if you intentionally want to re-publish /trendreport/ publicly.
"""

import argparse
import os
import re
import subprocess
from datetime import datetime
from pathlib import Path
from tempfile import TemporaryDirectory
from zoneinfo import ZoneInfo

REPORT = "trendreport/index.html"
DATE_LABEL = re.compile(r"TRENDSCOUT DAILY PULSE · (\d{4}-\d{2}-\d{2})")
CHARSET = '<meta charset="utf-8">'
PUBLIC_EDITION = "TrendScout Layer 1 Public Evidence Edition"
REMOTE_MAIN = "refs/remotes/origin/main"
GIT_ENV = {**os.environ, "GIT_TERMINAL_PROMPT": "0",
           "GIT_SSH_COMMAND": "ssh -o BatchMode=yes -o ConnectTimeout=15"}


def git(repo: Path, *args: str, check: bool = True) -> subprocess.CompletedProcess:
    return subprocess.run(
        ["git", "-C", str(repo), *args], check=check, capture_output=True,
        text=True, encoding="utf-8", env=GIT_ENV, timeout=120,
    )


def already_published(repo: Path, ref: str, html: str, date: str) -> bool:
    existing = git(repo, "show", f"{ref}:{REPORT}", check=False).stdout
    match = DATE_LABEL.search(existing)
    return existing == html or bool(match and match[1] > date)


def publish(repo: Path, pulses: Path) -> None:
    today = datetime.now(ZoneInfo("America/New_York")).date().isoformat()
    candidates = sorted(
        path for path in pulses.glob("daily_pulse_????-??-??.html")
        if path.stem.removeprefix("daily_pulse_") <= today
    )
    if not candidates:
        return

    source = candidates[-1]
    date = source.stem.removeprefix("daily_pulse_")
    html = source.read_text(encoding="utf-8")
    if not (
        html.rstrip().endswith("</html>")
        and PUBLIC_EDITION in html
        and f"TRENDSCOUT DAILY PULSE · {date}" in html
        and html.count(CHARSET) == 1
    ):
        raise ValueError(f"Expected a complete public TrendScout report in {source}")

    html = html.replace(
        CHARSET,
        CHARSET + '\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
        '<meta name="robots" content="noindex">\n',
        1,
    )
    if already_published(repo, REMOTE_MAIN, html, date):
        return
    git(repo, "fetch", "origin", f"refs/heads/main:{REMOTE_MAIN}")
    base = git(repo, "rev-parse", REMOTE_MAIN).stdout.strip()
    if already_published(repo, base, html, date):
        return

    # The calendar also publishes to this repo. Use a detached worktree and
    # let a concurrent push fail safely so launchd can retry on its next tick.
    with TemporaryDirectory(prefix="trendreport-") as temp:
        worktree = Path(temp) / "site"
        git(repo, "worktree", "add", "--detach", str(worktree), base)
        try:
            target = worktree / REPORT
            target.parent.mkdir(exist_ok=True)
            target.write_text(html, encoding="utf-8")
            git(worktree, "add", "--", REPORT)
            git(worktree, "commit", "-m", f"Update TrendScout report ({date})")
            git(worktree, "push", "origin", "HEAD:refs/heads/main")
        finally:
            git(repo, "worktree", "remove", "--force", str(worktree))

    print(f"Pushed TrendScout report for {date} to Firebase deployment branch")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--pulses", type=Path, required=True)
    parser.add_argument("--site", type=Path, default=Path(__file__).resolve().parents[1])
    parser.add_argument(
        "--allow-public-publish",
        action="store_true",
        help="Explicitly override the safety guard and publish TrendScout publicly.",
    )
    args = parser.parse_args()
    if not args.allow_public_publish:
        parser.exit(
            2,
            "Refusing to publish TrendScout publicly: public TrendScout publishing is disabled. "
            "Pass --allow-public-publish to override.\n",
        )
    try:
        publish(args.site, args.pulses)
    except subprocess.CalledProcessError as error:
        parser.exit(1, f"{error}\n{error.stderr}")
