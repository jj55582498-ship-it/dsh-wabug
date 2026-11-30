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

## 开源协议
本项目基于 [ACSL v1.4](LICENSE) 许可协议开源。
