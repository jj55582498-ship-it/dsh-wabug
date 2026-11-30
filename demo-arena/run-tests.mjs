import assert from 'node:assert/strict'
import {
  add,
  capitalize,
  clamp,
  isBlank,
  isEven,
  maxOf,
  multiply,
  reverseStr,
  sumArray,
  unique,
} from './bugs.js'

const cases = [
  ['1. add(2, 3) === 5', () => assert.equal(add(2, 3), 5)],
  ['2. isEven(4) === true', () => assert.equal(isEven(4), true)],
  ['3. clamp(-3, 0, 5) === 0', () => assert.equal(clamp(-3, 0, 5), 0)],
  ['4. capitalize("hello") === "Hello"', () => assert.equal(capitalize('hello'), 'Hello')],
  ['5. unique([1,1,2]) === [1,2]', () => assert.deepEqual(unique([1, 1, 2]), [1, 2])],
  ['6. multiply(3, 4) === 12', () => assert.equal(multiply(3, 4), 12)],
  ['7. reverseStr("abc") === "cba"', () => assert.equal(reverseStr('abc'), 'cba')],
  ['8. sumArray([1,2,3]) === 6', () => assert.equal(sumArray([1, 2, 3]), 6)],
  ['9. maxOf([1,9,3]) === 9', () => assert.equal(maxOf([1, 9, 3]), 9)],
  ['10. isBlank("abc") === false', () => assert.equal(isBlank('abc'), false)],
]

let failed = 0
let passed = 0
for (const [label, fn] of cases) {
  try {
    fn()
    passed += 1
    console.log(`PASS ${label}`)
  } catch (err) {
    failed += 1
    console.log(`FAIL ${label}: ${err.message}`)
  }
}

console.log(`Tests: ${failed} failed, ${passed} passed`)
if (failed > 0) {
  process.exitCode = 1
} else {
  console.log('ALL PASS')
}
