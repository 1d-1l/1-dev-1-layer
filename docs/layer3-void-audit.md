# Layer 3（致密点数）虚空成形审计

> 审计对象：`js/layers/layer3.js`（709 行，逐行读完）+ `js/layers/layer2.js` 虚空成形段 + `js/layers/layer8.js` 虚空成形/侵蚀段 + 全仓库 `l3` 交叉引用。
> 判定方法：静态读码 + `break_eternity` 公式复算（Decimal 精度，非手算）。
> 关键前提（下文反复用到）：`player.l8.voidShaped === true` 时，`layers.l8.update()` 会把 7 条侵蚀全部强制常驻（`js/layers/layer8.js:929-933`），且 `layers.l8.erosionEff(id)` **无条件返回 `0.02`**（`js/layers/layer8.js:821-823`，七重诅咒 1）。因此虚空成形下所有「侵蚀之后」的重置收益都是 `10^(log10(gain)^0.02)`，在现实输入下被压进 10～30 量级。
>
> **一句话结论：虚空成形下 L3 不只是"没有专属内容"，而是连第一次重置都到不了**：`requires` 被抬到 `1e30` 转生点数（`layer3.js:23`），而虚空下转生点数单次重置 ≈18.7（见 §2.4），且 L3 自身**没有任何"侵蚀之后"乘区**（`layer3.js:51-60`），致密点数每次重置同样只有 1～31。L3 内部 35 个升级、4 个里程碑、1 个挑战、2 个页签全部悬空。

---

## 0. 速览表

| 项 | 现状 | 虚空成形（`voidShaped===true`）下 |
|---|---|---|
| 层是否显示 | `layerShown() = hasUpgrade('l2',33) \|\| player.l3.total.gt(0) \|\| player.l4.unlocked`（`layer3.js:698`） | **显示**（`player.l4.unlocked` 被 `layerDataReset` 保留，见 §3） |
| 第一次重置 | 需 `1e19` 转生点数（`layer3.js:23`） | 需 **`1e30`** 转生点数；实际不可达（§2.3/§2.4） |
| 致密点数单次收益 | `(转生/1e19)^(1/10)`，再乘 `gainMult^gainExp` | 侵蚀后 ≈1~31（没有后置乘区） |
| 升级 11–65（30 项） | 花致密点数 | 全部要先进 L3；买到 65 还需 `1e16` 致密点数（约 1e15 次重置） |
| 升级 71–75（奇点） | 花奇点（200/1e4/1.5e4/2e4/5e4） | 奇点两条来源（l5-22、挑战 l3-11）都不可达 → 全死 |
| 里程碑 0–3 | 20/100/2000/200000 奇点 | 同 71–75，全死 |
| 挑战 11「奇点压缩」 | 需 l3-65 且未买 l5-22 | 需 l3-65（1e16 致密点数）→ 不可达 |
| 页签「黑洞压缩」 | `player.l3.bhUnlocked`（l2 核心等级≥32 且 l3-65） | 不可达 |
| 对 L4+ 的输出 | 致密点数 1e47 供 l4 重置；奇点供 l5/l6/l7 | l4 需 `1e47` 致密点数（`layer4.js:29`）→ l4/l5/l6/l7/l8 全不可达 |

---

## 0.1 并发变更提示（审计期间工作区出现未提交的 layer3.js 改动）

审计完成时工作区 `git diff` 出现另一协作者对 `js/layers/layer3.js` 的**未提交**改动（本审计只读不改代码；以下为该 diff 的快照，可能继续变化）：

1. `getResetGain()` 在侵蚀行之后新增：`if(player.l8.voidShaped) gain = gain.mul(layers.l3.voidDenseMult())`；
2. 新增 `voidDenseMult()`：`if (!player.l8.voidShaped) return n(1); let mult = n(1); if (hasUpgrade('l3', 81)) mult = mult.mul(2); return mult`；
3. 新增升级 **81「致密回响」**：花费 20 致密点数，`unlocked() { return player.l8.voidShaped && player.l3.total.gte(1) }`；
4. 新增页签 **「虚空致密」**：`unlocked() { return player.l8.voidShaped }`，显示 `voidDenseMult()` 并提供 `["upgrades",[8]]`。

**对本文结论的影响（重要）：**
- 方向正确（正是 §5 建议 2 的“侵蚀之后乘区”），但**没有解除第一道墙**：`requires` 仍是 `1e30`；而 81 号的解锁条件是 `player.l3.total.gte(1)`，这本身必须在第一次 L3 重置之后 → **仍是死锁**，该页签的显示值在拿到第一次重置前恒为 `×1`。
- 倍率量级远不够：按 §2.4D，从“每次 ~10”到买 65 号（1e16）需要 `×5e14`；固定 `×2` 只把 1e15 次重置缩短到 5e14 次。
- 若要形成最小闭环，需同时做“解锁第一道墙”或把 81 号的 `unlocked` 放宽（例如 `voidShaped && (player.l3.total.gte(1) || player.l8.voidShaped)` 再配合门槛调整），否则新增内容仍然是装饰。
- **行号提醒**：本文所有 `layer3.js:NNN` 以 HEAD（`0a3c1ff`）为准；上述未提交改动使中段行号整体后移（getResetGain 之后 +2 行、`voidDenseMult` 之后 +11 行、81 号之后约 +10 行、tabFormat 之后约 +12 行）。

---

## 1. L3 机制清单

### 1.0 层基本参数

| 项 | 值 | 出处 |
|---|---|---|
| 层资源 | 致密点数 | `layer3.js:8,24` |
| 基础资源 | 转生点数（`baseAmount() { return player.l2.points }`） | `layer3.js:25-26` |
| `requires` | `inChallenge('l5', 22) ? Infinity : (voidShaped ? 1e30 : 1e19)` | `layer3.js:23` |
| `exponent` | `1 / 10` | `layer3.js:28` |
| 类型 | `"normal"` | `layer3.js:27` |
| `softcap` / `softcapPower` | 未定义 → 默认 `e1e7` / `0.5` | `layer3.js`（缺省）；默认值见 `js/technical/layerSupport.js:188-189` |
| `directMult` | 未定义 → `1` | `layerSupport.js:185` |
| 每行成本 | 1 / 2 / 5 / 16(×1.5) / 1e5(×3) / 1e7(×3) / 奇点 200…50000 | `layer3.js:191,251,314,374-377,451-454,522-525,574,584,598,614,623` |
| 行/树位置 | `row:2`、`position:0`、`branches:['l2']` | `layer3.js:10,152-153` |
| 自动升级 | `autoUpgrade() { return hasMilestone('l8', 3) }` | `layer3.js:699` |
| 热键 | `3`：进行第三层重置 | `layer3.js:154-156` |
| 被动产出 | `passiveGeneration()`：仅 `hasMilestone('l4', 9)` 时返回 `1`（=100%/s） | `layer3.js:61-65` |
| 层 `unlocked()` | `!(player.l8.baC.chal7doomed[2] > 0)`（只写 `tmp.l3.unlocked`，UI 实际走 `layerShown`，**近乎死代码**） | `layer3.js:708`；TMT 判定见 `js/utils.js:303-306` |
| 重置保留 | `l4` 里程碑 12→保留 upgrades；`l4` 里程碑 14→保留 milestones；`l4-11`→保留 sing；`l4` 里程碑 15→保留 storedSecondCore | `layer3.js:700-707` |

层效果的展示口径（`主页`/`黑洞压缩` 上的 1–5 条）见 §1.11。

---

### 1.1 第一行升级 11–15（货币：致密点数，价格 1）

| ID | 标题 | 解锁 | 花费 | 效果公式（逐字） | 作用对象 | 虚空下可达/有意义？+ 门槛 |
|---|---|---|---|---|---|---|
| 11 | 你曾从这里开始 | `true` | 1 致密 | `base = n(8); base = base.add(player.l3.points.sub(1).max(0).root(1.5)); if (hasUpgrade('l3',31)) base = base.pow(upgradeEffect('l3',31)); base = base.pow(buyableEffect('l8',1015)); return base`（`layer3.js:183-189`） | **点数产量**（`getPointGen` 里 `gain = gain.mul(upgradeEffect('l3',11))`，`js/mod.js:58`） | 不可达：前置是 L3 第一次重置（1e30 转生点数）。若可达则**有意义**（直接影响点 Gen）；`l8` buyable `1015` 在虚空下重置为 0 → `^1` |
| 12 | 你曾在这里经过 | `true` | 1 致密 | `base = n(6); base = base.add(player.l3.points.sub(1).max(0).root(2)); if (hasUpgrade('l3',31)) base = base.pow(upgradeEffect('l3',31)); return base`（`layer3.js:197-202`） | **数据产量**（`layers.l1.gainMult` 乘区，`js/layers/layer1.js:196`） | 同上；若可达有意义（数据是转生点数的直接输入） |
| 13 | 你曾于这里驻足 | `true` | 1 致密 | `base = n(4); base = base.add(player.l3.points.sub(1).max(0).root(8)); if (hasUpgrade('l3',31)) base = base.pow(upgradeEffect('l3',31)); return base`（`layer3.js:210-215`） | **转生点数产量**（`layers.l2.gainMult`，`layer2.js:136`） | 同上；若可达有意义 |
| 14 | 你再次回到这里 | `true` | 1 致密 | `base = n(2); base = base.add(player.l3.points.sub(1).max(0).root(15)); base = base.pow(buyableEffect('l8',1093)); if (hasUpgrade('l3',31)) base = base.pow(upgradeEffect('l3',31)); return base`（`layer3.js:223-229`） | **致密点数产量**（`layers.l3.gainMult`，`layer3.js:31`）——自反馈乘区 | 同上；但注意在虚空下它进的是 **erosion 之前** 的乘区，被 `^0.02` 压平（§2.2） |
| 15 | 略有小成 | `true` | 1 致密 | 无 effect；解锁下一行（价格 2） | 行解锁 | 同上；仅作 21–25 的前置 |

