import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
const source=readFileSync("data.js","utf8");
const ctx=vm.createContext({console});
const verbs=vm.runInContext(source+"\nVERBS",ctx);
const blocks=[...new Set(verbs.map(v=>v.block))];
assert.equal(verbs.length,128,"Deben existir 128 verbos");
assert.equal(blocks.length,17,"Deben existir 17 bloques");
assert.deepEqual([...new Set(verbs.map(v=>v.id))].length,128,"Cada id debe ser único");
for(const v of verbs){
 assert.ok(v.base && v.past && v.part && v.meaning && v.block,"Fila incompleta");
 assert.equal(typeof v.id,"number");
}
const get=base=>verbs.find(v=>v.base===base);
assert.equal(get("Fly").past,"flew");
assert.equal(get("Fly").part,"flown");
assert.equal(get("Fit").past,"fit");
assert.equal(get("Shoot").meaning,"disparar/filmar");
assert.equal(get("Lie (in bed)").part,"lain");
assert.equal(get("Lie (to not tell the truth)").past,"lied");
assert.equal(get("May").part,"-");
assert.equal(get("Bear").part,"borne","Soportar/aguantar se conjuga bear-bore-borne");
console.log("✔ 128 verbos, 17 bloques y datos clave verificados");