import assert from "node:assert/strict";
import test from "node:test";
import { CLIENT_ERROR, publicErrorMessage } from "./http.ts";

test("une erreur SQL ou UUID ne fuit pas vers le client", () => {
  assert.equal(publicErrorMessage(new Error('invalid input syntax for type uuid: "nope"')), CLIENT_ERROR);
  assert.equal(publicErrorMessage(new Error("22P02: invalid input syntax")), CLIENT_ERROR);
  assert.equal(publicErrorMessage(new Error("postgres: relation orders does not exist")), CLIENT_ERROR);
  assert.equal(publicErrorMessage(new Error("Commande introuvable.")), "Commande introuvable.");
});