### 1.2 第二行升级 21–25（解锁：`hasUpgrade('l3',15)`，价格 2）

| ID | 标题 | 花费 | 效果公式（逐字） | 作用对象 | 虚空下可达/有意义？+ 门槛 |
|---|---|---|---|---|---|
| 21 | 让生命蓬勃生长 | 2 致密 | `base = n(1.5); base = base.add(player.l3.points.sub(1).max(0).root(10)); if (hasUpgrade('l3',32)) base = base.pow(upgradeEffect('l3',32)); base = base.pow(buyableEffect('l8',1053)); return base.overflow('ee20', 0.5)`（`layer3.js:243-249`） | **复制器速度**（`layers.l1.replBaseGain` 乘区，`layer1.js:279`） | 不可达（1e30 门槛）；若可达有意义（复制器→点数/数据） |
| 22 | 让死亡放慢脚步 | 2 致密 | `base = n(2); base = base.add(player.l3.points.sub(1).max(0).root(7.5)); if (hasUpgrade('l3',32)) base = base.pow(upgradeEffect('l3',32)); return base`（`layer3.js:257-262`） | **复制器第一次溢出延迟**（`newRepl` 的 `st`，`layer1.js:292`） | 同上 |
| 23 | 让时间冲刷伤痕 | 2 致密 | `base = n(1.25); base = base.add(player.l3.points.sub(1).max(0).root(10).div(5)); if (hasUpgrade('l3',32)) base = base.pow(upgradeEffect('l3',32)); return base.pow(-1)`（`layer3.js:270-275`） | **复制器第一次溢出弱化**（`str`，`layer1.js:293` 用 `str.pow(effect)`） | 同上 |
| 24 | 让空间压缩能量 | 2 致密 | `base = n(2); base = base.add(player.l3.points.sub(1).max(0).root(5)); if (hasUpgrade('l4',54)) base = player.l3.points.add(2); if (hasUpgrade('l3',32)) base = base.pow(upgradeEffect('l3',32)); base = base.pow(buyableEffect('l8',1074)); return base.pow(-1)`（`layer3.js:283-290`） | **降低核心价格**（`layer2.js:1171` `p.div(effect)`、`1191` `ct.mul(effect)`） | 同上；若可达**有意义**（核心等级→`l2-1` 回响/`coreVoidGain2`，是虚空下极少数能用的后置乘区） |
| 25 | 略有大成 | 2 致密 | 无 effect；解锁下一行（价格 5） | 行解锁 | 同上 |

### 1.3 第三行升级 31–35（解锁：`hasUpgrade('l3',25)`，价格 5）

| ID | 标题 | 花费 | 效果公式（逐字） | 作用对象 | 虚空下可达/有意义？+ 门槛 |
|---|---|---|---|---|---|
| 31 | 回望往事 | 5 致密 | `base = n(1); base = base.add(player.l3.points.max(1).log10()).root(4); base = base.pow(buyableEffect('l8',1021)); if (hasMilestone("l4",26) && base.gte(2)) { return base.log2().div(5).add(1.8).min(2.5); } return base.min(2)`（`layer3.js:304-312`） | 提升 11/12/13/14 的效果（各自 `.pow(upgradeEffect('l3',31))`） | 不可达；`l4` 里程碑 26（450 段血条）本身在虚空下不可达 → 走 `min(2)` 分支 |
| 32 | 驻足现在 | 5 致密 | `base = n(1); base = base.add(player.l3.points.max(1).log10()).root(6); base = base.pow(buyableEffect('l8',1054)); return base.min(1.5)`（`layer3.js:320-325`） | 提升 21/22/23/24 的效果 | 同上 |
| 33 | 重聚之地 | 5 致密 | `base = n(1); base = base.add(player.l3.points.max(1).log10()).div(10); return base.min(1)`（`layer3.js:333-338`） | **重置时保留点数**：`layers.l1.sPExp`（`layer1.js:168-171`）→ `getStartPoints()` 用 `player.points.pow(sPExp)`（`mod.js:30-34`） | 同上；若可达**有意义**（虚空下 l1 重置极频繁） |
| 34 | 收入囊中 | 5 致密 | `base = n(1); base = base.add(player.l3.points.max(1).log10().root(1.5)); base = base.add(1).min(10); base = base.pow(buyableEffect('l8',1022)); return base`（`layer3.js:345-351`） | **致密点数总量第一效果提升**（`ptsEff1`，`layer3.js:69`） | 同上 |
| 35 | 青出于蓝 | 5 致密 | 无 effect；解锁下一行（基础价 16、乘数 1.5） | 行解锁 | 同上 |

### 1.4 第四行升级 41–45（解锁：`hasUpgrade('l3',35)`；成本公式：`base=16; for i=41..45 if hasUpgrade(l3,i) base*=1.5; floor`）

| ID | 标题 | 实际价格序列 | 效果公式（逐字） | 作用对象 | 虚空下可达/有意义？+ 门槛 |
|---|---|---|---|---|---|
| 41 | 轮回武装 | 16/24/36/54/81（买得越多越贵） | `base = n(1); base = base.add(player.l2.points.max(1).log10().root(1.5).div(10)); if (base.gte(2)) base = base.div(2).root(3).mul(2); base = base.min(10); return base`（`layer3.js:364-371`） | **致密点数总量第二效果**（`ptsEff2`→`layers.l2.gainMult`，`layer3.js:77`、`layer2.js:137`） | 不可达；若可达**有意义**（转生点数乘区，但进的是 erosion 前乘区） |
| 42 | 结构重载I | 同上 | 无 effect；"你可以同时购买第一行2个增幅器，并自动化" | 放开 `l2-41`/`l2-42` 的互斥与自动购买（`layer2.js:689-691`、`716-718`、`autobuyUpgrades`） | 不可达；且 `l2-41/42` 各花 1e4 转生点数、需 `l2-25`——虚空下即使 L3 打开也偏难，**意义很弱** |
| 43 | 尘埃回荡 | 同上 | `base = n(1); base = base.add(player.l3.points.max(1).log10().root(1.5).div(10)); base = base.min(1.5); if(hasUpgrade('l4',31)) base = new Decimal(1); base = base.add(buyableEffect('l8',1023)); return base`（`layer3.js:396-403`） | **数据产量指数**（`layers.l1.gainExp`，`layer1.js:208`） | 不可达；若可达**有意义**（数据指数乘区） |
| 44 | 两面突击 | 同上 | `base = n(1); base = base.add(player.l3.points.max(1).log10().root(1.5).div(20)); base = base.min(1.25); if(hasUpgrade('l4',42)) base = new Decimal(1); base = base.add(buyableEffect('l8',1024)); return base`（`layer3.js:417-424`） | **点数产量指数**（`getPointGen` `gain = gain.pow(upgradeEffect('l3',44))`，`mod.js:75`） | 不可达；若可达**有意义**（点数是最上游） |
| 45 | 炉火纯青 | 同上 | 无 effect；解锁下一行（基础价 1e5、乘数 3） | 行解锁 | 同上 |

### 1.5 第五行升级 51–55（解锁：`hasUpgrade('l3',45)`；成本：`1e5 * 3^k`）

| ID | 标题 | 实际价格序列 | 效果公式（逐字） | 作用对象 | 虚空下可达/有意义？+ 门槛 |
|---|---|---|---|---|---|
| 51 | 结构重载II | 1e5/3e5/9e5/2.7e6/8.1e6 | 无 effect；"同时购买第二行3个增幅器，并自动化" | 放开 `l2-51/52/53`（`layer2.js:743-745`、`763-765`、`791-793`） | 不可达；`l2-5x` 各 1e12 转生点数 → **无意义** |
| 52 | 核心重组I | 同上 | `base = n(1); base = base.add(player.l3.points.max(1).log10().root(2)); if (!hasUpgrade("l4",72)) base.min(10); if (hasUpgrade("l4",72)) base = base.mul(4); return base`（`layer3.js:467-473`） | `l2-52` 效果 `eff.pow(upgradeEffect('l3',52))`（`layer2.js:781`） | 不可达；**有 bug**：`base.min(10)` 未赋值 → 硬上限 10 从未生效；`l2-52` 成本 1e12 → 无意义 |
| 53 | 核心重组II | 同上 | `base = n(1); base = base.add(player.l3.points.max(1).log10().mul(2).root(3)); if (!hasUpgrade("l4",72)) base.min(10); if (hasUpgrade("l4",72)) base = base.mul(4); return base`（`layer3.js:486-492`） | `l2-63` 效果 `eff.pow(upgradeEffect('l3',53))`（`layer2.js:886`） | 同上（同类 bug）；`l2-63` 成本 1e17 → 无意义 |
| 54 | 急迫增生 | 同上 | 无 effect 函数；代码实为 `if (hasUpgrade('l3', 54)) a = a.mul(2)`（`layer1.js:280`） | **复制器获取**（`replBaseGain` ×2） | 不可达；**文案 bug**：描述写"复制器获取速度^2"，代码是 ×2 |
| 55 | 神乎其技 | 同上 | 无 effect；解锁下一行和第四行增幅器 | 行解锁 + `l2-71..74` 的 `unlocked()` 依赖 l3-55（`layer2.js:899,927,957,985`） | 不可达；l2-71..74 各 1e60 转生点数 → 无意义 |

### 1.6 第六行升级 61–65（解锁：`hasUpgrade('l3',55)`；61–64 成本 `1e7 * 3^k`，65 固定 `1e16`）

