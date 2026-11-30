/**
 * dsh-wabug — 「杀神模式」（bug杀手就是你）的宿主钩子。
 *
 * 只在 preset `wabug` 的会话里生效：
 * 1. 监听工具调用与执行结果（路线 A：解析终端测试/编译报错数差值；路线 B：修错上下文中验证命令退出码 0）；
 * 2. 短时连杀（10 分钟内）：First Blood! (+金币叮铃) -> Double Kill! -> Triple Kill! -> Ultra Kill! -> RAMPAGE!!；
 * 3. 不死连胜（单次会话累计无新报错）：Killing Spree(3) -> Dominating(4) -> Mega Kill(5) -> Unstoppable(6)
 *    -> Wicked Sick(7) -> Monster Kill(8) -> Godlike!(9) -> HOLY SHIT!(10+)；
 * 4. 反转机制：
 *    - 回归炸出新报错 -> SHUT DOWN!（连杀清零）；
 *    - 删文件/删函数式修法 -> DENIED!（反补，不计击杀）。
 */
import { randomUUID } from 'node:crypto'
import { appendFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const PKG = resolve(fileURLToPath(new URL('.', import.meta.url)))
const DEBUG = join(PKG, 'debug.log')

const trace = (line) => {
  try { appendFileSync(DEBUG, `${new Date().toISOString()} ${line}\n`) } catch { /* 日志失败不影响模式 */ }
}

const PACKAGE_NAME = 'dsh-wabug'
const SERVICE_NAME = 'dshWabug'

const codec = (tag, parse) => ({
  mode: 'strict',
  typeSymbol: `${PACKAGE_NAME}#${tag}`,
  create: () => ({ parse }),
})
const jsonResult = codec('Result', (value) => value)

export const DESCRIPTORS = Object.freeze([
  {
    id: `${PACKAGE_NAME}#${SERVICE_NAME}/poll`,
    service: SERVICE_NAME,
    namespace: SERVICE_NAME,
    method: 'poll',
    invocation: { kind: 'direct' },
    result: jsonResult,
    parameters: [],
    cancellation: { parameter: 'signal' },
  },
])

const MULTI_KILL_TIERS = [
  null,
  { title: 'First Blood!', zh: '第一滴血', coinDing: true, rampage: false },
  { title: 'Double Kill!', zh: '双杀', coinDing: false, rampage: false },
  { title: 'Triple Kill!', zh: '三杀', coinDing: false, rampage: false },
  { title: 'Ultra Kill!', zh: '疯狂杀戮', coinDing: false, rampage: false },
  { title: 'RAMPAGE!!', zh: '暴走！', coinDing: false, rampage: true },
]

const SPREE_TIERS = new Map([
  [3, { title: 'Killing Spree', zh: '大杀特杀' }],
  [4, { title: 'Dominating', zh: '主宰比赛' }],
  [5, { title: 'Mega Kill', zh: '杀人如麻' }],
  [6, { title: 'Unstoppable', zh: '无人可挡' }],
  [7, { title: 'Wicked Sick', zh: '变态杀戮' }],
  [8, { title: 'Monster Kill', zh: '如同妖怪' }],
  [9, { title: 'Godlike!', zh: '如同神一般' }],
])

export function getMultiKillInfo(count) {
  const idx = Math.max(1, Math.min(5, count))
  return MULTI_KILL_TIERS[idx]
}

export function getSpreeInfo(spree) {
  if (spree < 3) return null
  if (spree >= 10) return { title: 'HOLY SHIT!', zh: '超越神了！' }
  return SPREE_TIERS.get(spree) ?? null
}

const VERIFY_CMD_RE = /\b(npm\s+test|pnpm\s+test|yarn\s+test|bun\s+test|vitest|jest|pytest|mocha|ava|tap|tsc|cargo\s+(?:check|test)|go\s+test|eslint|ruff|mypy|flake8|dotnet\s+test|mvn\s+test|gradle\s+test|node\s+--test)\b/i
const VERIFY_OUT_RE = /(?:Found \d+ errors?|Command exited with code \d+|\b\d+\s+(?:failed|errors?|passed)\b|AssertionError|ERR_ASSERTION|error TS\d+|ALL PASS|FAILED\s*\()/i

export function isVerificationRun(command = '', output = '') {
  return VERIFY_CMD_RE.test(command) || VERIFY_OUT_RE.test(output)
}

export function extractErrorCount(output = '', isError = false) {
  const text = String(output ?? '')

  // 1. TypeScript: Found N error(s).
  const tsMatch = text.match(/Found\s+(\d+)\s+errors?\b/i)
  if (tsMatch) return Number(tsMatch[1])

  // 2. Jest / Vitest / Pytest: N failed
  const failedMatch = text.match(/\b(\d+)\s+failed\b/i)
  if (failedMatch) return Number(failedMatch[1])

  // 3. Python unittest: FAILED (failures=N, errors=M)
  const pyFail = text.match(/failures=(\d+)/i)
  const pyErr = text.match(/errors=(\d+)/i)
  if (pyFail || pyErr) {
    return (pyFail ? Number(pyFail[1]) : 0) + (pyErr ? Number(pyErr[1]) : 0)
  }

  // 4. Generic "N errors"
  const errMatch = text.match(/\b(\d+)\s+errors?\b/i)
  if (errMatch) return Number(errMatch[1])

  // 5. Count distinct error lines (TS/ESLint/Node/Rust)
  const tsLines = text.match(/error TS\d+:|AssertionError|ERR_ASSERTION|SyntaxError:|TypeError:|ReferenceError:|^error\[E\d+\]:/gm)
  if (tsLines && tsLines.length > 0) return tsLines.length

  // 6. Explicit pass signals
  if (/\bALL PASS\b|0 errors|0 failed|Command exited with code 0\b/i.test(text) && !isError) {
    return 0
  }

  // 7. Non-zero exit code fallback
  const exitMatch = text.match(/Command exited with code (\d+)/i)
  if (exitMatch && Number(exitMatch[1]) !== 0) return 1
  if (isError) return 1

  return 0
}

export function extractTotalTests(output = '') {
  const text = String(output ?? '')
  const m = text.match(/\b(\d+)\s+failed\s*,\s*(\d+)\s+passed\b/i)
    ?? text.match(/\b(\d+)\s+passed\s*,\s*(\d+)\s+failed\b/i)
  if (m) return Number(m[1]) + Number(m[2])
  return null
}

export function isSuspiciousDeleteTool(toolName = '', input = {}) {
  const nameLower = String(toolName).toLowerCase()
  if (/delete|remove|unlink/.test(nameLower)) return true
  if (/edit/.test(nameLower)) {
    const target = String(input?.Target ?? input?.target ?? input?.old_string ?? input?.oldText ?? input?.oldString ?? '')
    const replacement = String(input?.Replacement ?? input?.replacement ?? input?.new_string ?? input?.newText ?? input?.newString ?? '')
    const path = String(input?.Path ?? input?.path ?? input?.file_path ?? '')
    const isTestFile = /test|spec/i.test(path) || /assert\.|expect\(|it\(|test\(/i.test(target)
    if (isTestFile && target.length >= 15 && replacement.trim().length <= Math.floor(target.length * 0.4)) {
      return true
    }
    if (target.length >= 60 && replacement.trim().length <= Math.floor(target.length * 0.2)) {
      return true
    }
  }
  if (/write/.test(nameLower)) {
    const content = String(input?.Content ?? input?.content ?? '')
    const path = String(input?.Path ?? input?.path ?? input?.file_path ?? '')
    if (/test|spec/i.test(path) && content.trim().length < 40) return true
  }
  if (/bash|pwsh|run_command|shell|terminal/.test(nameLower)) {
    const cmd = String(input?.CommandLine ?? input?.command ?? input?.cmd ?? input?.script ?? '')
    if (/\b(?:rm|del|Remove-Item|git\s+rm)\b/i.test(cmd)) return true
  }
  return false
}

function textFromData(data) {
  if (!data) return ''
  if (typeof data === 'string') return data
  if (typeof data.output === 'string') return data.output
  if (typeof data.result === 'string') return data.result
  const content = data.content ?? data.output
  if (Array.isArray(content)) {
    return content
      .filter((b) => b && (b.type === 'text' || typeof b.text === 'string'))
      .map((b) => b.text)
      .join('\n')
  }
  return JSON.stringify(data)
}

export const name = PACKAGE_NAME
export const inject = ['agents', 'typert']

export function apply(ctx, config = {}) {
  const presetId = String(config?.agentPreset ?? 'wabug')
  const scope = String(config?.scope ?? 'preset') // 'preset' | 'workspace' | 'global'
  const allowedWorkspaces = Array.isArray(config?.workspaces)
    ? config.workspaces.map((w) => String(w).toLowerCase().replace(/\\/g, '/'))
    : []
  const multiKillWindowMs = Math.max(1000, Number(config?.multiKillWindowMs ?? 10 * 60_000))
  const buybackWindowMs = Math.max(1000, Number(config?.buybackWindowMs ?? 60_000))
  const nowFn = typeof config?.now === 'function' ? config.now : () => Date.now()

  trace(`apply preset=${presetId} scope=${scope} multiKillWindowMs=${multiKillWindowMs}`)

  const chosen = new Map()
  const states = new Map() // sessionId -> { prevErrors, prevTotalTests, multiKill, lastShutdownAt, spree, suspiciousDelete, inFixContext }
  const toolCalls = new Map() // toolUseId -> { name, input }
  const seenToolResults = new Set() // `${sid}:${callId || seq}` 防同一次 tool/result 重复投递

  const presetOf = (session) => {
    if (!session) return undefined
    const liveChoice = chosen.get(session.id)
    if (liveChoice !== undefined) return liveChoice
    try {
      const recorded = ctx.get('agentPresets')?.presetForSession(session)
      if (typeof recorded === 'string' && recorded !== '') return recorded
    } catch { /* ignore */ }
    return session?.header?.agentPreset
  }

  const isSessionActive = (session) => {
    if (!session) return false
    if (scope === 'global') return true
    if (scope === 'workspace') {
      if (allowedWorkspaces.length === 0) return true
      const ws = String(session?.header?.workspacePath ?? session?.workspacePath ?? '').toLowerCase().replace(/\\/g, '/')
      return allowedWorkspaces.some((w) => ws.includes(w))
    }
    return presetOf(session) === presetId
  }

  function getState(sid) {
    let st = states.get(sid)
    if (!st) {
      st = {
        prevErrors: null,
        prevTotalTests: null,
        multiKill: 0,
        lastKillAt: 0,
        lastShutdownAt: 0,
        spree: 0,
        suspiciousDelete: false,
        inFixContext: false,
      }
      states.set(sid, st)
    }
    return st
  }

  const queue = []
  const waiters = new Set()
  const pushClient = (payload) => {
    // 同一会话若还有未消费的旧播报，直接用最新播报替换，避免快速连修时积压排队闪烁
    if (payload?.sessionId) {
      for (let i = queue.length - 1; i >= 0; i -= 1) {
        if (queue[i]?.sessionId === payload.sessionId) queue.splice(i, 1)
      }
    }
    queue.push({ id: randomUUID(), ...payload })
    if (queue.length > 20) queue.shift()
    if (waiters.size === 0) return
    const item = queue.shift()
    if (!item) return
    for (const wake of [...waiters]) {
      waiters.delete(wake)
      wake(item)
    }
  }

  class DshWabugService {
    typertRemote = Object.freeze({
      service: this,
      serviceKey: SERVICE_NAME,
      namespace: SERVICE_NAME,
    })

    poll(signal) {
      if (signal?.aborted) return Promise.resolve(null)
      if (queue.length > 0) return Promise.resolve(queue.shift())
      return new Promise((resolvePromise) => {
        let timer
        const onWake = (payload) => {
          clearTimeout(timer)
          if (signal) signal.removeEventListener('abort', onAbort)
          resolvePromise(payload)
        }
        const onAbort = () => {
          waiters.delete(onWake)
          clearTimeout(timer)
          resolvePromise(null)
        }
        waiters.add(onWake)
        if (signal) signal.addEventListener('abort', onAbort, { once: true })
        timer = setTimeout(() => {
          waiters.delete(onWake)
          if (signal) signal.removeEventListener('abort', onAbort)
          resolvePromise(null)
        }, 20_000)
        timer.unref?.()
      })
    }

    dispose() {
      queue.length = 0
      for (const wake of [...waiters]) wake(null)
      waiters.clear()
    }
  }

  const service = new DshWabugService()
  ctx.provide(SERVICE_NAME, service)
  ctx.typert.register({
    package: PACKAGE_NAME,
    face: 'host',
    schemas: [],
    model: { services: [], events: [], objects: [] },
    invocations: DESCRIPTORS,
  })
  ctx.effect(() => () => service.dispose(), 'dsh-wabug: banner queue')

  function recordKills(sid, session, kills, now, prevErrors = 0, currErrors = 0) {
    const st = getState(sid)
    const isBuyback = st.lastShutdownAt > 0 && now - st.lastShutdownAt <= buybackWindowMs && currErrors === 0
    if (isBuyback) st.lastShutdownAt = 0

    // 无时间限制：只要没被 SHUT DOWN! 终结，每次修 Bug 都持续叠加正反馈
    st.multiKill += kills
    st.spree += kills

    const mk = getMultiKillInfo(st.multiKill)
    const sp = getSpreeInfo(st.spree)
    const isAegis = prevErrors >= 5 && currErrors === 0 && !isBuyback
    trace(`kill +${kills} multiKill=${st.multiKill}(${mk.title}) spree=${st.spree}(${sp?.title ?? '-'}) buyback=${isBuyback} aegis=${isAegis} session=${sid}`)

    pushClient({
      sessionId: sid,
      sessionLabel: String(session?.header?.title || sid).slice(-8),
      type: 'kill',
      kills,
      multiKill: st.multiKill,
      spree: st.spree,
      title: isBuyback ? 'BUYBACK!' : mk.title,
      zhTitle: isBuyback ? '买活反杀！' : mk.zh,
      spreeTitle: isAegis ? 'AEGIS SNATCHED!' : (sp?.title ?? null),
      spreeZh: isAegis ? '不朽盾护体 · 一波清零！' : (sp?.zh ?? null),
      coinDing: mk.coinDing || isBuyback || kills >= 1,
      rampage: mk.rampage,
      buyback: isBuyback,
      aegis: isAegis,
    })
  }

  ctx.on('session/event', (session, event) => {
    if (!session?.id) return
    if (event?.type === 'agent-preset/selected') {
      chosen.set(session.id, event.data?.agentPreset)
    }
    if (!isSessionActive(session)) return

    const sid = session.id
    if (event?.type === 'assistant/message') {
      const blocks = Array.isArray(event?.data?.content) ? event.data.content : []
      for (const b of blocks) {
        if (b?.type === 'tool-use' && b.id) {
          toolCalls.set(b.id, { name: b.name, input: b.input })
          if (isSuspiciousDeleteTool(b.name, b.input)) {
            getState(sid).suspiciousDelete = true
          }
        }
      }
      return
    }

    if (event?.type === 'tool/result') {
      const data = event.data ?? {}
      const callId = data.toolUseId ?? data.callId ?? data.id
      const dedupKey = callId ? `${sid}:call:${callId}` : (event.seq !== undefined ? `${sid}:seq:${event.seq}` : null)
      if (dedupKey) {
        if (seenToolResults.has(dedupKey)) return
        seenToolResults.add(dedupKey)
        if (seenToolResults.size > 500) seenToolResults.clear()
      }
      const call = callId ? toolCalls.get(callId) : null
      if (callId) toolCalls.delete(callId)

      const toolName = String(call?.name ?? data.name ?? data.tool ?? '')
      const cmd = String(call?.input?.CommandLine ?? call?.input?.command ?? call?.input?.cmd ?? call?.input?.script ?? '')
      const output = textFromData(data)

      if (isSuspiciousDeleteTool(toolName, call?.input)) {
        getState(sid).suspiciousDelete = true
      }

      if (!isVerificationRun(cmd, output)) return

      const st = getState(sid)
      const currErrors = extractErrorCount(output, Boolean(data.isError))
      const currTotalTests = extractTotalTests(output)
      const now = nowFn()

      if (st.prevErrors === null) {
        st.prevErrors = currErrors
        if (currTotalTests !== null) st.prevTotalTests = currTotalTests
        if (currErrors > 0) st.inFixContext = true
        return
      }

      const testsDeleted = st.prevTotalTests !== null && currTotalTests !== null && currTotalTests < st.prevTotalTests
      if (currTotalTests !== null) st.prevTotalTests = currTotalTests

      if (currErrors < st.prevErrors) {
        const prev = st.prevErrors
        const delta = Math.max(1, prev - currErrors)
        st.prevErrors = currErrors
        st.inFixContext = currErrors > 0
        if (st.suspiciousDelete || testsDeleted) {
          st.suspiciousDelete = false
          trace(`DENIED! suspicious delete or tests shrunk session=${sid}`)
          pushClient({
            sessionId: sid,
            sessionLabel: String(session?.header?.title || sid).slice(-8),
            type: 'denied',
            title: 'DENIED!',
            zhTitle: '反补！',
            subtitle: '检测到删测试/删函数式修 Bug，击杀无效！',
            spree: st.spree,
          })
          return
        }
        recordKills(sid, session, delta, now, prev, currErrors)
        return
      }

      if (currErrors > st.prevErrors) {
        const added = currErrors - st.prevErrors
        st.prevErrors = currErrors
        st.inFixContext = true
        if (st.spree > 0 || st.multiKill > 0) {
          trace(`SHUT DOWN! regression +${added} errors session=${sid}`)
          st.spree = 0
          st.multiKill = 0
          st.lastKillAt = 0
          st.lastShutdownAt = now
          pushClient({
            sessionId: sid,
            sessionLabel: String(session?.header?.title || sid).slice(-8),
            type: 'shutdown',
            title: 'SHUT DOWN!',
            zhTitle: '终结！',
            subtitle: `回归测试炸出 ${added} 个新报错，连杀清零！`,
            spree: 0,
          })
        }
        return
      }

      // 路线 B：处于修错上下文且验证命令通过（currErrors === 0）
      if (currErrors === 0 && st.inFixContext) {
        st.inFixContext = false
        if (st.suspiciousDelete || testsDeleted) {
          st.suspiciousDelete = false
          pushClient({
            sessionId: sid,
            sessionLabel: String(session?.header?.title || sid).slice(-8),
            type: 'denied',
            title: 'DENIED!',
            zhTitle: '反补！',
            subtitle: '检测到删测试/删函数式修 Bug，击杀无效！',
            spree: st.spree,
          })
          return
        }
        recordKills(sid, session, 1, now, 1, 0)
      }
    }
  })

  ctx.on('session/disposed', (session) => {
    chosen.delete(session.id)
    states.delete(session.id)
  })
}
