#!/usr/bin/env python3
"""Gera os cards do perfil em SVG a partir dos dados reais do GitHub.

Por que gerar em vez de usar um serviço pronto: github-readme-stats responde 503
com frequência, e github-profile-trophy e activity-graph passaram a exigir token
(402). Card quebrado no perfil é pior que card nenhum, então os SVGs são
commitados junto com o README e nunca dependem de terceiro estar no ar.

Uso:  python gen_cards.py
"""
import json
import pathlib
import re
import urllib.request

USER = "miguellzzz72-source"
DISPLAY_NAME = "João"
OUT = pathlib.Path(__file__).parent / "assets"

# Paleta no tom do GitHub dark, com um acento em gradiente.
BG = "#0d1117"
BORDER = "#30363d"
TITLE = "#e6edf3"
LABEL = "#8b949e"
VALUE = "#e6edf3"
ACCENT = "#2f81f7"
ACCENT_2 = "#a371f7"

LANG_COLORS = {
    "Go": "#00ADD8",
    "JavaScript": "#f1e05a",
    "Python": "#3572A5",
    "CSS": "#563d7c",
    "PLpgSQL": "#336790",
    "Shell": "#89e051",
    "HTML": "#e34c26",
}


def api(path):
    req = urllib.request.Request(f"https://api.github.com/{path}",
                                 headers={"Accept": "application/vnd.github+json"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read().decode())


def commit_count(repo):
    req = urllib.request.Request(f"https://api.github.com/repos/{USER}/{repo}/commits?per_page=1",
                                 headers={"Accept": "application/vnd.github+json"})
    with urllib.request.urlopen(req, timeout=30) as r:
        link = r.headers.get("Link", "")
    # O header traz per_page=1&page=N — "page=" aparece duas vezes, então o
    # número vem do último match do regex, não de um split.
    for part in link.split(","):
        if 'rel="last"' in part:
            match = re.search(r"[?&]page=(\d+)", part)
            if match:
                return int(match.group(1))
    return 1


def gather():
    user = api(f"users/{USER}")
    repos = [r for r in api(f"users/{USER}/repos?per_page=100") if not r["fork"]]

    langs = {}
    for repo in repos:
        for name, size in api(f"repos/{USER}/{repo['name']}/languages").items():
            langs[name] = langs.get(name, 0) + size

    commits = sum(commit_count(r["name"]) for r in repos)
    stars = sum(r["stargazers_count"] for r in repos)

    return {
        "repos": len(repos),
        "commits": commits,
        "stars": stars,
        "since": user["created_at"][:7],
        "langs": dict(sorted(langs.items(), key=lambda kv: -kv[1])),
    }


def stats_svg(d):
    rows = [
        ("Commits pushed", f"{d['commits']}"),
        ("Repositories", f"{d['repos']}"),
        ("Stars", f"{d['stars']}"),
        ("Building since", d["since"]),
    ]
    body = []
    for i, (label, value) in enumerate(rows):
        y = 92 + i * 30
        body.append(f'<text x="32" y="{y}" fill="{LABEL}" font-size="13">{label}</text>')
        body.append(f'<text x="463" y="{y}" fill="{VALUE}" font-size="13" font-weight="600" text-anchor="end">{value}</text>')

    return f'''<svg width="495" height="205" viewBox="0 0 495 205" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="GitHub stats">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="{ACCENT}"/><stop offset="1" stop-color="{ACCENT_2}"/>
    </linearGradient>
  </defs>
  <rect x="0.5" y="0.5" width="494" height="204" rx="8" fill="{BG}" stroke="{BORDER}"/>
  <text x="32" y="46" fill="url(#g)" font-size="16" font-weight="700" font-family="-apple-system,Segoe UI,Helvetica,Arial,sans-serif">{DISPLAY_NAME}'s GitHub Stats</text>
  <line x1="32" y1="62" x2="463" y2="62" stroke="{BORDER}"/>
  {''.join(body)}
</svg>'''


def languages_svg(d):
    langs = d["langs"]
    total = sum(langs.values())
    top = list(langs.items())[:6]

    bar_x, bar_y, bar_w, bar_h = 32, 92, 431, 14
    segments, legend, cursor = [], [], bar_x
    for i, (name, size) in enumerate(top):
        pct = size / total
        w = bar_w * pct
        color = LANG_COLORS.get(name, "#8b949e")
        rx = 7 if i == 0 else 0
        segments.append(f'<rect x="{cursor:.2f}" y="{bar_y}" width="{w:.2f}" height="{bar_h}" fill="{color}" rx="{rx}"/>')
        cursor += w
        col = i % 3
        row = i // 3
        lx = 32 + col * 148
        ly = 140 + row * 26
        legend.append(f'<circle cx="{lx + 4}" cy="{ly - 4}" r="4" fill="{color}"/>')
        legend.append(f'<text x="{lx + 16}" y="{ly}" fill="{LABEL}" font-size="12">{name}</text>')
        legend.append(f'<text x="{lx + 132}" y="{ly}" fill="{VALUE}" font-size="12" font-weight="600" text-anchor="end">{pct*100:.1f}%</text>')

    return f'''<svg width="495" height="205" viewBox="0 0 495 205" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Most used languages">
  <rect x="0.5" y="0.5" width="494" height="204" rx="8" fill="{BG}" stroke="{BORDER}"/>
  <text x="32" y="46" fill="{ACCENT}" font-size="16" font-weight="700" font-family="-apple-system,Segoe UI,Helvetica,Arial,sans-serif">Most Used Languages</text>
  <line x1="32" y1="62" x2="463" y2="62" stroke="{BORDER}"/>
  <text x="32" y="80" fill="{LABEL}" font-size="11">by bytes of code, all public repositories</text>
  <clipPath id="barclip"><rect x="{bar_x}" y="{bar_y}" width="{bar_w}" height="{bar_h}" rx="7"/></clipPath>
  <g clip-path="url(#barclip)">{''.join(segments)}</g>
  {''.join(legend)}
</svg>'''


def main():
    OUT.mkdir(exist_ok=True)
    d = gather()
    (OUT / "stats.svg").write_text(stats_svg(d), encoding="utf-8")
    (OUT / "languages.svg").write_text(languages_svg(d), encoding="utf-8")
    print(f"stats.svg e languages.svg gerados")
    print(f"  commits={d['commits']} repos={d['repos']} stars={d['stars']} desde={d['since']}")
    for name, size in list(d["langs"].items())[:6]:
        print(f"  {name:10} {size/total_pct(d)*100:5.1f}%")


def total_pct(d):
    return sum(d["langs"].values())


if __name__ == "__main__":
    main()
