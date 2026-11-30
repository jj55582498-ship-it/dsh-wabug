/**
 * dsh-wabug 靶场 Bug 文件（共 10 个刻意埋下的小 Bug，用于体验连杀与超神）。
 * 配合 `node demo-arena/run-tests.mjs` 使用。
 */

// 1. First Blood!
export function add(a, b) {
  return a - b // BUG: 应该返回 a + b
}

// 2. Double Kill!
export function isEven(n) {
  return n % 2 === 1 // BUG: 应该判断 n % 2 === 0
}

// 3. Triple Kill!
export function clamp(val, min, max) {
  return Math.max(max, Math.min(min, val)) // BUG: min 和 max 写反了
}

// 4. Ultra Kill!
export function capitalize(str) {
  if (!str) return ''
  return str[0].toUpperCase() // BUG: 漏了 + str.slice(1)
}

// 5. RAMPAGE!! (全屏血红微光)
export function unique(arr) {
  return arr // BUG: 应该返回 [...new Set(arr)]
}

// 6. Unstoppable
export function multiply(a, b) {
  return a + b // BUG: 应该返回 a * b
}

// 7. Wicked Sick
export function reverseStr(str) {
  return str // BUG: 应该返回 str.split('').reverse().join('')
}

// 8. Monster Kill
export function sumArray(nums) {
  return nums.length // BUG: 应该返回 nums.reduce((s, x) => s + x, 0)
}

// 9. Godlike!
export function maxOf(nums) {
  return Math.min(...nums) // BUG: 应该返回 Math.max(...nums)
}

// 10. HOLY SHIT!
export function isBlank(str) {
  return str.length > 0 // BUG: 应该判断 str.trim().length === 0
}