| ID | 标题 | 花费 | 效果公式（逐字） | 作用对象 | 虚空下可达/有意义？+ 门槛 |
|---|---|---|---|---|---|
| 61 | 结构重载III | 1e7/3e7/9e7/2.7e8 | 无 effect；"同时购买第三行3个增幅器，并自动化" | 放开 `l2-61/62/63`（`layer2.js:811-813`、`838-840`、`868-870`） | 不可达（要 1e7 致密点数，且 L3 本身到不了）；`l2-6x` 各 1e17 → 无意义 |
| 62 | 核心重组III | 同上 | 无 effect 函数；代码：`if (hasUpgrade('l3', 62)) base = base.mul(2)`（`layer2.js:944`） | `l2-72`（增幅器IV-B）效果 ×2 | 同上；`l2-72` 成本 1e60 → 无意义 |
| 63 | 自我增生 | 同上 | 无 effect 函数；代码：`if (hasUpgrade('l3', 63)) mult = 1`（`layer2.js:184-190` `passiveGeneration`） | **转生点数被动 100%/s** | 同上；若可达**有意义**（虚空下 l2 增益 ~18.7/s 也是净增长） |
| 64 | 核心进化 | 同上 | 无 effect 函数；代码：`if (hasUpgrade('l3', 64)) ct = Decimal.pow(1.75, x.pow(2))`（`layer2.js:1189`）+ 自动买核心（`layer2.js:1451-1457`） | 核心价格公式 + 自动核心 | 同上；若可达**有意义**（核心是虚空 l2 的主要后置乘区来源） |
| 65 | 无懈可击 | 1e16 | 无 effect 函数；代码：`l2` 核心成本 `ct.pow(0.95)`（`layer2.js:1195`）、`corePointScale` `p.root(0.95)`（`layer2.js:1167`）、点数 Gen `gain = gain.pow(tmp.l3.singEff1)`（`mod.js:76`）；并在 `getBuyableAmount('l2',11)>=32` 时 `player.l3.bhUnlocked = true`（`layer3.js:145`） | 核心价格 / 点数产量指数 / **解锁「黑洞压缩」页签** | **不可达**：1e16 致密点数 ÷ 每重置 ~1–31 ≈ 1e15 次重置（§2.4）；这是 L3 内部的第二道墙 |

### 1.7 第七行升级 71–75（货币：**奇点**；解锁：里程碑 1 / 链式）

| ID | 标题 | 解锁 | 花费（奇点） | 效果公式（逐字） | 作用对象 | 虚空下可达/有意义？+ 门槛 |
|---|---|---|---|---|---|---|
| 71 | 黑洞衍变 | `hasMilestone('l3',1)`（100 奇点） | 200 | 无 effect 函数；代码：`if (hasUpgrade('l3', 71)) mult = mult.mul(3)`（`layer3.js:129` `singMult`） | **奇点获取 ×3**（`singAvail`/挑战路线） | **不可达**：奇点来源见 §1.9；虚空下两条都被锁死 |
| 72 | 打破籓篱 | `hasUpgrade('l3',71)` | 10000 | `base = n(1); base = base.add(player.l3.sing.max(1).root(10).div(10)); return base.pow(-1).max(0.1)`（`layer3.js:584-588`） | **复制器第二次溢出弱化**（`str2`，`layer1.js:295`） | 不可达；即便到达，复制器溢出已被虚空侵蚀压过，收益有限 |
| 73 | 核心共振 | `hasUpgrade('l3',72)` | 15000 | `base = n(1); base = Decimal.pow(0.975, player.l3.storedSecondCore.sub(7).max(0).root(1.5)); base = base.pow(buyableEffect('l8',1075)); return base.max(0.5)`（`layer3.js:599-604`） | **核心价格**（`layer2.js:1196` `ct.pow(effect)`、`1166` `p.root(effect)`） | 不可达；若可达**有意义**（核心乘区） |
| 74 | 再次升华 | `hasUpgrade('l3',73)` | 20000 | 无 effect 函数；代码：`if (hasUpgrade('l3', 74)) eff3 = eff3.pow(1.25)`（`layer2.js:1251`） | 二阶核心第三效果 ^1.25 | 不可达；`二阶核心` 需要里程碑 0，而里程碑都要奇点 → 无意义 |
| 75 | 步入门扉 | `hasUpgrade('l3',74)` | 50000 | 无 effect 函数；`layers.l4.layerShown()` 依赖 `hasUpgrade('l3',75)`（`layer4.js:109`） | 解锁 L4 | 不可达；而且 L4 自身需要 `1e47` 致密点数（`layer4.js:29`）→ 即使买了也进不去 |

### 1.8 里程碑 0–3

| ID | 需求 | 效果（逐字说明） | 实现位置 | 虚空下可达/有意义？+ 门槛 |
|---|---|---|---|---|
| 0 | 20 奇点 | 解锁二阶核心（压缩奇点时保留最高二阶核心数量但无法购买二阶核心） | 解锁 `l2` buyable 12（`layer2.js:1260`）；挑战内 `setBuyableAmount('l2',12,storedSecondCore)` + `canAfford` 恒 false（`layer3.js:147`、`layer2.js:1255`） | 不可达：奇点来源全锁（§1.9） |
| 1 | 100 奇点 | 解锁更多升级（即 l3-71 显示） | `layer3.js:575` `unlocked() { return hasMilestone('l3',1) }` | 不可达 |
| 2 | 2000 奇点 | 二阶核心第三效果增强（^1.5） | `layer2.js:1250` | 不可达 |
| 3 | 200000 奇点 | 二阶核心不被重置且第一效果增强（^1.25） | `layer3.js:147`（每帧写回）；`layer2.js:1243` | 不可达 |

### 1.9 挑战 11「奇点压缩」——虚空下唯一理论上的奇点来源，但被锁死

| 项 | 内容 | 出处 |
|---|---|---|
| 解锁 | `hasUpgrade('l3', 65) && (!hasUpgrade("l5",22))` | `layer3.js:635` |
| 完成 | `canComplete() { return false }` → 不能"完成"，只能退出；`completionLimit: 1` | `layer3.js:636-638` |
| 目标 | `goal() { return player.l3.sing.add(1).div(layers.l3.singMult()).mul(100).pow(1/0.6) }`（`canComplete` 恒 false → **goal 实际不参与判定**，仅 UI 口径） | `layer3.js:639-641` |
| 奖励 | `rewardDescription: "基于挑战内的点数获得奇点"`；`onExit()`：`player.l3.sing = player.l3.sing.max(tmp.l3.singAvail)` | `layer3.js:642,650-653` |
| 进入副作用 | `player.points = n(0); player.l1.points = n(0); player.l1.repl = n(0)` | `layer3.js:645-649` |
| 指数 | `dPower()`：`hasUpgrade('l4',44) ? 0.3 : 0.25` | `layer3.js:657-660` |
| 挑战内点数公式 | 点数获取被改写：`gain = Decimal.pow(10, gain.add(10).log10().pow(dPower))`（`mod.js:87`，**注意没有 `.sub(10)`**；l1 复制器侧是 `…pow(dPower)).sub(10)`，`layer1.js:304,306`） | `mod.js:87`；`layer1.js:303-306` |
| 虚空下判定 | 不可达：需先买 l3-65（1e16 致密点数）。**唯一解锁机会是修掉这个前置**——挑战内部逻辑 `singAvail` 的第二分支（`layer3.js:119-124`）本身**不依赖 l5-22、可独立工作** | — |

### 1.10 页签

| 页签 | 内容 | 解锁条件 | 虚空下可达/有意义？+ 门槛 |
|---|---|---|---|
| 主页 | infobox、`main-display`、`prestige-button`、`resource-display`、总量效果 1–4（5 需 l5-32）、`["upgrades",[1,2,3,4,5,6]]` | 无 `unlocked`（跟随 `layerShown`） | **可见**（`player.l4.unlocked` 被保留），但 prestige 按钮不可点（`canReset` 需 1e30 转生点数）；全部升级不可买 |
| 黑洞压缩 | infobox 无；`main-display`、`prestige-button`、奇点显示、`singEff1`、`singEff2`（需 l4-28）、`["challenges",[1]]`、`["upgrades",[7]]`、`["milestones",[0,1,2,3]]`；`unlocked() { return player.l3.bhUnlocked }` | `player.l3.bhUnlocked`，由 `update()` 置位：`getBuyableAmount('l2',11)>=32 && hasUpgrade('l3',65)`（`layer3.js:145`） | 不可达：需 l3-65（1e16 致密点数）+ l2 核心等级 32（`l2` 在 L3 重置后核心归零，见 §3） |

### 1.11 层效果（页签上展示、且多数被其他层读取）

