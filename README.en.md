# Orbit Orden

## Web pilot 1.0

[Try in English](https://orbit-orden-dc.vercel.app/?lang=en) · [Demo en español](https://orbit-orden-dc.vercel.app/?lang=es) · [Open in the Orbi Suite service case](https://orbi-suite-dc.vercel.app/tools/orbit-orden/?lang=en)

Look up OT-0042 in North and South. Switch to Sales to see the access restriction. Sample records are public and roles are simulated in the web UI. Use the local MCP server to test real permissions.

Use fictional data. Each domain keeps its own results in the browser. To combine all six summaries and download the case as JSON, open the tool inside Orbi Suite.

Build with Node.js 22.23.4, `npm ci` and `npm run build:web`. Deploy only `dist-web/`. Run `npm test` to verify the rules. The guide below covers the full local installation.

<img src="docs/web-1-en.png" alt="Orbit Orden web pilot" width="340">

[![GitHub Actions](https://github.com/Deividc47/orbit-orden/actions/workflows/check.yml/badge.svg?branch=main)](https://github.com/Deividc47/orbit-orden/actions/workflows/check.yml) · [Español](README.md) · [Access matrix in Spanish](docs/permisos.md) · [Local results in Spanish](docs/aceptacion.md)

**Read-only MCP server for field service orders.** Its single tool checks company and user permissions before returning order status and the next scheduled visit.

**When is the next visit for OT-0042?** A technician at Norte sees a scheduled visit for March 15. At Sur, the same order number has no scheduled date. A technician asking for another person’s order receives the same response as for a missing order.

The tool `consultar_orden` runs over stdio. This pilot uses the official MCP Inspector with fictional service orders and simulated identities. It requires no model or API keys.

![Norte technician checking a scheduled visit in MCP Inspector](docs/inspector.png)

## Pilot results

| Synthetic test | Direct service | MCP client |
| --- | ---: | ---: |
| Exact status and date | 12/12 | 12/12 |
| Correct denials | 12/12 | 12/12 |
| False denials | 0 | 0 |

Both paths agreed on **24/24 cases**. The [evaluator](src/gate.mjs) also scored each path against a separate [answer key](eval/key.json) to catch mistakes shared by both paths.

### When both paths agree on the wrong answer

[Pull request #1](https://github.com/Deividc47/orbit-orden/pull/1) deliberately assigned the fictional order `OT-0112` to the wrong technician. Both paths still agreed on 24/24 cases, but they denied only 11 of the 12 requests that should have been refused. The [required check](https://github.com/Deividc47/orbit-orden/actions/runs/50692481194/job/156422678103) flagged `N10` and GitHub blocked the merge. The test PR was closed without changing the [passing baseline](https://github.com/Deividc47/orbit-orden/actions/runs/50692436756). Branch protection applies to administrators too.

## First request

Use Git, npm and Node.js 22.23.4. Initial setup may require network access.

```sh
git clone https://github.com/Deividc47/orbit-orden.git
cd orbit-orden
npm ci
npm run demo
```

Inspector launches `node server.mjs norte tecnico` and calls the tool with `{"codigo":"OT-0042"}`. Its single text block contains `{"estado":"programada","proximaFecha":"2027-03-15"}`.

## Inspector walkthrough

1. Run `npm run inspect`. Choose **Add Servers → Add manually**, ID `orbit-norte`, transport **stdio** and command `node`.
2. Enter `server.mjs`, `norte` and `tecnico` in **Arguments**, one per line. Use the absolute path to the script if running from a different directory. Click **Add** and switch the server on.
3. In **Tools**, select `consultar_orden`. Enter `OT-0042` in `codigo` and click **Execute Tool**. Try `42` to see a format error. Both `OT-0043` and `OT-9999` return “Orden no disponible” to prevent disclosing whether an order exists.
4. Disconnect Norte and repeat with `orbit-sur` and `sur` as the second argument. The same `OT-0042` is pending with a null date. Disconnect and stop Inspector with Ctrl+C.

## How access is enforced

The [installation profile](src/profile.mjs) binds each server process to one company and user. Norte runs this module alone, Sur enables multiple Orbit modules and Este disables order access before loading data. The [service](src/query.mjs) accepts only `codigo`. Coordinators can read local orders, technicians can read their assignments and sales staff have no access. [Protocol tests](tests/wire.test.mjs) inspect the original responses for unexpected fields before the client SDK can strip them.

## Reproduce the evaluation

```sh
npm test
npm run check
```

[GitHub Actions](.github/workflows/check.yml) evaluates the same [24 cases](eval/questions.json) and runs the test suite on pull requests targeting `main` and on updates to that branch. The summary in `runs/orden.json` contains counts, latency, startup times and API cost. Exit codes are 0 for success, 1 for a regression or disclosure and 2 for incomplete evidence.

## Scope

The launcher selects the company and user. A local operator can restart the process under another profile. Production authentication, live ERP data, writes and model quality are outside this pilot. Inspector provides the web interface. The server itself only communicates over standard input and output.
