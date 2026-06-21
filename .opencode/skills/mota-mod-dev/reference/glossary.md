# 魔塔术语表

魔塔（固定数值 RPG）的数值规划建立在一套严格的术语体系上。修改怪物属性、设计楼层难度前必须理解这些概念。

---

## 一、核心术语（详细解释）

### 临界 (Critical)

**定义**：勇士攻击力需要增加多少点，才能使战损下降一档。

**代码位置**：`libs/enemys.js:223` — `enemys.prototype.nextCriticals(enemy, number, x, y, floorId)`

**返回格式**：`[[临界值, 临界减伤], ...]`
- **临界值** (`critical[0]`)：需要增加的攻击力点数
- **临界减伤** (`critical[1]`)：增加该攻击力后能减少的伤害点数

**计算逻辑**：
1. 调用 `getDamageInfo` 获取当前战损
2. 从当前攻击力+1 开始，逐步增加攻击力（或用二分搜索）
3. 每当战损下降时，记录 `[增加的攻击力, 减少的战损]`
4. 模仿(10)和坚固(3)怪物临界为空数组（无法通过加攻降低战损）

**数值规划意义**：临界是魔塔数值设计的核心。玩家有限的金币/宝石应优先投入到临界效率最高的属性上。设计怪物时，临界过大=打不动，临界过小=无脑加攻即可。

### 破防 (Break Defense)

**定义**：勇士攻击力 > 怪物防御力，即 `hero_atk - mon_def > 0`。

**代码位置**：`project/functions.js:733` — `var hero_per_damage = Math.max(hero_atk - mon_def, 0);`

**未破防**：`hero_per_damage <= 0` 时 `getDamageInfo` 返回 `null`，表示不可战斗。

**过攻 (overAtk)**：未破防时，`_nextCriticals_overAtk` 用二分搜索计算最少需要加多少攻击才能破防。返回 `[需加攻击力, 破防后战损信息]`。

**坚固 (special=3)**：怪物防御被强制设为 `hero_atk - 1`，使 `hero_per_damage = 1`，永远只能造成1点伤害。无法通过加攻改善，只能靠固伤/吸血/反击等特殊机制击杀。

### 转换 (Change Floor)

**定义**：楼层切换，勇士从一个 floorId 移动到另一个。

**代码位置**：`core.changeFloor(floorId, stair, loc, callback)`

**事件指令**：`{"type": "changeFloor", "loc": [x,y], "floorId": "MT5", "stair": "downFloor"}`

**特殊值**：
- `:next` — 下一层（`floorIds` 数组中当前层索引+1）
- `:before` — 上一层（当前层索引-1）

**楼层切换流程**：
1. `changingFloor` (黑屏时) → 2. 加载目标楼层地图 → 3. `afterChangeFloor` (亮屏后)

### 显伤 (Display Damage)

**定义**：地图上怪物头顶显示的伤害数字，即 `getDamageInfo` 返回的 `damage` 字段。

**代码位置**：`libs/control.js:1225` — 遍历地图怪物调用 `nextCriticals` 计算显伤

**显伤 vs 实际战损**：
- 大部分特殊属性（先攻/魔攻/连击/破甲/反击/净化/吸血/光环/仇恨/固伤）的战前伤害**会计入**显伤
- **不计入显伤的**：自爆(战后血变1)、退化(战后扣属性)、中毒/衰弱/诅咒(战后状态)、战前/战后事件中的自定义伤害
- 设计陷阱：如果怪物的真实致死能力来自不计入显伤的属性，玩家会看到"显伤不红却会死"，需用说明文字提醒

### 护盾 (Shield / mdef)

**定义**：勇士的护盾值，战损计算时先扣护盾再扣血。

**代码位置**：`functions.js:776` — `damage -= hero_mdef;`

**例外**：仇恨(17)和固伤(22)在扣护盾**之后**追加（`functions.js:782-788`），即这两个属性无视护盾。

### 战损 (Damage)

**完整公式**（`functions.js:773-788`）：

```
最终伤害 = 战前额外伤害 + (回合数-1) × 每回合战斗伤害 + 回合数 × 反击伤害 - 护盾
         + 仇恨值(如有) + 固伤值(如有)
```

其中：
- **战前额外伤害** = 先攻伤害 + 破甲伤害 + 净化伤害 + 吸血伤害
- **每回合战斗伤害** = `max(怪物攻击 - 勇士防御, 0)` × 连击倍数（魔攻时=怪物攻击）
- **反击伤害** = `floor(反击比例 × 勇士攻击)` × 勇士回合数
- **回合数** = `ceil(怪物HP / max(勇士攻击 - 怪物防御, 0))`

### 负伤 (Negative Damage)

**定义**：`flags.enableNegativeDamage` 为 true 时，战损可以为负数（即战斗后加血）。

**默认**：false，战损最低为0（`functions.js:779-780`）。

---

## 二、27 种特殊属性速查表

