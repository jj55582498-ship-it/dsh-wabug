export function add(a, b) {
  return a + b
}

export function isEven(n) {
  return n % 2 === 0
}

export function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val))
}

export function capitalize(str) {
  if (!str) return ''
  return str[0].toUpperCase() + str.slice(1)
}

export function unique(arr) {
  return [...new Set(arr)]
}

export function multiply(a, b) {
  return a * b
}

export function reverseStr(str) {
  return str.split('').reverse().join('')
}

export function sumArray(nums) {
  return nums.reduce((s, x) => s + x, 0)
}

export function maxOf(nums) {
  return Math.max(...nums)
}

export function isBlank(str) {
  return str.trim().length === 0
}
