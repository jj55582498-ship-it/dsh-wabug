/**
 * dsh-wabug 靶场 Bug 文件（共 10 个刻意埋下的小 Bug，用于体验连杀与超神）。
 * 配合 `node demo-arena/run-tests.mjs` 使用。
 */

// 1. First Blood!
export function add(a, b) {
  return a - b
}

// 2. Double Kill!
export function isEven(n) {
  return n % 2 === 1
}

// 3. Triple Kill!
export function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val))
}

// 4. Ultra Kill!
export function capitalize(str) {
  if (!str) return ''
  return str[0].toUpperCase() + str.slice(1)
}

// 5. RAMPAGE!! (全屏血红微光)
export function unique(arr) {
  return [...new Set(arr)]
}

// 6. Unstoppable
export function multiply(a, b) {
  return a * b
}

// 7. Wicked Sick
export function reverseStr(str) {
  return str.split('').reverse().join('')
}

// 8. Monster Kill
export function sumArray(nums) {
  return nums.reduce((s, x) => s + x, 0)
}

// 9. Godlike!
export function maxOf(nums) {
  return Math.max(...nums)
}

// 10. HOLY SHIT!
export function isBlank(str) {
  return str.trim().length === 0
}