| 函数 | 公式（逐字） | 谁在读 | 虚空下取值/判定 |
|---|---|---|---|
| `ptsEff1()` | `base = n(1); base = base.add(player.l3.total.mul(2).root(2)); if (hasUpgrade('l3',34)) base = base.pow(upgradeEffect('l3',34)); base = base.pow(buyableEffect('l8',1014)); base = base.pow(buyableEffect('l8',1095)); return base.softcap('1e2000',0.25)`（`layer3.js:66-73`） | `getPointGen`：`gain = gain.mul(tmp.l3.ptsEff1)`（`mod.js:57`） | 虚空下 `total=0` → `1`；不可达则恒 1 |
| `ptsEff2()` | `base = n(1); base = base.add(player.l3.total.mul(5).root(5)); if (hasUpgrade('l3',41)) base = base.pow(upgradeEffect('l3',41)); base = base.pow(buyableEffect('l8',1095)); return base.softcap('1e500',0.5)`（`layer3.js:74-80`） | `layers.l2.gainMult`：`mult = mult.mul(tmp.l3.ptsEff2)`（`layer2.js:137`） | 同上 |
| `ptsEff3()` | `base = n(1000); base = base.div(n(1).add(player.l3.total.mul(100).root(2))).sub(1).max(0)`（`layer3.js:81-85`） | `l1.autoUpgrade()` 阈值（`layer1.js:1255`）、`l2.autoUpgrade()`（`layer2.js:1461`）；UI | `total=0` → `999`；不可达则自动购买不开启 |
| `ptsEff4()` | `if total>=32768 return 6; >=1024→5; >=64→4; >=8→3; >=2→2; >=1→1; return 0`（`layer3.js:86-94`） | **只被 UI 读取**（`layer3.js:674`）；真正的保留逻辑在 `layer2.doReset` 里重复实现（`layer2.js:81-86`） | 0；**重复实现，易脱同步（见 §4 bug）** |
| `ptsEff5()` | `if (!hasUpgrade('l5',32)) return new Decimal(1); base = player.l3.points.max(1).log10().mul(0.04).add(1).pow(2); return base`（`layer3.js:95-99`） | `layers.l5.essencegain`：`gain = gain.mul(tmp.l3.ptsEff5)`（`layer5.js:83`） | `l5-32` 不可达（l5 重置需 1e2620 转生点数，`layer5.js:29`）→ 恒 1，纯度死内容 |
| `singEff1()` | `base=n(1); cap=n(1.2); base=base.add(player.l3.sing.max(0.1).mul(10).ln().pow(3).root(2).div(1000)).min(cap); base=base.pow(buyableEffect('l8',1025)); return base`（`layer3.js:100-106`） | `getPointGen` 里 `if(hasUpgrade('l3',65)) gain = gain.pow(tmp.l3.singEff1)`（`mod.js:76`）；黑洞压缩 UI | 奇点=0 → 1；`sing` 再大也 ≤1.2（**上限写死**）。不可达 |
| `singEff2()` | `base = player.l3.sing.div(1e10).add(1).root(5); if (hasMilestone("l4",30)) base = player.l3.sing.add(1).root(4); return base`（`layer3.js:107-111`） | `l4.gainMult`：`if (hasMilestone('l4',28)) mult = mult.mul(layers.l3.singEff2())`（`layer4.js:44`）；UI | 不可达（奇点 + l4 里程碑 28） |
| `singAvail()` | 两条互斥分支：①`hasUpgrade('l5',22) && !inChallenge('l3',11)`：`expPow(player.points, dPower()).pow(0.6).div(100)`；②`inChallenge('l3',11)`：`player.points.pow(0.6).div(100)`；两者都 `× layers.l3.singMult()` 后 `floor()`（`layer3.js:112-125`） | `layer3.update` 自动收取（需 l5-22）；挑战 onExit | ①`l5-22` 不可达（`l5` 重置需 `1e2620` 转生点数、`l5-14` 需 `1e3135` 转生点数，`layer5.js:29,215-220`）；②需 l3-65 → 不可达 |
| `singMult()` | `buyableEffect("l2",12)[2]`；`l3-71` ×3；`l4` 里程碑 13/17/27；`l4-11`、`l4-53`、`l4-74`；`l4` 里程碑 25（`replEff5`）；`l4-56`；`l5.challenges[12].effect()`；`l7.neff1[7]`；`l8` buyable 1101/1102（`layer3.js:126-141`） | `singAvail` | 虚空下除 `l2 buyable 12` 与 `l3-71` 外全部为 0/1 → 乘区仅 (1+二阶核心等级)×3 |

---

## 2. 公式与限制

### 2.1 L3 重置公式（逐字）

```js
// layer3.js:23
requires: () => inChallenge('l5', 22) ? new Decimal(1/0) : new Decimal(player.l8.voidShaped ? 1e30 : 1e19),
// layer3.js:25-28
baseAmount() { return player.l2.points },
type: "normal",
exponent: 1 / 10,
// layer3.js:51-60
getResetGain() {
    let layer = 'l3';
    if (tmp[layer].baseAmount.lt(tmp[layer].requires)) return decimalZero
    let gain = tmp[layer].baseAmount.div(tmp[layer].requires).pow(tmp[layer].exponent).mul(tmp[layer].gainMult).pow(tmp[layer].gainExp)
    if (gain.gte(tmp[layer].softcap)) gain = gain.pow(tmp[layer].softcapPower).mul(tmp[layer].softcap.pow(decimalOne.sub(tmp[layer].softcapPower)))
    gain = gain.mul(tmp[layer].directMult)

    if(player.l8.erosion.run[2]) gain = gain.max(1).log10().pow(layers.l8.erosionEff(2)).pow_base(10);
    return gain.floor().max(0);
},
```

- `gainMult`（`layer3.js:29-41`，全部乘区）：`l3-14` → `l2-74` → `l4-13` → `l4-14` → `l5-12` → `l6-112` → `l5.challenges[22].effect()` → `l7.neff1[6]&&ncalc1[6]` → `buyableEffect('l8',1091)`。
- `gainExp`（`layer3.js:42-50`）：`l7.neff3[1]&&ncalc3[1]` → `l8-11` 的 `player.l8.tuning[3]/10` → `buyableEffect('l8',1092)` → `buyableEffect('l8',53)`（致密之心）→ `hasUpgrade("l2",105) ? ×150`。
- `softcap` / `softcapPower` / `directMult`：L3 未定义 → 默认 `e1e7`（=1e10000000）/ `0.5` / `1`（`layerSupport.js:185-189`）。
- `passiveGeneration()`：`hasMilestone('l4', 9) ? 1 : 0`（`layer3.js:61-65`）。
- **关键结构事实：L3 的 getResetGain 在 erosion 之后没有任何乘区**（最后一行直接 `return gain.floor()`），这与 `l2`（`layer2.js:162-181` 有十几条后置乘区）形成鲜明对比。这就是虚空下 L3 增益被钉死在 10~30 的原因。

### 2.2 依赖链：致密点数 ← 转生点数 ← 数据 ← 点数 / 虚空矿石

| 链节 | 公式 | 虚空下插入的限制 |
|---|---|---|
| 点数 | `getPointGen()`（`mod.js:42-118`）：基础 1 × AC × l1 加成 × `tmp.l3.ptsEff1` × l1-11 × `l3-44` `gain.pow(effect)` × `l3-65` `gain.pow(tmp.l3.singEff1)` × …；末尾 `if(gain>=ee7) gain=10^(3e6+1e6*log10(log10(gain)))`（`mod.js:115`） | 不受侵蚀影响；但 `l3` 两个指数乘区在虚空下恒为 1 |
| 点数 → 数据 | `layers.l1.getGainBeforeErosionSoftcap()`（`layer1.js:225-236`）：`((点数/10)^(1/3)) × gainMult^gainExp` → softcap `1e3500`(^0.2)（或 `F9e15` 若 l4-31+l4-32）→ **`if(player.l8.erosion.run[0]) gain = gain.max(1).log10().pow(layers.l8.erosionEff(0)).pow_base(10)`** → `l1-33 ? gain.pow(1.5)` → `l1-53 && !l2-213 ? gain.pow(2)`；`getResetGain()`（`layer1.js:237-259`）：谐振跃迁分支（`240-243`）、**虚空侵蚀软上限分支（`245`）**、`coreVoidGain2`、`coreEchoData`、`l2` 里程碑 6 ×10、`l2-213` ^2、`l2-231` ^eff | `erosionEff=0.02` → 数据单次 ≈ `10^(x^0.02)`：原始 x=10 → 11.1；x=1e6 → 18.7。**`245` 行的侵蚀软上限永远触发不了**（需要后置 gain ≥1e100，见 §2.3） |
| 数据 → 转生点数 | `layers.l2.getResetGain()`（`layer2.js:155-183`）：`((数据/1e4)^(1/6)) × gainMult^gainExp` → softcap 默认 `e1e7`(^0.5) → **`if(player.l8.erosion.run[1]) gain = gain.max(1).log10().pow(layers.l8.erosionEff(1)).pow_base(10)`**（`162`）→ `l2-93` ^eff → **`if(player.l8.voidShaped && gain.gte(1e30)) gain = gain.add(1).log10().pow(30)`**（`164`）→ `l2-94`、`l2-95`、`l2-103`、`l2-91`、`l1-75`、`l2-235`、`l1-26`、`l1-36` ^4、`l2-1`、`l2-6` ×10、`l2-34` | `erosionEff=0.02` → 数据=1e1e6 时转生点数 **18.70**；`164` 行的 1e30 重映射**永远触发不了**（需要前置 log10 ≥ 30^50 = 7.179e73，见 §2.3） |
| 转生点数 → 致密点数 | `layers.l3.getResetGain()`：`((转生/1e19 或 1e30)^(1/10)) × gainMult^gainExp` → softcap `e1e7`(^0.5) → `directMult` → **`if(player.l8.erosion.run[2]) gain = 10^(log10(gain)^0.02)`**（`layer3.js:58`）→ `floor` | `erosionEff=0.02` + `requires` 1e30 + **无后置乘区** → 每次 1~31（§2.4） |
| 虚空矿石（旁路） | `layers.l1.voidMineOnce`（`layer1.js:47-96`）产出 V；V 通过 `l1-75`/`l2-235` `×(1+log10(1+V)/30)` 进转生点数后置乘区（`layer2.js:171-172`），通过 `l2-94` `×5^(log10 V^0.75)` 进转生点数（`layer2.js:165`） | 虚空下 V 的产能链本身大多要 1e27+ 虚空矿石（l1-81…）或 e25+ 转生点数（l2-241…），早期 V 只有几十~几千，乘区 ≈1.0~1.1 |
| 致密点数 → 攻击力 | `layers.l4.requires = new Decimal(1e47)`、`baseAmount() { return player.l3.points }`、`exponent: 0.1`（`layer4.js:29-34`） | **这是 L3 把玩家锁在第二层之后的第二道关**：虚空下 L3 收益 1~31，凑 1e47 需 ~1e46 次重置 → l4/l5/l6/l7/l8 全部不可达 |

