#!/usr/bin/env python3
"""Gera os cards do perfil em SVG a partir dos dados reais do GitHub.

Por que gerar em vez de usar um serviço pronto: github-readme-stats responde 503
com frequência, e github-profile-trophy e activity-graph passaram a exigir token
(402). Card quebrado no perfil é pior que card nenhum, então os SVGs são
commitados junto com o README e nunca dependem de terceiro estar no ar.

Uso:  python gen_cards.py
      GH_TOKEN=$(gh auth token) python gen_cards.py   # inclui contributions.svg
"""
import json
import os
import pathlib
import re
import urllib.request

USER = "miguellzzz72-source"
DISPLAY_NAME = "João"
BUILDING_SINCE = "2022"
CONTRIBUTION_YEARS = (2022, 2023, 2024, 2025, 2026)
DEFAULT_PRIVATE_REPOS = 3
OUT = pathlib.Path(__file__).parent / "assets"

# Paleta no tom do GitHub dark, com um acento em gradiente.
BG = "#0d1117"
BORDER = "#30363d"
SUBTLE_BORDER = "#21262d"
TITLE = "#e6edf3"
LABEL = "#8b949e"
VALUE = "#e6edf3"
ACCENT = "#2f81f7"
ACCENT_2 = "#a371f7"

LANG_COLORS = {
    "Rust": "#dea584",
    "Go": "#00ADD8",
    "TypeScript": "#3178c6",
    "Python": "#3572A5",
    "Svelte": "#ff3e00",
    "JavaScript": "#f1e05a",
    "HTML": "#e34c26",
    "CSS": "#563d7c",
    "PLpgSQL": "#336790",
    "Shell": "#89e051",
    "Dockerfile": "#384d54",
    "Makefile": "#427819",
}

CONTRIB_LEVEL_COLORS = {
    "NONE": "#161b22",
    "FIRST_QUARTILE": "#0e4429",
    "SECOND_QUARTILE": "#006d32",
    "THIRD_QUARTILE": "#26a641",
    "FOURTH_QUARTILE": "#39d353",
}


def auth_headers():
    headers = {"Accept": "application/vnd.github+json"}
    token = os.environ.get("GH_TOKEN") or os.environ.get("GITHUB_TOKEN")
    if token:
        headers["Authorization"] = f"Bearer {token}"
    return headers


def api(path):
    req = urllib.request.Request(
        f"https://api.github.com/{path}",
        headers=auth_headers(),
    )
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read().decode())


def graphql(query):
    payload = json.dumps({"query": query}).encode("utf-8")
    headers = auth_headers()
    headers["Content-Type"] = "application/json"
    req = urllib.request.Request(
        "https://api.github.com/graphql",
        data=payload,
        headers=headers,
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=30) as r:
        data = json.loads(r.read().decode())
    if "errors" in data:
        raise RuntimeError(f"GraphQL error: {data['errors']}")
    return data["data"]


def commit_count(repo):
    req = urllib.request.Request(
        f"https://api.github.com/repos/{USER}/{repo}/commits?per_page=1",
        headers=auth_headers(),
    )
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


def private_repo_count():
    if "PRIVATE_REPOS" in os.environ:
        return int(os.environ["PRIVATE_REPOS"])
    if os.environ.get("GH_TOKEN") or os.environ.get("GITHUB_TOKEN"):
        try:
            me = api("user")
            if me.get("owned_private_repos") is not None:
                return int(me["owned_private_repos"])
        except Exception:
            pass
    return DEFAULT_PRIVATE_REPOS


def gather():
    repos = [r for r in api(f"users/{USER}/repos?per_page=100") if not r["fork"]]

    langs = {}
    for repo in repos:
        for name, size in api(f"repos/{USER}/{repo['name']}/languages").items():
            langs[name] = langs.get(name, 0) + size

    commits = sum(commit_count(r["name"]) for r in repos)
    stars = sum(r["stargazers_count"] for r in repos)

    return {
        "public_repos": len(repos),
        "private_repos": private_repo_count(),
        "commits": commits,
        "stars": stars,
        "since": BUILDING_SINCE,
        "langs": dict(sorted(langs.items(), key=lambda kv: -kv[1])),
    }


LEVEL_NAMES = ("NONE", "FIRST_QUARTILE", "SECOND_QUARTILE", "THIRD_QUARTILE", "FOURTH_QUARTILE")


