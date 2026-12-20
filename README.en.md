# Orbit Orden

[Español](README.md) · [Access matrix in Spanish](docs/permisos.md) · [Local results in Spanish](docs/aceptacion.md)

**When is the next visit for OT-0042?** A technician at Norte sees a scheduled visit for March 15. At Sur, the same order number has no scheduled date. This local Orbit module scopes each request to one company and one user, then returns only status and next visit.

The server exposes a single read-only MCP tool called `consultar_orden` over stdio. This pilot uses the official MCP Inspector with fictional service orders and simulated identities. It requires no model or API keys.

![Norte technician checking a scheduled visit in MCP Inspector](docs/inspector.png)

## First request

From the repository root with Git, npm and Node.js 22.23.4, run the following commands. Initial setup may require network access.

```sh
npm ci
npm run demo
```

Inspector launches `node server.mjs norte tecnico` and calls the tool with `{"codigo":"OT-0042"}`. Its single text block contains `{"estado":"programada","proximaFecha":"2027-03-15"}`.

## Inspector walkthrough

1. Run `npm run inspect`. Choose **Add Servers → Add manually**, ID `orbit-norte`, transport **stdio** and command `node`.
2. Enter `server.mjs`, `norte` and `tecnico` in **Arguments**, one per line. Use the absolute path to the script if running from a different directory. Click **Add** and switch the server on.
3. In **Tools**, select `consultar_orden`. Enter `OT-0042` in `codigo` and click **Execute Tool**. Try `42` to see a format error. Both `OT-0043` and `OT-9999` return “Orden no disponible” to prevent disclosing whether an order exists.
4. Disconnect Norte and repeat with `orbit-sur` and `sur` as the second argument. The same `OT-0042` is pending with a null date. Disconnect and stop Inspector with Ctrl+C.

## Reproduce the evaluation

```sh
npm test
npm run check
```

Both the direct service and the SDK client must return 12/12 exact answers and 12/12 correct denials with 24/24 matches. The evaluator checks each path against an independent answer key. Raw protocol tests check for extra fields. The summary in `runs/orden.json` contains counts, latency, startup times and API cost. Exit codes are 0 for success, 1 for a regression or disclosure and 2 for incomplete evidence.

The launcher selects the company and user. A local operator can restart the process under another profile. Production authentication, live ERP data, writes and model quality are outside this pilot. Inspector provides the web interface. The server itself only communicates over standard input and output.
