# dsh-wabug

**杀神模式**：`bug杀手就是你`

把每一次修 Bug 变成高燃 MOBA 连杀播报！

## 核心机制
1. **双轨连杀系统**
   - **短时连杀（10 分钟窗口）**：`First Blood!`（附带清脆「叮铃~」金币补刀音效）→ `Double Kill!` → `Triple Kill!` → `Ultra Kill!` → `RAMPAGE!!`（全屏血红边框闪烁微光）。
   - **不死连胜（单会话累计无新报错）**：3 连杀 `Killing Spree` → `Dominating` → `Mega Kill` → `Unstoppable` → `Wicked Sick` → `Monster Kill` → 9 连杀 `Godlike!` → 10 连杀 `HOLY SHIT!`。
2. **DSH 专属灵魂反转**
   - **回归炸新错**：报错数反升时触发沉闷 `SHUT DOWN!`（终结！），连杀清零。
   - **删库跑路式修法**：检测到直接删除报错函数或测试文件使报错归零时，触发 `DENIED!`（反补！），不计入击杀。
3. **无版权风险原声音效**
   - 所有音效（金币叮铃、暴走和弦、终结低音、反补蜂鸣）均由浏览器 Web Audio API 实时合成，人声播报使用系统内置 TTS（`speechSynthesis`），不使用任何第三方游戏版权音频。

## 靶场试玩指南（`demo-arena/`）
插件内置了一个开箱即用的 10-Bug 靶场，方便你直接体验所有连杀、超神与反转效果：

1. **切换到「杀神模式」**并打开工作区。
2. **建立基准报错**：让 AI 运行一次靶场测试：
   ```bash
   node demo-arena/run-tests.mjs
   ```
   此时会输出 `Tests: 10 failed, 0 passed`（插件记录初始报错数 = 10）。
3. **体验连杀与超神（`First Blood!` → `RAMPAGE!!` → `Godlike!` → `HOLY SHIT!`）**：
   - 让 AI 每次修复 [demo-arena/bugs.js](demo-arena/bugs.js) 里的 1 个 Bug 并重跑 `node demo-arena/run-tests.mjs`：
     - 修第 1 个 → `First Blood!`（金币叮铃）
     - 修第 2 个 → `Double Kill!`
     - 修第 3 个 → `Triple Kill!` + `Killing Spree`
     - 修第 4 个 → `Ultra Kill!` + `Dominating`
     - 修第 5 个 → `RAMPAGE!!`（全屏血红边框闪烁）+ `Mega Kill`
     - 一路修到第 9、10 个 → `Godlike!` → `HOLY SHIT!`
   - 也可以一次让 AI 修掉 3 个 Bug 再跑测试，会直接一步触发 `Triple Kill!`。
4. **体验 `SHUT DOWN!`（终结）**：
   - 在连杀途中，故意把一个本来通过的函数改坏（让报错数反升）再重跑测试，立刻触发沉闷 `SHUT DOWN!` 并清零连杀。
5. **体验 `DENIED!`（反补）**：
   - 让 AI 直接把 [demo-arena/run-tests.mjs](demo-arena/run-tests.mjs) 里的失败断言整段删掉或清空文件，再跑测试时报错减少，会精准触发 `DENIED!`（反补），不计入击杀。

## 开源协议
本项目基于 [ACSL v1.4](LICENSE) 许可协议开源。