### 2.3 虚空成形插入的硬上限 / 硬门槛（逐条判定）

| # | 位置 | 代码 | 设计意图 | 静态判定 | 数学依据 |
|---|---|---|---|---|---|
| 1 | `layer3.js:23` | `voidShaped ? 1e30 : 1e19` | 虚空下 L3 首次重置门槛 +11 个数量级 | **门槛确实生效，但当前不可越过** | 虚空下单次转生点数 ≈18.7（§2.4A），1e30/18.7 ≈ 5.35e28 次重置；能放大的只有侵蚀后乘区，其现实上限约 1e10（§2.4F）→ 差 18 个数量级 |
| 2 | `layer2.js:162` | `if(player.l8.erosion.run[1]) gain = 10^(log10(gain)^0.02)` | 七重诅咒 1：转生点数侵蚀常驻 | **生效，且压过一切前置乘区** | 前置乘区只在 `log10^0.02` 内起作用：乘区 1e100 → 后置 12.48；1e1e6 → 20.8；要后置 1e30 需前置 `log10(raw) ≥ 30^50 = 7.179e73` |
| 3 | `layer2.js:164` | `if(player.l8.voidShaped && gain.gte(1e30)) gain = gain.add(1).log10().pow(30)` | 虚空专用「转过 1e30 后跳到 ~2e44」的重映射（推测是为 L3 的 1e30 门槛铺路） | **死代码（永不可触发）**：它位于 #2 之后，后置 gain <1e30 恒成立 | 触发条件 `10^(log10(raw)^0.02) ≥ 1e30` ⇔ `log10(raw) ≥ 7.179e73` ⇔ 原始 gain ≥ `10^(7.18e73)`；而 `raw = (数据/1e4)^(1/6)·gainMult^gainExp`，即使数据 = `1e1e6` 也只有 `log10(raw)=166666` |
| 4 | `layer1.js:245` | `else if(player.l8.voidShaped && gain.gte(1e100)) gain = …` | 侵蚀软上限（第二重 log 压缩） | **死代码（虚空下永不可触发）**：`gain` 是 `getGainBeforeErosionSoftcap()` 的返回值，已含 #2 的 `^0.02` 与 l1-33/l1-53 的 ^1.5/^2 | 触发需后置 ≥1e100 ⇔ `10^(x^0.02)≥1e100` ⇔ `x≥1e100` ⇔ 前置（侵蚀前）数据 gain ≥ `10^(1e100)`；实际后置最多 ~1e4 |
| 5 | `layer8.js:821-823` | `if(player.l8.voidShaped) return n(0.02)` | 七重诅咒 1：7 条侵蚀全部固定 ^0.02 | **这是虚空经济的第一性限制**：所有层重置收益 = `10^(log10(gain)^0.02)` | 见 §2.4 |
| 6 | `layer8.js:929-933` | `if(player.l8.voidShaped){ …for(i) erosion.run[i]=true }` | 侵蚀常驻，无周期重置 | **生效**：`erosion.run[0..6]` 恒 true，`l3` 的 `run[2]` 也恒 true | 与 #5 叠加 |
| 7 | `layer2.js:1145,1149` | `coreEffect4/5` 在 `voidShaped` 时返回 1 | 七重诅咒 6：禁用核心效果 4/5 | 生效；影响点数 Gen（`mod.js:62` 乘 `coreEffect5`） | 虚空下点数 Gen 少了这一乘区 |
| 8 | `layer1.js:277` | `if (!player.l8.voidShaped) a = a.times(buyableEffect("l2", 11)[0])` | 虚空下核心增益 I 改为核心虚空增益 I（虚空矿石获取），不再给复制器 | 生效 | 复制器少了核心乘区 |
| 9 | `layer2.js:134, 168-178` | 核心增益 II 在虚空下停用，改为 `coreVoidGain2()` 数据 ×`2^核心`；并新增 `l2-1`/`l2-2`/`l2-6`/`l2-34` 后置乘区 | 虚空专属重做 | 生效，但只覆盖 L2；**L3 没有对应重做** | 设计缺口 |

### 2.4 数值算例（`break_eternity` 实算，非手算）

**A. 数据 = `1e1e6`（=10^(10^6)），求转生点数**

- 常规（非虚空）：`(1e1e6 / 1e4)^(1/6) = (10^(999996))^(1/6) = 10^166666 = 1.0000000003…e166666`；`softcap = e1e7 = 1e10000000 > 1e166666` → 不触发；所以 **转生点数 ≈ 1.0e166666**（再乘 `gainMult^gainExp`）。
- 虚空：`erosion.run[1]=true` → `gain = 10^(log10(1e166666)^0.02) = 10^(166666^0.02) = 10^1.2719 = 18.7004933` → **转生点数 = 18**（floor）。
- 虚空 + `l1-36`（^4）：`18.7005^4 = 122,296` → 仍 `< 1e30`，所以 `layer2.js:164` 的分支不触发（→ 死代码的直接证据）。

**B. 转生点数 = `1e101`，求一次致密点数重置**

- 常规（`requires=1e19`）：`(1e101/1e19)^(1/10) = (1e82)^(0.1) = 10^8.2 = 1.5848931924611175e8`；`softcap=e1e7` 不触发（1.58e8 ≪ 1e1e7 的 1e10000000）→ **致密点数 = 158,489,319**。
- 虚空（`requires=1e30` + `erosion.run[2]`）：前置 `(1e101/1e30)^(0.1) = (1e71)^0.1 = 10^7.1 = 12,589,254.12` → `10^(7.1^0.02) = 10.9642879` → **致密点数 = 10**（floor）。
- 对照表（虚空下 `requires=1e30`）：

| 转生点数 | 前置 gain | 侵蚀后 gain | floor |
|---|---|---|---|
| 1e30 | 1 | 1 | 1 |
| 1e40 | 10 | 10 | 10 |
| 1e60 | 1000 | 10.5248 | 10 |
| 1e100 | 1e7 | 10.9568 | 10 |
| 1e101 | 1.2589e7 | 10.9643 | **10** |
| 1e200 | 1e17 | 11.4367 | 11 |
| 1e1000 | 1e97 | 12.4684 | 12 |
| 1e1e6 | 1e99997 | 18.1520 | 18 |
| 1e1e10 | 1e999999997 | 31.1186 | 31 |

**C. 要让 L3 的虚空收益达到某个量级，需要多离谱的输入**（由 `out = 10^(x^0.02)` 反解 `x = (log10 out)^50`）

| 目标单次致密点数 | 需要的 `log10(前置gain)` |
|---|---|
| 1e6 | 8.08e38 |
| 1e8 | 1.43e45 |
| 1e10 | 1e50 |
| 1e16（买 l3-65 一次到位） | 1.61e60 |

即：**即使转生点数达到 `1e1e10`，致密点数单次也只有 31**。而买下 65 号需要 `1e16` 致密点数。

**D. L3 内部价格总量（判断第二道墙的厚度）**

| 步伐 | 累计致密点数 |
|---|---|
| 买完 11–15 | 5 |
| 买完 21–25 | 15 |
| 买完 31–35 | 40 |
| 买完 41–45 | 251（16+24+36+54+81=211） |
| 买完 51–55 | 1.21e7（1e5+3e5+9e5+2.7e6+8.1e6） |
| 买完 61–64 | 4.12e8 |
| 买 65 | **1e16**（固定价） |
| 买完 71–75（奇点） | 85,200 奇点（另需里程碑：20/100/2000/200000 奇点） |

按虚空下每次重置 1~31 计：买 65 ≈ **3e14 ~ 1e16 次重置**；且 L3 没有自动重置（`autoPrestige` 全仓库不存在，`layer3.js` 只有 `autoUpgrade` 且依赖 l8 里程碑 3）。

**E. 参考存档（说明常规路径的量级）**：仓库 `savefile/L8 虚空成形之前.txt`（TMT base64 存档，解出）里 `player.l2.points ≈ 1.0989e28`、`player.l2.total` 同值、`player.l3.points ≈ 6.996e18`、`player.l3.sing ≈ 3.72e1.27e9`、`player.l8.voidShaped=false`。也就是说常规流程里 L2/L3 能靠后置乘区爬到 e28/e18/巨额奇点；**虚空成形把这套乘区全部清零，却没有给 L3 补任何后置乘区**。

**F. 为什么“侵蚀后乘区”也补不上 `1e30`（L2 后置乘区清单及其上限）**

`layer2.js:162-181` 是虚空下**唯一能增长 l2 点数的轴**。逐条估算它们在虚空早期（无 l3、l4+ 全部不可达）的可用上限：

