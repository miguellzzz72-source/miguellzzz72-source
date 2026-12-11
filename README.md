<div align="center">

# João

**Building [Tract](https://github.com/miguellzzz72-source/Tract)** — the ledger layer for Brazilian fintechs.

<sub>Go · PostgreSQL · double-entry accounting · reconciliation</sub>

</div>

---

### What I'm building

Most fintechs start with `UPDATE balance = balance + amount`. It works for six months. Then someone asks why the ledger says R$ 3,702.18 and the PSP statement says R$ 3,700.00 — and there is no way to answer.

**Tract** is what I built to answer that question:

- **Double-entry core** in PostgreSQL, money as exact integers with explicit precision — never a float on the path
- **Immutable history** enforced by a trigger that rejects `UPDATE` on transactions, sealed into a hash chain
- **Reconciliation** that turns a difference into a named cause: ingest → match with an explanation → exception → approved adjustment → signed close
- **Durable workflows** with a journal, leases and declared compensation — a run that fails midway compensates instead of pretending nothing happened
- **Payment connectors** (Stripe, AbacatePay, Asaas, Pagar.me) and a **read-only MCP server** so a model can explain a balance without being able to move one

Source-available under BSL 1.1. Self-hosted, your data stays in your PostgreSQL.

---

### What I care about

> A guarantee is only a guarantee if you can point at the mechanism.

That's the rule I hold the code to. Atomicity lives in one SQL transaction. Immutability lives in a trigger. Exactly-once lives in an idempotency key. If I can't name where it lives, it isn't real — it's a comment.

The other half: **I'd rather write down what doesn't work.** Every adapter documents what it can't do, every guarantee documents its limit. A system that only describes its successes is a brochure, not infrastructure.

---

### Stack

<div align="left">

![Go](https://img.shields.io/badge/Go-00ADD8?style=flat-square&logo=go&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-DC382D?style=flat-square&logo=redis&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=flat-square&logo=docker&logoColor=white)
![Python](https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-61DAFB?style=flat-square&logo=react&logoColor=black)

</div>

---

### Projects

<table>
<tr>
<td width="50%" valign="top">

**[Tract](https://github.com/miguellzzz72-source/Tract)**
<br><sub>Go · PostgreSQL</sub>

Financial infrastructure: ledger, reconciliation, durable workflows, payment connectors.

`60 migrations` · `128 routes` · `4 providers` · `read-only MCP`

</td>
<td width="50%" valign="top">

**[Savepoint](https://github.com/miguellzzz72-source/Savepoint)**
<br><sub>Python</sub>

A place to track the games you play, the way Letterboxd does for films.

</td>
</tr>
</table>

---

<div align="center">

<img height="160" src="https://github-readme-stats.vercel.app/api?username=miguellzzz72-source&show_icons=true&hide_border=true&theme=transparent&title_color=2f81f7&icon_color=2f81f7&text_color=8b949e&include_all_commits=true&count_private=true" alt="GitHub stats" />
<img height="160" src="https://github-readme-stats.vercel.app/api/top-langs/?username=miguellzzz72-source&layout=compact&hide_border=true&theme=transparent&title_color=2f81f7&text_color=8b949e&langs_count=6" alt="Top languages" />

</div>

---

<div align="center">
<sub>
Open to conversations with people who operate money — reconciliation, settlement, ledgers.<br>
If a difference between your ledger and your PSP keeps you up at night, I'd like to hear about it.
</sub>
</div>
