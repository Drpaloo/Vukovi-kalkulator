// Pomoćne funkcije za testove: učitavaju calc.js u izolovan vm kontekst bez pregledača.
const vm = require("node:vm");
const fs = require("node:fs");
const path = require("node:path");

function napravi() {
  const ctx = vm.createContext({});
  // lažni elementi koje formule čitaju; calc.js ih ne dira pri učitavanju
  vm.runInContext(
    `var firmMan={value:""},woodIn={value:""},poolIn={value:""},bp={value:""},ct={value:""},ctCap={value:""},
     mine={checked:true},
     document={getElementById:()=>null,querySelector:()=>null},
     performance={now:()=>0},
     fmt=(x)=>String(x);`,
    ctx
  );
  const kod = fs.readFileSync(path.join(__dirname, "..", "calc.js"), "utf8");
  vm.runInContext(kod, ctx, { filename: "calc.js" });
  return ctx;
}

// top-level let/const nisu svojstva konteksta, pa se dodeljuju iz samog konteksta
function postavi(ctx, ime, vrednost) {
  ctx.__v = vrednost;
  vm.runInContext(ime + "=__v", ctx);
}

function izracunaj(ctx, izraz, ulazi = {}) {
  for (const [k, v] of Object.entries(ulazi)) ctx[k] = v;
  return vm.runInContext(izraz, ctx);
}

module.exports = { napravi, postavi, izracunaj };