def gather_contributions_public():
    """Sem token: lê o calendário público de contribuições da página do usuário.

    A API GraphQL exige autenticação mesmo para dados públicos. O HTML de
    /users/<login>/contributions traz as mesmas células (dia, nível e total do
    ano), então o card continua atualizando sem token.
    """
    years_data = []
    for year in CONTRIBUTION_YEARS:
        url = (
            f"https://github.com/users/{USER}/contributions"
            f"?from={year}-01-01&to={year}-12-31"
        )
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=40) as r:
            html = r.read().decode("utf-8")
        days = {}
        for tag in re.findall(r'<td[^>]*data-date="[^"]+"[^>]*>', html):
            date = re.search(r'data-date="([\d-]+)"', tag)
            level = re.search(r'data-level="(\d)"', tag)
            ident = re.search(r'id="contribution-day-component-(\d+)-(\d+)"', tag)
            if date and level and ident:
                days[(int(ident.group(1)), int(ident.group(2)))] = LEVEL_NAMES[int(level.group(1))]
        weeks = [
            {"contributionDays": [
                {"weekday": wd, "contributionLevel": days[(wd, week)]}
                for wd in range(7) if (wd, week) in days
            ]}
            for week in range(max(w for _, w in days) + 1)
        ]
        total = re.search(r"([\d,]+)\s+contributions?\s+in\s+\d{4}", html)
        years_data.append((year, {
            "totalContributions": int(total.group(1).replace(",", "")) if total else 0,
            "weeks": weeks,
        }))
    return years_data


def gather_contributions():
    if not (os.environ.get("GH_TOKEN") or os.environ.get("GITHUB_TOKEN")):
        return gather_contributions_public()
    years_data = []
    for year in CONTRIBUTION_YEARS:
        query = f'''
        query {{
          user(login: "{USER}") {{
            contributionsCollection(from: "{year}-01-01T00:00:00Z", to: "{year}-12-31T23:59:59Z") {{
              contributionCalendar {{
                totalContributions
                weeks {{
                  contributionDays {{
                    weekday
                    contributionLevel
                  }}
                }}
              }}
            }}
          }}
        }}
        '''
        cal = graphql(query)["user"]["contributionsCollection"]["contributionCalendar"]
        years_data.append((year, cal))
    return years_data


def stats_svg(d):
    rows = [
        ("Commits pushed", f"{d['commits']:,}"),
        ("Public repositories", f"{d['public_repos']}"),
        ("Private repositories", f"{d['private_repos']}"),
        ("Building since", d["since"]),
    ]
    body = []
    for i, (label, value) in enumerate(rows):
        y = 100 + i * 34
        body.append(
            f'  <text x="32" y="{y}" fill="{LABEL}" font-size="13">{label}</text>'
            f'<text x="463" y="{y}" fill="{VALUE}" font-size="13" font-weight="600" text-anchor="end">{value}</text>'
        )

    return (
        f'<svg width="495" height="239" viewBox="0 0 495 239" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="GitHub stats">\n'
        f'  <defs>\n'
        f'    <linearGradient id="g" x1="0" y1="0" x2="1" y2="0">\n'
        f'      <stop offset="0" stop-color="{ACCENT}"/><stop offset="1" stop-color="{ACCENT_2}"/>\n'
        f'    </linearGradient>\n'
        f'  </defs>\n'
        f'  <rect x="0.5" y="0.5" width="494" height="238" rx="8" fill="{BG}" stroke="{BORDER}"/>\n'
        f'  <text x="32" y="46" fill="url(#g)" font-size="16" font-weight="700" font-family="-apple-system,Segoe UI,Helvetica,Arial,sans-serif">{DISPLAY_NAME}\'s GitHub Stats</text>\n'
        f'  <line x1="32" y1="62" x2="463" y2="62" stroke="{BORDER}"/>\n'
        + "\n".join(body)
        + "\n</svg>\n"
    )


def languages_svg(d):
    langs = d["langs"]
    total = sum(langs.values())
    top = list(langs.items())[:6]

    bar_x, bar_y, bar_w, bar_h = 32, 92, 431, 14
    segments = [f'<rect x="{bar_x}" y="{bar_y}" width="{bar_w}" height="{bar_h}" fill="{SUBTLE_BORDER}"/>']
    legend = []
    cursor = bar_x
    for i, (name, size) in enumerate(top):
        pct = size / total
        w = bar_w * pct
        color = LANG_COLORS.get(name, "#8b949e")
        segments.append(
            f'<rect x="{cursor:.2f}" y="{bar_y}" width="{w:.2f}" height="{bar_h}" fill="{color}"/>'
        )
        cursor += w
        col = i % 3
        row = i // 3
        lx = 32 + col * 148
        ly = 140 + row * 26
        legend.append(f'<circle cx="{lx + 4}" cy="{ly - 4}" r="4" fill="{color}"/>')
        legend.append(f'<text x="{lx + 16}" y="{ly}" fill="{LABEL}" font-size="12">{name}</text>')
        legend.append(
            f'<text x="{lx + 132}" y="{ly}" fill="{VALUE}" font-size="12" font-weight="600" text-anchor="end">{pct*100:.1f}%</text>'
        )

    return (
        f'<svg width="495" height="205" viewBox="0 0 495 205" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Most used languages">\n'
        f'  <rect x="0.5" y="0.5" width="494" height="204" rx="8" fill="{BG}" stroke="{BORDER}"/>\n'
        f'  <text x="32" y="46" fill="{ACCENT}" font-size="16" font-weight="700" font-family="-apple-system,Segoe UI,Helvetica,Arial,sans-serif">Most Used Languages</text>\n'
        f'  <line x1="32" y1="62" x2="463" y2="62" stroke="{BORDER}"/>\n'
        f'  <text x="32" y="80" fill="{LABEL}" font-size="11">by bytes of code, all public repositories</text>\n'
        f'  <clipPath id="barclip"><rect x="{bar_x}" y="{bar_y}" width="{bar_w}" height="{bar_h}" rx="7"/></clipPath>\n'
        f'  <g clip-path="url(#barclip)">{"".join(segments)}</g>\n'
        f'  {"".join(legend)}\n'
        f'</svg>\n'
    )


