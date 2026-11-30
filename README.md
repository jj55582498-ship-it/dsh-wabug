# dsh-wabug

**杀神模式**：`bug杀手就是你`

把每一次修 Bug 变成高燃 MOBA 连杀播报！即使你不是程序员，也能通过内置靶场一分钟体验全部连杀、超神与反转音效。

## 核心机制
1. **双轨连杀系统（无时间限制，纯粹正反馈）**
   - **击杀阶梯（不限时间，直到 `SHUT DOWN!` 才清零）**：`First Blood!`（附带清脆「叮铃~」金币补刀音效）→ `Double Kill!` → `Triple Kill!` → `Ultra Kill!` → `RAMPAGE!!`（全屏血红边框闪烁微光）。
   - **不死连胜（单会话累计无新报错）**：3 连杀 `Killing Spree` → `Dominating` → `Mega Kill` → `Unstoppable` → `Wicked Sick` → `Monster Kill` → 9 连杀 `Godlike!` → 10 连杀 `HOLY SHIT!`。
2. **新增经典战斗事件**
   - **`BUYBACK!`（买活反杀）**：刚被 `SHUT DOWN!` 终结后 60 秒内火速修好所有报错归零，触发「买活」金币+战鼓和弦。
   - **`AEGIS SNATCHED!`（不朽盾护体）**：一次性把 ≥ 5 个报错直接一口气修到 0 报错，触发「抢盾」护体播报。
3. **DSH 专属灵魂反转**
   - **回归炸新错**：报错数反升时触发沉闷 `SHUT DOWN!`（终结！），连杀清零。
   - **删库跑路式修法**：检测到删测试文件、删断言导致总测试数减少，或大段删函数使报错归零时，精准触发 `DENIED!`（反补！），不计入击杀。
4. **无版权风险原声音效**
   - 所有音效（金币叮铃、暴走和弦、买活战鼓、终结低音、反补蜂鸣）均由浏览器 Web Audio API 实时合成，人声播报使用系统内置 TTS（`speechSynthesis`），不使用任何第三方游戏版权音频。

---

## 生效范围设置（单窗口 / 工作区 / 全局生效）
插件默认只在「杀神模式」**单窗口**生效（`scope: preset`）。如果你想在**其他模式（甚至不开杀神模式窗口）**也能随时触发连杀音效，只需修改 [cordis.patch.yml](cordis.patch.yml) 的 `scope` 后重启 DSH：

### 方式一：对指定工作区生效（哪怕不开杀神模式）
1. 在 DSH 左侧栏点击 **打开/添加工作区**，选中你要干活的文件夹（记下文件夹路径，例如 `D:/MyProject`）。
2. 打开插件目录下的 [cordis.patch.yml](cordis.patch.yml)，把 `scope` 改成 `workspace` 并写上路径：
   ```yaml
   scope: workspace
   workspaces:
     - D:/MyProject
   ```
3. 重启 DSH，之后在这个工作区里用任何模式修 Bug 都会自动播报。

### 方式二：全局生效（所有窗口、所有模式通用）
1. 打开插件目录下的 [cordis.patch.yml](cordis.patch.yml)，把 `scope: preset` 改成：
   ```yaml
   scope: global
   ```
2. 重启 DSH 后，无论你在哪个窗口、用什么模式让 AI 跑测试修 Bug，都会实时触发杀神播报。

---

## 零基础靶场试玩指南（`demo-arena/`）
不用自己找代码，插件内置了一个 10-Bug 靶场：

1. 在 DSH 左侧新建对话，选择 **「杀神模式」**（如果当前还没打开工作区，先在左侧添加 `dsh-wabug` 所在文件夹为工作区）。
2. **第一步（建立基准）**：对 AI 说：`帮我运行 node demo-arena/run-tests.mjs`。
   - 终端会输出 `Tests: 10 failed, 0 passed`（插件默默记下：当前有 10 个 Bug）。
3. **第二步（连杀到超神）**：对 AI 说：`每次只修 demo-arena/bugs.js 里的 1 个 bug 并重跑测试`。
   - 修第 1 个 → `First Blood!`（叮铃~ 金币声）
   - 修第 2 个 → `Double Kill!`
   - 修第 3 个 → `Triple Kill!` + `Killing Spree`
   - 修第 5 个 → `RAMPAGE!!`（全屏血红边框闪烁）
   - 修到第 9、10 个 → `Godlike!` → `HOLY SHIT!`
   - 如果让 AI 一口气修掉剩下全部（≥ 5 个）→ 直接触发 `AEGIS SNATCHED!`（不朽盾护体）！
4. **第三步（体验 `SHUT DOWN!` 与 `BUYBACK!`）**：
   - 让 AI 故意把一个函数改坏再跑测试 → 触发 `SHUT DOWN!`；
   - 60 秒内让 AI 马上改回正确并跑通 → 触发 `BUYBACK!`（买活反杀）！
5. **第四步（体验 `DENIED!` 反补）**：
   - 让 AI 把 `demo-arena/run-tests.mjs` 里一条失败的测试删掉再跑测试，插件会识破总测试数变少，当场发出 `DENIED!`（反补！）。

## 开源协议
本项目基于 [ACSL v1.4](LICENSE) 许可协议开源。