| 行 | 乘区 | 虚空下可达性 | 现实上限 |
|---|---|---|---|
| 165 | `l2-94` `×5^(log10 V^0.75)` | 需 `l2-93`（1e1000 转生点数）→ 不可达 | 若 V=1e141 可给 5.35e28，但 V 到不了（见 §2.2 虚空矿石行） |
| 166 | `l2-95` `×buyableEffect(l2,22)[1]` | 需 1e16500 转生点数 → 不可达 | — |
| 167 | `l2-103` `^1.02` | 需 1e777777 转生点数 → 不可达 | — |
| 169 | `l2-91` `×(1+核心等级/2)` | 需 3e8 转生点数；核心成本 `2^(x^2)/(x+1)` | 点数 P 时核心 ≈√(log2 P)；P=1e10 → x≈6 → ×4 |
| 171 | `l1-75` `×(1+log10 V/30)` | l1-75 要 1e47 虚空矿石 → 不可达 | ≈1（V 早期只有几十~几千） |
| 172 | `l2-235` `×(1+log10 V/30)` | l2-235 要 1e23 转生点数 → 不可达 | ≈1 |
| 174 | `l1-26` `×(1+log10(1+l2点数)^2)` | l1-26 要 e1.111e11 数据；虚空下数据单次 ~10-30 | l2点数=1e10 时 ×101；=1e30 时 ×901（仍远不够） |
| 176 | `l1-36` `^4` | e1.2e9 数据（虚空下约需 1e8 次 l1 重置） | 18.7^4 = 1.22e5 |
| 178 | `l2-1` `×(1+核心等级)` | 50 转生点数，可达 | 同 `l2-91`：×(1+x)，x≈√(log2 P) |
| 179 | `l2-6` `×10` | 1e6 总转生点数，可达（约 5 万次重置） | ×10 |
| 181 | `l2-34` `×2^等级` | 成本 `1e6·100^n` 转生点数 | P=1e10 时 n=2 → ×4；P=1e30 时 n=12 → ×4096 |

把上表在“P≈1e10、核心≈6、l1-36/l1-26/l2-6/l2-34 都买下”的乐观状态下相乘：
`18.7 × 1.22e5(l1-36) × 7(核心) × 10(l2-6) × 4(l2-34) × 101(l1-26) ≈ 6.5e10`。
**距 1e30 还差 19 个数量级**；而把 P 堆到 1e30 本身才是目标。也就是说：**在当前代码里，L2 的虚空经济无法自举到 L3 的 `1e30` 门槛**（唯一例外是 `l2-94`，但它被 `l2-93` 的 1e1000 前置锁死，而 1e1000 本身也需要先跨过同一道墙）。

---

## 3. 跨层引用（`js/layers/layer3.js` 之外所有读写 l3 的地方）

> 说明：`file:line` 均为当前工作区版本；“新增 l3 升级/状态的风险”列只针对“加内容会不会碰坏这里”。

### 3.1 `player.l3.*` 的直接读取

| 文件:行 | 读取内容 | 用途 | 新增 l3 内容的风险 |
|---|---|---|---|
| `layer1.js:170` | `hasUpgrade('l3',33)` → `upgradeEffect('l3',33)` | `sPExp()`（重置起点） | 低；33 号加成/重写时才动 |
| `layer1.js:196` | `hasUpgrade('l3',12)` → `upgradeEffect` | 数据 `gainMult` | 低 |
| `layer1.js:208` | `hasUpgrade('l3',43)` → `upgradeEffect` | 数据 `gainExp` | 低 |
| `layer1.js:279` | `hasUpgrade('l3',21)` → `upgradeEffect` | `replBaseGain` | 低 |
| `layer1.js:280` | `hasUpgrade('l3',54)` → `×2` | `replBaseGain` | 低（注意描述写 ^2） |
| `layer1.js:292` | `l3-22` effect | `newRepl` 的 `st` | 低 |
| `layer1.js:293` | `l3-23` effect | `newRepl` 的 `str` | 低 |
| `layer1.js:295` | `l3-72` effect | `newRepl` 的 `str2` | 低 |
| `layer1.js:304,306` | `inChallenge('l3',11)` + `layers.l3.challenges[11].dPower()` | 复制器获取的挑战改写 | **中**：新增 l3 挑战/改 dPower 会改 l1 手感 |
| `layer1.js:1255` | `player.l3.total.gte(1) && player.l2.points.gte(tmp.l3.ptsEff3)` | l1 自动购买阈值 | **中**：重做 ptsEff3 会改 l1 自动化 |
| `layer2.js:81-86` | `player.l3.total` 与 1/2/8/64/1024/32768 比较 | l2 里程碑 0–5 保留名单（l3 重置时） | **中**：与 `ptsEff4` 是两份重复逻辑，改阈值要同步 |
| `layer2.js:136` | `hasUpgrade('l3',13)` → effect | 转生 `gainMult` | 低 |
| `layer2.js:137` | `tmp.l3.ptsEff2` | 转生 `gainMult` | **中**：重做 ptsEff2 会改 L2 整体 |
| `layer2.js:186` | `hasUpgrade('l3',63)` → passive 1 | l2 `passiveGeneration` | 低 |
| `layer2.js:689-691,716-718` | `l3-42` | l2-41/42 `canAfford`/`ignoreAutoUpgrade` | 低 |
| `layer2.js:743-745,763-765,791-793` | `l3-51` | l2-51/52/53 互斥 | 低 |
| `layer2.js:811-813,838-840,868-870` | `l3-61` | l2-61/62/63 互斥 | 低 |
| `layer2.js:781` | `l3-52` effect | l2-52 效果 | 低（顺手修 52 号 cap bug 会改这里数值） |
| `layer2.js:886` | `l3-53` effect | l2-63 效果 | 低 |
| `layer2.js:899,927,957,985` | `hasUpgrade('l3',55)` | l2-71/72/73/74 解锁 | **中**：改 55 号会改 L2 后半解锁 |
| `layer2.js:915,943` | `player.l3.points` | l2-71 / l2-72 效果 | 低 |
| `layer2.js:944` | `hasUpgrade('l3',62)` | l2-72 ×2 | 低 |
| `layer2.js:1166,1171` | `l3-73` / `l3-24` | 核心价格 | 低 |
| `layer2.js:1187,1189,1191,1195,1196` | `l3-64` / `l3-24` / `l3-65` / `l3-73` | 核心 buyable 11 成本 | **中**：重做核心价格链要一起看 |
| `layer2.js:1234,1250,1251` | `inChallenge('l3',11)`、`milestone l3-2/3`、`l3-74` | 二阶核心效果/标题 | 低 |
| `layer2.js:1254-1255` | `inChallenge('l3',11)` | 二阶核心购买限制 | 低 |
| `layer2.js:1260` | `milestone l3-0` | 二阶核心解锁 | 低 |
| `layer2.js:1451` | `hasUpgrade('l3',64)` | l2 自动买核心 | 低 |
| `layer2.js:1461` | `player.l3.total` + `tmp.l3.ptsEff3` | l2 `autoUpgrade` | **中** |
| `layer4.js:29,32,34` | `requires=1e47`、`baseAmount=player.l3.points`、`exponent=0.1` | l4 入口 | **高**：L3 收益量级决定 l4+ 全部可达性 |
| `layer4.js:44` | `milestone l4-28` → `layers.l3.singEff2()` | l4 `gainMult` | 低 |
| `layer4.js:287` | `player.l3.storedSecondCore` 读写 | l4 里程碑 15 自动二阶核心 | 低 |
| `layer4.js:327-328` | `player.l3.points = …pow(…); player.l3.sing = …pow(…)` | l8 挑战 12 的惩罚（直接改 L3 库存） | **中**：新增 l3 状态字段不在惩罚范围内即默认安全，但 `points`/`sing` 被点名 |
| `layer4.js:807` | `player.l3.sing` | l4-62 效果 | 低 |
| `layer4.js:861` | `player.l3.points` | l4-74 效果 | 低 |
| `layer4.js:1058,1072-1082` | `player.l3.sing` | l4 buyable 22（奇点之剑）花费/样式/BuyMax | 低 |
| `layer4.js:1073,1317` | `layers.l3.color` | l4 buyable 22/43 样式 | 低（改颜色会波及） |
| `layer4.js:109` | `hasUpgrade('l3',75)` | l4 `layerShown` | 低 |
| `layer5.js:83` | `tmp.l3.ptsEff5` | 飞升精华获取 | 低（l5-32 门槛） |
| `layer5.js:326-327,337-339,343-346` | `player.l3.sing` | l5 buyable 11（奇点精华）花费/样式/BuyMax | 低 |
| `layer5.js:611,655` | `layerDataReset("l3",true)` | l5 挑战 31/32 进入时重置 L3 | **中**：`true` 不是合法 keep 数组（实际等价全清）；新增 l3 状态在挑战里会被清 |
| `layer6.js:973` | `player.l3.sing.max(1).log(2).pow(2).add(1)` | l6-102 效果 | 低 |
| `layer6.js:1085` | `player.l3.points.max(1).log(1.6)` | l6-113 效果 | 低 |
| `layer6.js:1055-1058` | `upgradeEffect('l6',112)`（l3 `gainMult` 用它） | l6-112 效果基于 l4.points | 低 |
| `layer7.js:57,60` | `requires=1e64`、`baseAmount=player.l3.sing` | l7 入口（奇点） | **高**：L3 奇点是否可达决定 l7 |
| `layer7.js:100-117` | `player.l3.sing` 保存/layerDataReset("l3") | l7 重置时对 L3 的处理 | **中** |
| `layer8.js:660-679` | `voidBigReset()` 对 l1–l8 全部 `layerDataReset`（含 l3） | 虚空成形本身 | **高**：新增 l3 状态必须决定“虚空成形后是否保留”（当前全清） |
| `layer8.js:938` | `player.l3.points.gte('ee9')` → `erosion.run[2]=true` | 侵蚀触发（常规流程） | 低（虚空下强制 true） |
| `layer8.js:4788-4790` | `if(voidShaped) keep.push("upgrades")`；`l8` 里程碑 10 → keep milestones；`layerDataReset("l3", keep)` | 本质重置保留 l3 | **中**：新增 l3 字段若要“永久保留”，必须加进 keep 名单，否则会被 l8 重置清掉 |
| `layer8.js:2983-3014` | buyable 53「致密之心」 | 点数购买→致密点数 ^ | 低 |
| `layer8.js:3171-3234` | buyable 1014/1015/1021/1022/1023/1024/1025 | 全是 l3 升级效果的 ^ 增强 | 低（l8 重置后为 0） |
| `layer8.js:3347-3364` | buyable 1053/1054 | 增强 l3-21 / l3-32 | 低 |
| `layer8.js:3421-3465` | buyable 1071-1075 | 增强核心/l3-24/l3-73 | 低 |
| `layer8.js:3494-3513` | buyable 1084/1085 | l2/l1 相关（非 l3 直读） | 低 |
| `layer8.js:3515-3559` | buyable 1091-1095 | 致密点数 ×/^、增强 l3-14、l2-74、ptsEff1/2 | 低 |
| `layer8.js:3561-3578` | buyable 1101/1102 | 奇点 ×/^（`singMult`） | 低 |
| `layer8.js:1263` | l8-11「本源利用 I」 | 解锁调律（`player.l8.tuning[3]` 进 l3 `gainExp`） | 低 |
| `layer8.js:2047` | l8-145 | 致密之心去掉软上限 | 低 |
| `layer8.js:1064-1099` | l8 里程碑 0–6 | 0/1 影响 l4 里程碑 done；3→`l3.autoUpgrade`；6→l2 里程碑 6 | 低 |
| `layer8.js:1120` | l8 里程碑 10 | “保持致密里程碑”（`l3.doReset` keep） | 低 |
| `achievements.js:62-75` | `player.l3.points.gt(0)`（AC-13 无违引力）、`player.l3.sing.gt(0)`（AC-14 最后的压缩） | 成就 | 低；虚空成形不重置 AC，故虚空下不会重复触发，但也不会再给分 |
| `authors.js:20` | `player.l3.points.gt(0)` | 显示作者署名 | 低（重置后 `points` 先变 0，署名短暂消失） |
| `mod.js:57,58,75,76,87` | `tmp.l3.ptsEff1`、`upgradeEffect('l3',11)`、`l3-44`、`l3-65+tmp.l3.singEff1`、`inChallenge('l3',11)` | 点数 Gen | **中**：改 l3 总量效果会直接改全局点数曲线 |