def contributions_svg(years_data):
    first_year = years_data[0][0]
    last_year = years_data[-1][0]
    lines = [
        '<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="600" viewBox="0 0 1000 600" role="img" aria-labelledby="title desc">',
        '<title id="title">Contribution history</title>',
        f'<desc id="desc">Weekly contribution heatmaps for {first_year} through {last_year}, with yearly totals.</desc>',
        f'<rect width="1000" height="600" rx="16" fill="{BG}" stroke="{BORDER}"/>',
        f'<text x="32" y="46" fill="{TITLE}" font-family="Arial,Helvetica,sans-serif" font-size="22" font-weight="700">Contribution history</text>',
        f'<text x="32" y="70" fill="{LABEL}" font-family="Arial,Helvetica,sans-serif" font-size="13">Public contributions · {first_year}–{last_year}</text>',
        f'<line x1="32" y1="84" x2="968" y2="84" stroke="{BORDER}"/>',
        f'<text x="132" y="101" fill="{LABEL}" font-family="Arial,Helvetica,sans-serif" font-size="11">Jan</text>',
        f'<text x="288" y="101" fill="{LABEL}" font-family="Arial,Helvetica,sans-serif" font-size="11">Apr</text>',
        f'<text x="444" y="101" fill="{LABEL}" font-family="Arial,Helvetica,sans-serif" font-size="11">Jul</text>',
        f'<text x="600" y="101" fill="{LABEL}" font-family="Arial,Helvetica,sans-serif" font-size="11">Oct</text>',
    ]

    for yi, (year, cal) in enumerate(years_data):
        base_y = 108 + yi * 92
        total = cal["totalContributions"]
        lines.append(
            f'<text x="32" y="{base_y + 34}" fill="{TITLE}" font-family="Arial,Helvetica,sans-serif" font-size="17" font-weight="700">{year}</text>'
        )
        lines.append(
            f'<text x="32" y="{base_y + 55}" fill="{LABEL}" font-family="Arial,Helvetica,sans-serif" font-size="11">contributions</text>'
        )
        lines.append(
            f'<text x="968" y="{base_y + 38}" fill="{TITLE}" font-family="Arial,Helvetica,sans-serif" font-size="18" font-weight="700" text-anchor="end">{total:,}</text>'
        )
        lines.append(
            f'<line x1="32" y1="{base_y + 78}" x2="968" y2="{base_y + 78}" stroke="{SUBTLE_BORDER}"/>'
        )
        for wi, week in enumerate(cal["weeks"]):
            x = 132 + wi * 12
            for day in week["contributionDays"]:
                y = base_y + day["weekday"] * 12
                fill = CONTRIB_LEVEL_COLORS.get(day["contributionLevel"], "#161b22")
                lines.append(
                    f'<rect x="{x}" y="{y}" width="10" height="10" rx="2" fill="{fill}"/>'
                )

    lines.append(
        f'<text x="32" y="585" fill="{LABEL}" font-family="Arial,Helvetica,sans-serif" font-size="11">From GitHub’s public contribution calendar</text>'
    )
    lines.append("</svg>")
    return "\n".join(lines) + "\n"


def total_pct(d):
    return sum(d["langs"].values())


def main():
    OUT.mkdir(exist_ok=True)
    d = gather()
    (OUT / "stats.svg").write_text(stats_svg(d), encoding="utf-8")
    (OUT / "languages.svg").write_text(languages_svg(d), encoding="utf-8")
    print("stats.svg e languages.svg gerados")
    print(
        f"  commits={d['commits']:,} public_repos={d['public_repos']} "
        f"private_repos={d['private_repos']} stars={d['stars']} desde={d['since']}"
    )
    for name, size in list(d["langs"].items())[:6]:
        print(f"  {name:10} {size/total_pct(d)*100:5.1f}%")

    try:
        years_data = gather_contributions()
        (OUT / "contributions.svg").write_text(
            contributions_svg(years_data), encoding="utf-8"
        )
        print("contributions.svg gerado")
        for year, cal in years_data:
            print(f"  {year}: {cal['totalContributions']:,}")
    except Exception as exc:  # rede fora do ar não pode derrubar os outros cards
        print(f"contributions.svg não atualizado: {exc}")


if __name__ == "__main__":
    main()
