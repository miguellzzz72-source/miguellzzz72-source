<p align="center">
  <img src="./assets/header.svg" alt="João — Infrastructure that explains itself" width="100%" />
</p>

<br />

I build infrastructure whose job is to tell you **why** something went wrong, not just that it did: an evaluation harness that records what a robot actually did, a runtime that remembers which step already succeeded, a ledger that reconciles payments, a map of what depends on what in a network, a tracing layer for AI applications, and an inference service that runs on the machines you already own. Rust, Go, Python and C — whichever the problem asks for.

**Currently building**

- 🤖 **[Aegon](https://github.com/miguellzzz72-source/Aegon)** — open-source evaluation infrastructure for Physical AI. Benchmark robotic policies across tasks and embodiments, record every execution, and block a regression in CI. Python, MIT, 100% coverage, strict typing
- 🦾 **[aegon-robots](https://github.com/miguellzzz72-source/aegon-robots)** — the robot development kit underneath: describe a machine in JSON, run `aegon-server`, drive it over gRPC, WebRTC or REST. Go, AGPL-3.0
- 🔁 **[CrawlOS](https://github.com/miguellzzz72-source/CrawlOS)** — durable execution for Python. Decorate a function, checkpoint every step, replay after a crash. Postgres or SQLite is the whole infrastructure — no broker, no orchestrator. MIT
- 🏠 **[Velibri](https://github.com/miguellzzz72-source/Velibri)** — private inference across the computers you already own: models larger than one machine, explicit donor consent, OpenAI and Anthropic-compatible APIs. C, Apache-2.0
- 🔨 **[Tract](https://github.com/miguellzzz72-source/Tract)** — double-entry ledger, reconciliation and durable workflows for marketplaces and PSPs. Go + PostgreSQL, `60` migrations, `128` routes, `4` payment providers
- 🦀 **[wayline](https://github.com/miguellzzz72-source/wayline)** — dependency discovery, blast-radius analysis and explainable diagnosis for DNS and infrastructure. Rust + Svelte, Apache-2.0
- 🛰️ **[Vantor](https://github.com/miguellzzz72-source/vantor)** — drift detection, OpenTelemetry tracing and evaluation for AI applications. Rust + Python (PyO3) + PostgreSQL, MIT
- 🎮 **[Savepoint](https://github.com/miguellzzz72-source/Savepoint)** — a place to track the games you play, the way Letterboxd does for films. Python

**What I keep coming back to**

- 🧮 Money is `big.Int` with explicit precision. Never a float, anywhere on the path
- 🧾 A benchmark must not depend on the model or the robot being evaluated
- 💥 A failure should be explainable from the record, without re-running anything
- 🤝 Looking for design partners: teams that reconcile payments by hand today, and robot labs that benchmark with a spreadsheet
- 💬 Ask me about double-entry, idempotency, blast radius, or why `UPDATE balance = balance + amount` always breaks eventually

**Stack**

<p>
  <a href="https://skillicons.dev">
    <img src="https://skillicons.dev/icons?i=rust,go,python,c,postgres,redis,docker,ts,svelte,linux&theme=dark" alt="Rust, Go, Python, C, PostgreSQL, Redis, Docker, TypeScript, Svelte, Linux" />
  </a>
</p>

**Stats**

<table>
<tr>
<td><img src="./assets/stats.svg" alt="GitHub stats" height="175" /></td>
<td><img src="./assets/languages.svg" alt="Most used languages" height="150" /></td>
</tr>
</table>

**Contribution history**

<p align="center">
  <img src="./assets/contributions.svg" alt="Contribution heatmaps from 2022 to 2026" width="100%" />
</p>

**Projects**

| | |
| :--- | :--- |
| **[Aegon](https://github.com/miguellzzz72-source/Aegon)** | Evaluation infrastructure for Physical AI: benchmarks, immutable eval logs, paired comparison and a regression gate. Python, MIT |
| **[aegon-robots](https://github.com/miguellzzz72-source/aegon-robots)** | Robot development kit: declarative resources, motion planning, gRPC/WebRTC/REST endpoints. Go, AGPL-3.0 |
| **[CrawlOS](https://github.com/miguellzzz72-source/CrawlOS)** | Durable execution for Python: checkpointed steps, replay after crash, queues, cron and exactly-once events. Postgres or SQLite. MIT |
| **[Velibri](https://github.com/miguellzzz72-source/Velibri)** | Private inference across your own machines: resident models, layer splitting across donors, compatible client APIs. C, Apache-2.0 |
| **[Tract](https://github.com/miguellzzz72-source/Tract)** | Ledger, reconciliation and durable workflows for marketplaces and PSPs. Go + PostgreSQL |
| **[wayline](https://github.com/miguellzzz72-source/wayline)** | Dependency discovery, blast radius and incident correlation for DNS and infrastructure. Rust + Svelte, Apache-2.0 |
| **[Vantor](https://github.com/miguellzzz72-source/vantor)** | Observability, drift detection, tracing and evaluation for AI applications. Rust + Python, MIT |
| **[Savepoint](https://github.com/miguellzzz72-source/Savepoint)** | A place to track the games you play, the way Letterboxd does for films. Python |

<br />

### A note on commit history

Some of this work started privately before this account existed. In December 2026 I moved it into public repositories, keeping the original commit dates — which is why the contribution graph shows years before the account was created, and why one month can spike with thousands of commits when a history is imported. [`docs/contribution-graph-notes.md`](./docs/contribution-graph-notes.md) explains how to read the calendar correctly.

<br />

<sub>If a difference between your ledger and your PSP keeps you up at night — or your robot benchmark still lives in a spreadsheet — my inbox is open.</sub>