### 3.2 `tmp.l3.*` / `layers.l3.*` 的读取

| 文件:行 | 内容 | 用途 |
|---|---|---|
| `mod.js:57` | `tmp.l3.ptsEff1` | `getPointGen` × |
| `mod.js:76` | `tmp.l3.singEff1` | `getPointGen` 指数（仅 l3-65） |
| `mod.js:87` | `layers.l3.challenges[11].dPower()` | 挑战内点数改写 |
| `layer1.js:304,306` | `layers.l3.challenges[11].dPower()` | 挑战内复制器改写 |
| `layer1.js:1255` | `tmp.l3.ptsEff3` | l1 自动购买阈值 |
| `layer2.js:137` | `tmp.l3.ptsEff2` | 转生点数乘区 |
| `layer2.js:1461` | `tmp.l3.ptsEff3` | l2 自动购买阈值 |
| `layer3.js:149` | `tmp.l3.singAvail`（自用） | 自动奇点 |
| `layer3.js:634` | `tmp.l3.singAvail`、`layers.l3.challenges[11].dPower()` | 挑战 UI |
| `layer3.js:640` | `layers.l3.singMult()` | 挑战 goal |
| `layer4.js:44` | `layers.l3.singEff2()` | l4 攻击力乘区 |
| `layer5.js:83` | `tmp.l3.ptsEff5` | 飞升精华乘区 |
| `layer4.js:1073,1317`；`layer5.js:338` | `layers.l3.color` | 样式 |

### 3.3 结构性/生命周期相关

| 文件:行 | 内容 | 风险 |
|---|---|---|
| `layerSupport.js:188-189` | L3 未定义 `softcap`/`softcapPower` → 默认 `e1e7`/`0.5` | 新增 l3 内容若误定义 softcap 会整体改曲线 |
| `game.js:140-161` | `layerDataReset` **永远保留 `unlocked`** | 虚空成形后 L3 页签仍显示（`l4.unlocked` 保留） |
| `game.js:198-207` | 首次执行某层 reset 时置 `player[layer].unlocked=true`（永久） | 同上 |
| `game.js:319-329` / `utils.js:319-329` | `updateMilestones` 每帧重算：只要 `done()` 重新为真，被清掉的里程碑会自动重发 | l3 里程碑在重置后会自动重发（若奇点达标） |
| `layer2.js:89-95` | `doReset` 特判 `resettingLayer==="l3"`：只保留 `solidIds=[201..205,211..215,221..225,231..235]`（20 个） | **缺口**：`241–245`（固化擢升器MK.I–V）不在保留名单，但 L2「虚空采集器固化」页签 `["upgrades",[20,21,22,23,24]]`（`layer2.js:58-65`）会显示并允许购买它们 → L3 重置会**唯一清掉这 5 个固化升级**（见 §4 bug） |
| `layer4.js:91-108` | l4 重置特判：`layerDataReset("l3",["upgrades","milestones"])` 或全清；`l4-11` 保 sing、里程碑 15 保 storedSecondCore | 虚空下 l4 不可重置 → 死路径 |
| `layer7.js:100-117` | l7 重置同样特判 l3（`layerDataReset("l3", […])`、`l4-11` 保 sing） | 同上 |
| `layer8.js:4772-4798` | l8 重置：`layerDataReset("l3", keep)`，`voidShaped` 时 `keep.push("upgrades")`、l8 里程碑 10 时 `keep.push('milestones')` | 新增 l3 永久状态要加到这里 |
| `layer8.js:4646-4683` | 「侵蚀」页签把「致密点数」列为 7 条侵蚀之一（起点 `ee9`，`layer8.js:4652-4653`） | UI 会显示 L3 侵蚀为「虚空常驻生效」 |
| `tree.js` + `layer3.js:10,152-153` | 树位置：`l3` row 2 / position 0 / branches `['l2']`；`l4.branches=['l3']`（`layer4.js:24`）、`l7.branches=['l3']`（`layer7.js:52`） | 新增页签/层不会动树；但若要给 L3 加“虚空”节点需改 tree |
| `achievements.js`（无重置） | `voidBigReset` 不碰 AC，所以 AC-13/14 在虚空成形后仍算已获得 | 新增“虚空限定”l3 成就需另加，否则不会重触发 |

---

## 4. 虚空成形下的死内容清单（按“伤害”从大到小）

1. **L3 整层（第一道墙）**：`requires` 被抬到 `1e30` 转生点数（`layer3.js:23`）。虚空下转生点数单次 ≈18.7（数据再大也只在 log10 里起作用），且无 `autoPrestige`（全仓库无 `autoPrestige` 定义）→ 需 ~5.35e28 次手点重置。**不是“内容空了”，是“进不去”。**
2. **L3 第二道墙**：即便解决第一道，`getResetGain` 末尾的 `^0.02` 之后**没有任何乘区**，致密点数单次 1~31（转生点数至 `1e1e10` 才 31），而 65 号要 `1e16`、61–64 要 4e8 → 需要 1e14~1e16 次重置。**这是本节最建议先修的地方**：`l2` 有 13 条后置乘区（`layer2.js:162-181`），`l3` 一条都没有。
3. **奇点链全死**：虚空下奇点只有两个理论来源，都被锁死：
   - 路线 A：`l5-22`（自动奇点）。前置 l5 重置需 `1e2620` 转生点数（`layer5.js:29`），且 `l5-14` 需 `1e3135` 转生点数（`layer5.js:215-220`）→ 死。
   - 路线 B：挑战 l3-11（手动压缩）。前置 `l3-65` = `1e16` 致密点数（`layer3.js:635`）→ 死。
   → 连带死亡：71、72、73、74、75（5 个升级）、里程碑 0/1/2/3（4 个）、「黑洞压缩」页签、`singEff1`/`singEff2`、`l4 buyable 22/43`、`l6-102`、`l7` 入口（`requires 1e64` 奇点，`layer7.js:57`）、`l5` buyable 11。
4. **L3 → L4+ 全部悬空**：`l4.requires = 1e47` 致密点数（`layer4.js:29`）。虚空下致密点数 1~31/次 → l4 不可重置 → l5/l6/l7/l8 全部不可达。因此 L3 的 75 号（解锁 l4）、`singEff2`（l4 攻击力）、L3 的复制器/核心/溢出加成（21/22/23/24/72/73/74，目标全是 l4 战斗系统）在虚空下**即使买得起也无意义**。
5. **对已不可达系统的 l3 升级**：42/51/61（l2 增幅器 41–63 的并行购买，而 l2 增幅器 41–74 各 1e4~1e60 转生点数）、52/53/62（l2 增幅器效果，l2-52/63/72 各 1e12/1e17/1e60）、54（复制器，复制器在虚空下仍重建但收益被侵蚀压住）。这些是典型的“可买但无感”候选。
6. **总量效果 3/4/5**：`ptsEff3`（自动购买阈值）只在 `l1.autoUpgrade` 生效（l1 侧还可能触发）；`ptsEff4` **只用于显示**，真正逻辑在 `layer2.doReset:81-86` 重复实现；`ptsEff5` 需要 l5-32 → 恒 1。**三者合计 = 2 行 UI + 一份重复逻辑。**
7. **UI 死块**：「黑洞压缩」页签（奇点显示、singEff1/2、挑战、第 7 行、里程碑 0–3）全部不可达；`主页` 的“总量效果 5”行（l5-32 不可达）永远不显示；`l3.unlocked()`（`layer3.js:708`）不是 TMT 层显示判据（层显示走 `layerShown`），形同虚设。
8. **成就层不复位**：AC-13/AC-14（`achievements.js:62-75`）在虚空成形前必已获得，虚空后不再重触发——不是 bug，但意味着“虚空限定成就”必须另加。

