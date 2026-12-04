import fs from "node:fs/promises";
import { fileURLToPath } from "node:url";
import {
  loadRun,
  mutateLedger,
  appendReview,
} from "./lib/wildlife-v2-store.mjs";
import {
  candidateGates,
  registration,
  nextAction,
} from "./lib/wildlife-v2-policy.mjs";
const root = fileURLToPath(new URL("../", import.meta.url)),
  command = process.argv[2] || "status";
if (command === "review") {
  const r = JSON.parse(await fs.readFile(process.argv[3], "utf8"));
  await appendReview(root, r);
} else if (command === "select") {
  await mutateLedger(root, async ({ contract, ledger }) => {
    const id = process.argv[3],
      reg = registration(ledger, id);
    if (
      !reg ||
      !Object.values(candidateGates(contract, ledger, id, "preview")).every(
        (x) => x === "pass",
      )
    )
      throw Error(
        "Cannot select: required preview gates, including human readability, have not passed",
      );
    ledger.selection = {
      candidateId: id,
      conceptId: reg.conceptId,
      at: new Date().toISOString(),
    };
  });
} else if (command !== "status" && command !== "settle")
  throw Error("Use status, review FILE, select CANDIDATE, or settle");
if (command === "settle") {
  await mutateLedger(root, async ({ contract, ledger }) => {
    const decision = nextAction(contract, ledger);
    ledger.status = decision;
    ledger.events.push({
      type: "decision",
      at: new Date().toISOString(),
      decision,
    });
  });
}
const { contract, ledger } = await loadRun(root);
const decision = nextAction(contract, ledger);
console.log(
  JSON.stringify(
    {
      status: ledger.status,
      nextAction: decision,
      captures: ledger.captures.map((x) => ({
        id: x.id,
        conceptId: x.conceptId,
        state: x.state,
      })),
      candidates: (ledger.candidates || []).map((x) => ({
        id: x.id,
        gates: candidateGates(contract, ledger, x.id, x.artifacts[0].kind),
      })),
    },
    null,
    2,
  ),
);
