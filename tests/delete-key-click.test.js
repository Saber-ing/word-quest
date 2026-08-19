const assert = require("node:assert/strict")
const fs = require("node:fs")
const path = require("node:path")
const vm = require("node:vm")

const scriptPath = path.join(__dirname, "..", "script.js")
const source = fs.readFileSync(scriptPath, "utf8")
const match = source.match(
  /function handleMouseClick\(e\) \{[\s\S]*?\n\}\r?\n\r?\nfunction handleKeyPress/
)

assert.ok(match, "Could not locate handleMouseClick in script.js")

const handlerSource = match[0].replace(
  /\r?\n\r?\nfunction handleKeyPress$/,
  ""
)

let deleteCalls = 0
const deleteButton = {
  matches(selector) {
    return selector === "[data-delete]"
  },
  closest(selector) {
    return selector === "[data-delete]" ? this : null
  },
}
const svgPath = {
  matches() {
    return false
  },
  closest(selector) {
    return selector === "[data-delete]" ? deleteButton : null
  },
}

vm.runInNewContext(`${handlerSource}\nhandleMouseClick(event)`, {
  event: { target: svgPath },
  pressKey() {},
  submitGuess() {},
  deleteKey() {
    deleteCalls++
  },
})

assert.equal(
  deleteCalls,
  1,
  "Clicking the delete icon should delete exactly one letter"
)

console.log("delete icon click regression: passed")