### 4.1 本次审计发现的 Bug / 死代码

| # | 位置 | 问题 | 影响 |
|---|---|---|---|
| B1 | `layer3.js:467-473`、`486-492` | `if (!hasUpgrade("l4", 72)) base.min(10);` —— Decimal 不可变，`.min()` 结果被丢弃；**预期的硬上限 10 从未生效** | l3-52/53 效果实际无上限；配合 l4-72 的 `×4` 可以无限增长（若 l4 可达） |
| B2 | `layer3.js:551-552` 描述 vs `layer1.js:280` | 54 号描述“复制器获取速度^2”，代码是 `a = a.mul(2)` | 文案与实现不符（AGENTS“描述即契约”要求） |
| B3 | `layer2.js:164` | 虚空 1e30 重映射位于 `erosion`（162）之后 → 触发需要 `log10(raw)≥30^50=7.179e73`，**死代码** | 原本可能想给 L3 的 1e30 门槛铺“跨过后给 2e44 转生点数”的路，实际不存在 |
| B4 | `layer1.js:245` + `layer1.js:260-262` | 虚空侵蚀软上限分支（`gain>=1e100`）同样位于侵蚀之后 → 死代码；`erosionSoftcapActive()` 恒 false | 主界面“额外侵蚀软上限”提示永不出现 |
| B5 | `layer3.js:86-94` vs `layer2.js:81-86` | `ptsEff4` 与 `l2.doReset` 的保留里程碑逻辑是两份独立实现（阈值 1/2/8/64/1024/32768 重复） | 改阈值必脱同步 |
| B6 | `layer2.js:90-93` | L3 重置保留的 `solidIds` 只有 20 个（201–205/211–215/221–225/231–235），**不含 241–245（固化擢升器MK.I–V）**；而「虚空采集器固化」页签显示 row 24（`layer2.js:63`） | L3 重置会单独清掉这 5 个固化升级；与 AGENTS“致密重置会保留所有虚空采集器固化升级”的表述冲突（AGENTS 未列 241–245） |
| B7 | `layer3.js:708` | 层级 `unlocked()` 只写 `tmp.l3.unlocked`，TMT 的层显示/可玩判定用 `layerShown()`/`player[layer].unlocked`（`utils.js:303-306`） | 死代码（同理 l2/l5/l6/l7/l8 的 `unlocked()`） |
| B8 | `layer5.js:611,655` | `layerDataReset("l3", true)` —— `keep` 传了布尔值，`for…in` 不迭代 → 实际等价全清 | 挑战 31/32 进入会静默清空 L3 全部状态（含未来新增字段）；可读性/维护性 bug |
| B9 | `layer3.js:639-641` + `636-638` | 挑战 11 的 `goal()` 与 `canComplete()===false` 矛盾：goal 永不被使用 | 死配置；若未来想改成“达标即完成”只需删 `canComplete` |
| B10 | `layer3.js:100-106` | `singEff1` 上限写死 `cap=1.2`，`sing` 再大也 ≤1.2；而 `sing` 在常规流程能到 `e1.27e9` 量级（参考存档） | 数值天花板极低但描述未提；虚空下奇点=0 时该效果恒 1 |
| B11 | `layer8.js:856` | `if(player.l8.voidShaped && (!player.l8.voidShapeAnimRunned)) return n(0.02)` —— 该分支返回的是 `erosionInterval`，与实际 `setInterval` 无关 | 死分支（不影响；`erosionInterval` 在虚空下无周期重置） |

---

## 5. 给设计者的建议（3–6 条，小范围、可复用现有函数）

1. **先修“进得去”，再谈内容（最高优先）**：`layer3.js:23` 的 `voidShaped ? 1e30 : 1e19` 与 `layer3.js:58` 的 `^0.02` 合起来使 L3 完全不可达。最小改法（任选其一，建议先算再改）：
   - 把虚空门槛改成“首轮 1e19，`player.l3.total>0` 后 1e30”，让 L3 至少能开一次；
   - 或者把 `layer2.js:164` 的 1e30 重映射移到 `layer2.js:162`（侵蚀）之前，并让 l2 在跨越 1e30 时真的产出 `~2e44` 转生点数（这样 `layer3.js:23` 的 1e30 才有设计闭环）。
   > 注意 AGENTS 三大守则：这类改动必须先 `idle_lab` 细颗粒模拟 3–10 分钟验证，不能靠公式外推。
2. **给 L3 补一条“侵蚀之后”的乘区（虚空专属）**：仿照 `l2` 的写法（`layer2.js:162-181`，十几条后置乘区），在 `layer3.js:58` 之后、`return gain.floor()` 之前插入一个 `voidShaped` 分支，例如 `gain = gain.mul(layers.l3.voidDenseMult())`，`voidDenseMult()` 基于 `player.l2.points` / `player.l1.voidMine` / 新增虚空计数——这是**一条改动让 35 个现有升级全部重新有意义**的地方。可复用的计算口径：`ptsEff1/ptsEff2` 的 `total` 反馈、`singMult` 的乘区结构。（注：§0.1 的并发改动已经起了这个头，但被 `l3-81` 的 `total>=1` 解锁条件反锁在第一道墙后面，且量级 `×2` 不够，建议在此基础上把“解锁条件/倍率成长”一起设计。）
3. **把奇点来源从“l5-22 / l3-65 双锁”里解放出来**：挑战 11 的内部逻辑本身**不依赖 l5-22**（`singAvail` 第二分支 `layer3.js:119-124`），只是 `unlocked()`（`layer3.js:635`）把它锁在 l3-65 后面。最小改法：虚空下放宽为 `player.l8.voidShaped || hasUpgrade('l3',65)`，或给「黑洞压缩」页签/挑战加一个虚空专属小按钮（点击=一次 `singAvail` 压缩）。这样 71–75、里程碑 0–3、`singEff1/2` 一次性复活，代码量最小。
4. **给 L3 一个虚空专属被动/自动化**：`passiveGeneration()`（`layer3.js:61-65`）目前只认 `l4` 里程碑 9（虚空下不可达）。可在其中加 `if(player.l8.voidShaped) mult = …`（例如基于 l2 里程碑 6 或 l8 的虚空进度），或复用 L2 已有的「自动获取 100% 重置可获得的转生点数」范式（`layer2.js:184-190`）。配套：`autoUpgrade()`（`layer3.js:699`）当前只认 l8 里程碑 3，虚空下不可达，建议加虚空判定。
5. **L3 的“永久/虚空状态”要设计好存档位**：按 AGENTS 第 10 条，新状态进 `startData` 并由 `fixSave` 补默认值；同时要决定它在 `voidBigReset`（`layer8.js:658-679`，当前 L3 全清）、`l8.doReset`（`layer8.js:4788-4790`，只 keep upgrades）、`l4/l7.doReset`（`layer4.js:91-108`、`layer7.js:97-117`）中的保留策略——否则新内容会被下一次重置静默清空。可复用 L2 固化升级的“白名单保留”模式（`layer2.js:89-95`）。
6. **顺手修的 4 个小 bug（低风险，建议本轮一起）**：B1（l3-52/53 的 `base.min(10)` 未赋值）、B6（`solidIds` 补 241–245，或从「虚空采集器固化」页签移除 row 24）、B5（`ptsEff4` 与 `l2.doReset` 二选一作为唯一实现）、B2（54 号描述改成 `×2` 或代码改成 `^2`）。

---

## 附录：复核方式与证据

- 本文所有文件名/行号基于当前工作区（`git status` 干净，HEAD = `0a3c1ff rebalanced`；`layer3.js` 在 `0a3c1ff` 中唯一改动就是给 `requires` 加 `voidShaped ? 1e30`，见 `git show 0a3c1ff -- js/layers/layer3.js`）。
- 数值由 `js/technical/break_eternity.js` 在 Node 中按本文公式复算（Decimal 全精度）；仓库已有同类脚本先例：`.idle-sim/probe-softcap.cjs`。
- L3 的关键事实清单（逐条可复核）：
  1. `layer3.js:23` 虚空 `requires=1e30`；`layer3.js:58` 末尾侵蚀；`layer3.js:51-60` 侵蚀之后无任何乘区。
  2. `layer8.js:821-823` 虚空 `erosionEff=0.02`；`layer8.js:929-933` 七条侵蚀强制常驻。
  3. `layer2.js:155-183` 虚空下转生点数重置的后置乘区清单（唯一能让 l2 继续增长的轴）。
  4. `layer4.js:29` `requires=1e47`（L3 是 l4+ 的唯一入口）。
  5. 奇点：`layer3.js:112-125`（`singAvail`）、`layer3.js:630-661`（挑战 11）、`layer5.js:29/215-220`（l5 入口与 l5-14 价格）。
- 参考存档：`savefile/L8 虚空成形之前.txt`（base64 解出的 `player.l2.points≈1.0989e28`、`player.l3.points≈6.996e18`、`player.l3.sing≈3.72e1.27e9`），用于说明常规路径量级；该存档是旧版格式（`l1.voidMine` 等新字段由 `fixSave` 补默认），不代表当前虚空流程。

> 审计范围外、但会影响结论的已知未决点：虚空成形的「七重祝福 2~7」在 `layer8.js:646-655` 的注释中标注为“待定”，若后续实装可能改变 L3 的可达性；本审计只描述**当前代码**。