| 编号 | 名称 | 代码字段 | 时机 | 计入显伤 | 说明 |
|------|------|---------|------|---------|------|
| 1 | 先攻 | - | 战前 | ✓ | 怪物先打第一回合，`init_damage += per_damage` |
| 2 | 魔攻 | - | 战斗中 | ✓ | 无视勇士防御，`per_damage = mon_atk` |
| 3 | 坚固 | - | 属性修正 | ✓ | `mon_def = hero_atk - 1`，每回合只能打1血 |
| 4 | 2连击 | - | 战斗中 | ✓ | `per_damage *= 2` |
| 5 | 3连击 | - | 战斗中 | ✓ | `per_damage *= 3` |
| 6 | N连击 | `n` | 战斗中 | ✓ | `per_damage *= (n \|\| 4)` |
| 7 | 破甲 | `defValue` | 战前 | ✓ | `init_damage += floor(defValue × hero_def)`，默认比例 `values.breakArmor` |
| 8 | 反击 | `atkValue` | 每回合 | ✓ | `counterDamage += floor(atkValue × hero_atk)`，无视防御，默认 `values.counterAttack` |
| 9 | 净化 | `n` | 战前 | ✓ | `init_damage += floor((n \|\| values.purify) × hero_mdef)`，针对护盾 |
| 10 | 模仿 | - | 属性修正 | ✓ | `mon_atk = hero_atk; mon_def = hero_def` |
| 11 | 吸血 | `value`,`add` | 战前 | ✓ | `vampire_damage = floor(hero_hp × value)`；`add=true` 则加到怪物自身HP |
| 12 | 中毒 | - | 战后 | ✗ | 战后勇士中毒，每步扣 `values.poisonDamage` 血 |
| 13 | 衰弱 | - | 战后 | ✗ | 战后勇士攻防下降 `values.weakValue` |
| 14 | 诅咒 | - | 战后 | ✗ | 战后打怪不获得金币和经验 |
| 15 | 领域 | `range`,`zoneSquare`,`value` | 行走 | ✗ | 经过怪物周围范围时扣血，`updateCheckBlock` 处理 |
| 16 | 夹击 | - | 行走 | ✗ | 走过两只相同怪物中间，血量减半 |
| 17 | 仇恨 | - | 战前 | ✓ | `damage += flag:hatred`；每杀一怪+`values.hatred`，战后释放一半 |
| 18 | 阻击 | `value`,`zoneSquare` | 行走 | ✗ | 经过周围时扣血且怪物后退一格 |
| 19 | 自爆 | - | 战后 | ✗ | 战后勇士血量变成1 |
| 20 | 无敌 | - | 战斗判定 | - | 需持有十字架(`cross`)才能战斗，否则返回 null |
| 21 | 退化 | `atkValue`,`defValue` | 战后 | ✗ | 战后永久扣攻防 |
| 22 | 固伤 | `damage` | 战前 | ✓ | `damage += enemy.damage`，无视护盾 |
| 23 | 重生 | - | 转换楼层 | - | 怪物被击败后转换楼层时复活 |
| 24 | 激光 | `value` | 行走 | ✗ | 经过同行同列时扣血 |
| 25 | 光环 | `value`,`atkValue`,`defValue`,`add`,`range` | 属性修正 | ✓ | 范围内怪物 HP/ATK/DEF 提升%，`add=true`可叠加 |
| 26 | 支援 | - | 战斗 | ✓ | 周围怪被攻击时上前组队，递归计算伤害 |
| 27 | 捕捉 | `zoneSquare` | 行走 | - | 走到周围时强制战斗 |

**特殊属性第五项标记**：`getSpecials` 返回数组的第5个元素为 `1` 时表示"地图类技能"（需遍历全图），目前只有光环(25)和支援(26)。

---

## 三、其他常用术语

| 术语 | 代码 | 说明 |
|------|------|------|
| 漏怪 | `core.hasEnemyLeft(floorId)` | 检测楼层是否还有未击败怪物 |
| 阻激夹域捕捉 | `updateCheckBlock` | 阻击+激光+夹击+领域+捕捉的合称，在 `functions.js:1197` 统一处理 |
| 加点 | `point` / `flag:arg1` | 怪物战后提供的属性加点倍率，传递给公共事件"加点事件" |
| 倍率 | `ratio` | 楼层属性，影响该层宝石/血瓶效果（`itemEffect` 中乘以 `ratio`） |
| 独立开关 | `core.getLocalFlags(prefix)` | 按楼层前缀隔离的变量，切换楼层不影响其他层 |
| 冒号缩写量 | `${status:hp}` `${flag:xxx}` `${item:xxx}` | 事件文本和值块中的变量引用语法 |
| 装备孔 | `main.equipName` | 装备类型数组，最多6项(13x13)或8项(15x15) |
| buff | `core.addBuff('atk', val)` / `getStatus` | 装备百分比加成通过 buff 系统，`getStatus = 基础值 × (1 + buff)` |
| 衰弱 | `flags.weak` | `triggerDebuff` 处理，攻防下降 `values.weakValue` |
| 自动存档 | `core.autosave()` | 踩楼梯/战斗前/开门后自动存档，使用战前/战后事件会保留此功能 |
| 录像 | `core.status.route` | 记录玩家所有操作，如 `up`/`item:pickaxe`/`move:1:2` |
| 重生怪 | `trigger` + 隐藏/显示 | 被击败后隐藏而非删除，转换楼层后重新显示 |
