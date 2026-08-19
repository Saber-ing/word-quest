const assert = require("node:assert/strict")
const fs = require("node:fs")
const path = require("node:path")
const vm = require("node:vm")

const scriptPath = path.join(__dirname, "..", "script.js")
const source = fs.readFileSync(scriptPath, "utf8")
const match = source.match(
  /async function loadWordLevels\(\) \{[\s\S]*?\n\}(?=\r?\nfunction getRandomWord)/
)

assert.ok(match, "loadWordLevels should exist before getRandomWord")

const functionSource = match[0]

const expected = {
  easy: ["about"],
  medium: ["slope"],
  hard: ["fjord"],
}
let requestedUrl = null

const context = {
  fetch: async url => {
    requestedUrl = url
    return {
      ok: true,
      async json() {
        return expected
      },
    }
  },
}

vm.runInNewContext(`${functionSource}\nresult = loadWordLevels()`, context)

context.result.then(result => {
  assert.equal(requestedUrl, "./wordLevels.json")
  assert.deepEqual(JSON.parse(JSON.stringify(result)), expected)
  console.log("word level fetch regression: passed")
})
