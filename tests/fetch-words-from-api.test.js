const assert = require("node:assert/strict")
const fs = require("node:fs")
const path = require("node:path")
const vm = require("node:vm")

const scriptPath = path.join(__dirname, "..", "script.js")
const source = fs.readFileSync(scriptPath, "utf8")
const match = source.match(
  /async function fetchWordsFromApi\(\) \{[\s\S]*?\n\}(?=\r?\n)/ 
)

assert.ok(match, "fetchWordsFromApi should exist in script.js")
const functionSource = match[0]

// ---- mock: 每个首字母返回一些词 ----
const mockByLetter = {
  a: [
    { word: "apple", score: 100, tags: ["f:5.5"] },
    { word: "adobe", score: 90, tags: ["f:4.0"] },
  ],
  b: [
    { word: "brave", score: 80, tags: ["f:4.5"] },
    { word: "bench", score: 70, tags: ["f:3.5"] },
    { word: "brick", score: 60, tags: ["f:3.0"] },
  ],
  c: [
    { word: "candy", score: 50, tags: ["f:3.8"] },
    { word: "crisp", score: 40, tags: ["f:2.0"] },
    { word: "clown", score: 30, tags: ["f:2.5"] },
  ],
}

const letters = "abcdefghijklmnopqrstuvwxyz"
const requestedUrls = []
let jsonCalled = 0

const context = {
  fetch: async url => {
    requestedUrls.push(url)
    const letter = new URL(url).searchParams.get("sp")[0]
    const data = mockByLetter[letter] || []
    return {
      ok: true,
      async json() {
        jsonCalled++
        return data
      },
    }
  },
  console,
}

vm.runInNewContext(`${functionSource}\nresult = fetchWordsFromApi()`, context)

context.result.then(result => {
  // 1. 请求了 26 个不同的首字母 URL
  const spLetters = requestedUrls.map(url => new URL(url).searchParams.get("sp")[0])
  assert.equal(new Set(spLetters).size, 26, "should request all 26 letters")
  assert.ok(
    requestedUrls.every(url => url.startsWith("https://api.datamuse.com/words?")),
    "all requests should target api.datamuse.com"
  )
  assert.ok(
    requestedUrls.every(url => new URL(url).searchParams.get("max") === "1000"),
    "each request should ask for up to 1000 words"
  )

  // 2. 返回 easy/medium/hard 三组
  for (const key of ["easy", "medium", "hard"]) {
    assert.ok(Array.isArray(result[key]), `${key} should be an array`)
    assert.ok(result[key].length > 0, `${key} should not be empty`)
  }

  // 3. 所有词都是 5 字母纯字母
  const all = [...result.easy, ...result.medium, ...result.hard]
  assert.ok(
    all.every(item => /^[a-z]{5}$/.test(item.word)),
    "every returned word must be a lowercase 5-letter word"
  )

  // 4. 去重后数量 = mock 词总数（无遗漏无重复）
  const uniqueWords = new Set(all.map(item => item.word))
  const expectedWords = new Set(Object.values(mockByLetter).flat().map(item => item.word))
  assert.equal(uniqueWords.size, expectedWords.size, "no words lost or duplicated")

  // 5. 每个词带 frequency 数值
  assert.ok(
    all.every(item => typeof item.frequency === "number" && item.frequency >= 0),
    "every word should carry a numeric frequency"
  )

  console.log("fetch words from api regression: passed")
  console.log("  easy:", result.easy.map(i => i.word).join(", "))
  console.log("  medium:", result.medium.map(i => i.word).join(", "))
  console.log("  hard:", result.hard.map(i => i.word).join(", "))
})
