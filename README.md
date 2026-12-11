<h1 align="center">Hi 👋, I'm <b>João</b></h1>
<h3 align="center">I build the layer that makes money reconcile</h3>

<p align="center">
  <img src="https://komarev.com/ghpvc/?username=miguellzzz72-source&label=Profile%20views&color=2f81f7&style=flat-square" alt="Profile views" />
  <a href="https://github.com/miguellzzz72-source/Tract">
    <img src="https://img.shields.io/badge/Tract-source--available-2f81f7?style=flat-square&logo=go&logoColor=white" alt="Tract" />
  </a>
  <a href="https://github.com/miguellzzz72-source/Tract/blob/main/LICENSE">
    <img src="https://img.shields.io/badge/license-BSL%201.1-a371f7?style=flat-square" alt="License" />
  </a>
</p>

<br/>

- 🔭 I'm currently building **[Tract](https://github.com/miguellzzz72-source/Tract)** — a double-entry ledger with reconciliation and durable workflows, self-hosted in your own PostgreSQL
- 🌱 I'm currently learning **settlement cycles, chargeback lifecycles, and what Pix actually does between the QR code and the money**
- 🤝 I'm looking for **design partners** — people who reconcile money by hand today and hate it
- 👨‍💻 All of my projects are available at **[github.com/miguellzzz72-source](https://github.com/miguellzzz72-source)**
- 💬 Ask me about **double-entry, idempotency, or why a float should never touch money**
- 📫 How to reach me: **add your email here**

<h3 align="left">Connect with me:</h3>
<p align="left">
  <a href="https://github.com/miguellzzz72-source" target="_blank">
    <img src="https://raw.githubusercontent.com/rahuldkjain/github-profile-readme-generator/master/src/images/icons/Social/github.svg" alt="GitHub" height="32" width="32" />
  </a>
  <!--
    LinkedIn, X e email: descomente e preencha quando tiver.
    <a href="https://linkedin.com/in/SEU-PERFIL" target="_blank">
      <img src="https://raw.githubusercontent.com/rahuldkjain/github-profile-readme-generator/master/src/images/icons/Social/linked-in-alt.svg" alt="LinkedIn" height="32" width="32" />
    </a>
    <a href="https://x.com/SEU-HANDLE" target="_blank">
      <img src="https://raw.githubusercontent.com/rahuldkjain/github-profile-readme-generator/master/src/images/icons/Social/twitter.svg" alt="X" height="32" width="32" />
    </a>
    <a href="mailto:SEU@EMAIL.com">
      <img src="https://raw.githubusercontent.com/rahuldkjain/github-profile-readme-generator/master/src/images/icons/Social/gmail.svg" alt="Email" height="32" width="32" />
    </a>
  -->
</p>

<h3 align="left">Languages and Tools:</h3>
<p align="left">
  <a href="https://skillicons.dev">
    <img src="https://skillicons.dev/icons?i=go,postgres,redis,docker,python,ts,react,git,linux,bash&theme=dark" alt="Go, PostgreSQL, Redis, Docker, Python, TypeScript, React, Git, Linux, Bash" />
  </a>
</p>

<h3 align="left">GitHub Stats:</h3>
<p>
  <img src="./assets/stats.svg" alt="GitHub stats" height="150" />
  <img src="./assets/languages.svg" alt="Most used languages" height="150" />
</p>
<p>
  <img src="https://github-readme-streak-stats.herokuapp.com/?user=miguellzzz72-source&theme=github-dark-blue&hide_border=true&background=0D1117" alt="Commit streak" height="150" />
</p>

<br/>

## What I'm building

Most fintechs start with `UPDATE balance = balance + amount`. It works for six months. Then someone asks why the ledger says R$ 3,702.18 and the PSP statement says R$ 3,700.00 — and there is no way to answer.

Tract exists to answer that question. Not with a dashboard — with a mechanism:

| | |
|---|---|
| **Double entry** | every posting balances before the commit; money as exact integers with explicit precision |
| **Immutable history** | a trigger rejects `UPDATE` on transactions, and a hash chain makes any escape visible |
| **Reconciliation** | a difference becomes a named cause: match with explanation → exception → approved adjustment → signed close |
| **Durable workflows** | journal, leases and declared compensation — a run that fails midway compensates instead of pretending it didn't happen |
| **Connectors** | Stripe, AbacatePay, Asaas, Pagar.me — plus a read-only MCP server so a model can explain a balance without being able to move one |

<br/>

<p align="center">
  <i>"A guarantee is only a guarantee if you can point at the mechanism."</i><br/>
  <sub>If I can't name where it lives, it isn't real — it's a comment.</sub>
</p>

<p align="center">
  <sub>Open to conversations with people who operate money. If a difference between your ledger and your PSP keeps you up at night, I'd like to hear about it.</sub>
</p>
