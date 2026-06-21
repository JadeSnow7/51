# 数值平衡

伤害计算、临界分析、特殊属性交互和难度曲线设计的完整参考。所有公式引用 `project/functions.js` 的行号。

---

## getDamageInfo 完整公式

**位置**：`functions.js:637` — `getDamageInfo(enemy, hero, x, y, floorId)`

### 计算流程

```
1. 获取勇士属性 (functions.js:648-660)
   hero_hp = max(0, getRealStatus('hp'))
   hero_atk = max(0, getRealStatus('atk'))
   hero_def = max(0, getRealStatus('def'))
   hero_mdef = max(0, getRealStatus('mdef'))

2. 获取怪物属性 (functions.js:664-668)
   enemyInfo = getEnemyInfo(enemy, hero, x, y, floorId)
   mon_hp, mon_atk, mon_def, mon_special = enemyInfo.*

3. 技能处理 (functions.js:670-679)
   - 二倍斩(skill==1): hero_atk *= 2
   - 十字架(cross): 对 zombie/zombieKnight/vampire 攻击翻倍
   - 屠龙匕(knife): 对 magicDragon 攻击翻倍

4. 无敌判定 (functions.js:682-683)
   无敌(20)且无十字架 → return null

5. 战前额外伤害 init_damage = 0 (functions.js:686)
   - 吸血(11): init_damage += floor(hero_hp * enemy.value)  [L689-702]
   - 先攻(1): init_damage += per_damage  [L722]
   - 破甲(7): init_damage += floor(defValue * hero_def)  [L725-726]
   - 净化(9): init_damage += floor((n || purify) * hero_mdef)  [L729-730]

6. 每回合战斗伤害 per_damage (functions.js:705-714)
   per_damage = max(mon_atk - hero_def, 0)
   魔攻(2): per_damage = mon_atk
   2连击(4): per_damage *= 2
   3连击(5): per_damage *= 3
   N连击(6): per_damage *= (n || 4)

7. 反击伤害 counterDamage (functions.js:717-719)
   反击(8): counterDamage += floor(atkValue * hero_atk)

8. 勇士每回合伤害 hero_per_damage (functions.js:733)
   hero_per_damage = max(hero_atk - mon_def, 0)
   hero_per_damage <= 0 → return null (未破防)

9. 回合数 turn (functions.js:739)
   turn = ceil(mon_hp / hero_per_damage)

10. 支援处理 (functions.js:743-770)
    递归计算支援怪伤害，累加到 init_damage 和 turn

11. 最终伤害 (functions.js:774-788)
    damage = init_damage + (turn-1) * per_damage + turn * counterDamage
    damage -= hero_mdef  (扣护盾)
    if (!enableNegativeDamage) damage = max(0, damage)
    仇恨(17): damage += flag:hatred  [L783-785]  (护盾之后追加)
    固伤(22): damage += enemy.damage  [L786-788]  (护盾之后追加)

12. 返回 { mon_hp, mon_atk, mon_def, init_damage, per_damage, hero_per_damage, turn, damage }
```

### 公式总结

```
最终伤害 = 战前额外伤害 + (回合数-1) × 每回合战斗伤害 + 回合数 × 反击伤害
         - 护盾 + 仇恨值 + 固伤值

战前额外伤害 = 先攻伤害 + 破甲伤害 + 净化伤害 + 吸血伤害
每回合战斗伤害 = max(怪物攻击 - 勇士防御, 0) × 连击倍数
反击伤害 = floor(反击比例 × 勇士攻击) × 回合数
回合数 = ceil(怪物HP / max(勇士攻击 - 怪物防御, 0))
```

### 关键行号索引

| 计算项 | 行号 | 代码 |
|--------|------|------|
| 吸血 | 689-702 | `vampire_damage = hero_hp * enemy.value` |
| 每回合伤害 | 705-714 | `per_damage = mon_atk - hero_def` |
| 反击 | 717-719 | `counterDamage = floor(atkValue * hero_atk)` |
| 先攻 | 722 | `init_damage += per_damage` |
| 破甲 | 725-726 | `init_damage += floor(defValue * hero_def)` |
| 净化 | 729-730 | `init_damage += floor((n \|\| purify) * hero_mdef)` |
| 破防判定 | 733-736 | `hero_per_damage = max(hero_atk - mon_def, 0)` |
| 回合数 | 739 | `turn = ceil(mon_hp / hero_per_damage)` |
| 最终伤害 | 774 | `damage = init_damage + (turn-1)*per_damage + turn*counterDamage` |
| 扣护盾 | 776 | `damage -= hero_mdef` |
| 仇恨追加 | 783-785 | `damage += flag:hatred` |
| 固伤追加 | 786-788 | `damage += enemy.damage` |

---

## 临界计算逻辑

**位置**：`libs/enemys.js:223` — `nextCriticals(enemy, number, x, y, floorId)`

**返回格式**：`[[临界值, 临界减伤], ...]`
- 临界值：需增加的攻击力
- 临界减伤：增加该攻击力后减少的战损

### 三种算法

由 `data.js` 的 `flags.useLoop` 控制选择：

#### useLoop (默认，useLoop=true)

循环法：从当前攻击力+1开始，逐步增加攻击力，每次调用 `getDamageInfo` 检查战损是否下降。

```
for (atk = hero_atk + 1; atk <= hero_atk + maxAdd; atk++) {
    newDamage = getDamageInfo(enemy, {atk: atk, ...})
    if (newDamage.damage < oldDamage.damage) {
        criticals.push([atk - hero_atk, oldDamage - newDamage])
        oldDamage = newDamage
    }
}
```

- 优点：实现简单，结果准确
- 缺点：计算量大，适合临界数少的情况
- `number` 参数限制返回的临界数量

#### useBinarySearch

二分搜索法：对于每个目标战损档位，二分搜索最少需要的攻击力。

```
// 对每个可能的回合数 turn，二分搜索使回合数降为 turn 所需的最小攻击力
for (targetTurn = currentTurn - 1; targetTurn >= 1; targetTurn--) {
    minAtk = binarySearch(atk => ceil(mon_hp / (atk - mon_def)) <= targetTurn)
    if (minAtk found) criticals.push([minAtk - hero_atk, damageDiff])
}
```

- 优点：速度快，适合大范围搜索
- 缺点：对特殊属性（连击/反击/先攻等）可能不准确

#### useTurn

回合数法：直接根据回合数变化计算临界。

```
// 每当回合数减少1，计算所需的攻击力增量
currentTurn = ceil(mon_hp / hero_per_damage)
for (turn = currentTurn - 1; turn >= 1; turn--) {
    needAtk = ceil(mon_hp / turn) + mon_def   // 使回合数降为turn所需的攻击力
    add = needAtk - hero_atk
    damageDiff = oldDamage - getDamageInfo(enemy, {atk: needAtk})
    criticals.push([add, damageDiff])
}
```

- 优点：速度最快，O(1)每档
- 缺点：不考虑先攻/反击等战前伤害的变化

### 特殊怪物的临界

| 怪物类型 | 临界结果 |
|---------|---------|
| 模仿(10) | 空数组（攻击力变化怪物也变化） |
| 坚固(3) | 空数组（每回合只能打1血，加攻无效） |
| 魔攻(2) | 正常计算（改变攻击力影响回合数） |
| 未破防 | 返回 `[[破防所需攻击力, 破防后战损]]`（`_nextCriticals_overAtk`） |

---

## 27种特殊属性对显伤的影响

显伤 = 地图上怪物头顶显示的伤害数字 = `getDamageInfo` 返回的 `damage`。

| 编号 | 名称 | 计入显伤 | 影响方式 | 注意事项 |
|------|------|---------|---------|---------|
| 1 | 先攻 | ✓ | `init_damage += per_damage` | 战前多挨一回合 |
| 2 | 魔攻 | ✓ | `per_damage = mon_atk`（无视防御） | 防御力无效 |
| 3 | 坚固 | ✓ | `mon_def = hero_atk - 1` | 每回合只打1血，临界为空 |
| 4 | 2连击 | ✓ | `per_damage *= 2` | |
| 5 | 3连击 | ✓ | `per_damage *= 3` | |
| 6 | N连击 | ✓ | `per_damage *= (n \|\| 4)` | 需设 `n` 字段 |
| 7 | 破甲 | ✓ | `init_damage += floor(defValue * hero_def)` | 按勇士防御比例 |
| 8 | 反击 | ✓ | `counterDamage = floor(atkValue * hero_atk)` | 按勇士攻击比例 |
| 9 | 净化 | ✓ | `init_damage += floor(n * hero_mdef)` | 针对护盾 |
| 10 | 模仿 | ✓ | `mon_atk = hero_atk; mon_def = hero_def` | 临界为空 |
| 11 | 吸血 | ✓ | `init_damage += floor(hero_hp * value)` | `add=true`则加到怪物HP |
| 12 | 中毒 | ✗ | 战后触发 `triggerDebuff('get','poison')` | 每步扣 `poisonDamage` |
| 13 | 衰弱 | ✗ | 战后触发 `triggerDebuff('get','weak')` | 攻防下降 `weakValue` |
| 14 | 诅咒 | ✗ | 战后不获得金币和经验 | |
| 15 | 领域 | ✗ | `updateCheckBlock` 中处理 | 经过周围扣血 |
| 16 | 夹击 | ✗ | `updateCheckBlock` 中处理 | 血量减半 |
| 17 | 仇恨 | ✓ | `damage += flag:hatred` | 在扣护盾后追加，无视护盾 |
| 18 | 阻击 | ✗ | `updateCheckBlock` 中处理 | 扣血+后退 |
| 19 | 自爆 | ✗ | 战后 `hero.hp = 1` | 显伤标记 `+` |
| 20 | 无敌 | — | 返回 null | 需十字架才能打 |
| 21 | 退化 | ✗ | 战后 `hero.atk -= atkValue; hero.def -= defValue` | 显伤标记 `-` |
| 22 | 固伤 | ✓ | `damage += enemy.damage` | 在扣护盾后追加，无视护盾 |
| 23 | 重生 | — | 转换楼层时复活 | 不影响战损 |
| 24 | 激光 | ✗ | `updateCheckBlock` 中处理 | 同行同列扣血 |
| 25 | 光环 | ✓ | 范围内怪物 HP/ATK/DEF 提升% | `getEnemyInfo` 中处理 |
| 26 | 支援 | ✓ | 递归累加支援怪伤害 | `getDamageInfo` 中处理 |
| 27 | 捕捉 | — | 走到周围强制战斗 | 不影响战损 |

### 显伤标记

在怪物手册和地图显伤中，以下特殊属性会在伤害数字后附加标记：

| 标记 | 特殊属性 | 含义 |
|------|---------|------|
| `+` | 自爆(19) | 实际战后血量会变为1，比显示更危险 |
| `-` | 退化(21) | 战后会永久扣属性 |
| `^` | 吸血(11) | 战前会吸取生命 |
| `[b]` | notBomb | 不可被炸弹炸死 |

---

## value 字段冲突矩阵

多种特殊属性共用同一数据字段，**同一怪物不应同时设置使用同一字段的多种特殊属性**。

### value 字段

| 特殊属性 | 用途 | 冲突项 |
|---------|------|--------|
| 11 吸血 | `hero_hp * value` 的比例 | 领域(15)/阻击(18)/激光(24)/光环(25) |
| 15 领域 | 扣血值 | 吸血(11)/阻击(18)/激光(24)/光环(25) |
| 18 阻击 | 扣血值 | 吸血(11)/领域(15)/激光(24)/光环(25) |
| 24 激光 | 扣血值 | 吸血(11)/领域(15)/阻击(18)/光环(25) |
| 25 光环 | HP提升百分比 | 吸血(11)/领域(15)/阻击(18)/激光(24) |

### atkValue 字段

| 特殊属性 | 用途 | 冲突项 |
|---------|------|--------|
| 8 反击 | `floor(atkValue * hero_atk)` | 退化(21)/光环(25) |
| 21 退化 | 战后扣攻击的值 | 反击(8)/光环(25) |
| 25 光环 | ATK提升百分比 | 反击(8)/退化(21) |

### defValue 字段

| 特殊属性 | 用途 | 冲突项 |
|---------|------|--------|
| 7 破甲 | `floor(defValue * hero_def)` | 退化(21)/光环(25) |
| 21 退化 | 战后扣防御的值 | 破甲(7)/光环(25) |
| 25 光环 | DEF提升百分比 | 破甲(7)/退化(21) |

### n 字段

| 特殊属性 | 用途 | 冲突项 |
|---------|------|--------|
| 6 N连击 | 连击次数 | 净化(9) |
| 9 净化 | 护盾倍数 | N连击(6) |

### 安全组合示例

| 组合 | 是否冲突 | 说明 |
|------|---------|------|
| 先攻(1) + 魔攻(2) | 安全 | 无共用字段 |
| 先攻(1) + 2连击(4) | 安全 | 无共用字段 |
| 破甲(7) + 反击(8) | 安全 | 分别用 defValue 和 atkValue |
| 吸血(11) + 中毒(12) | 安全 | 吸血用 value，中毒无字段 |
| 领域(15) + 阻击(18) | **冲突** | 都用 value |
| 反击(8) + 退化(21) | **冲突** | 都用 atkValue |
| 破甲(7) + 退化(21) | **冲突** | 都用 defValue |
| N连击(6) + 净化(9) | **冲突** | 都用 n |

---

## 难度曲线设计建议

### 楼层 ratio（区域倍率）

`ratio` 定义在楼层文件中，影响该层的宝石/血瓶效果和商店价格。

| ratio | 区域 | 楼层范围 | bgm | 倍率效果 |
|-------|------|---------|-----|---------|
| 0 | 地下室 | MT0 | 0f.mp3 | 基础值 |
| 1 | 一区 | MT1-MT10 | section1.mp3 | ×1 |
| 2 | 二区 | MT11-MT20 | section2.mp3 | ×2（商店） |
| 3 | 三区 | MT21-MT30 | section3.mp3 | ×3 |
| 4 | 四区 | MT31-MT40 | section4.mp3 | ×4 |
| — | 末盘 | MT41-MT50 | section5.mp3 | 特殊 |

**宝石/血瓶效果公式**（`items.js` 的 `itemEffect`）：
```
实际增量 = values.xxx * core.status.thisMap.ratio
```
即高区域楼层的宝石给得更多，鼓励玩家往高层探索。

**商店价格公式**（`events.js` 的 `"商店"` 公共事件）：
```
价格 = 20 + 10 * (times+1) * times    (times为已购买次数)
攻击增量 = 2 * flag:ratio
防御增量 = 4 * flag:ratio
```

### 怪物强度梯度

建议按区域递进设计怪物属性：

| 区域 | HP范围 | ATK范围 | DEF范围 | 特殊属性 |
|------|--------|---------|---------|---------|
| 一区(1-10) | 35-100 | 18-65 | 1-15 | 无特殊 |
| 二区(11-20) | 100-300 | 80-380 | 8-130 | 简单(先攻/魔攻/中毒) |
| 三区(21-30) | 300-1000 | 150-500 | 30-360 | 中等(坚固/连击/吸血) |
| 四区(31-40) | 500-5000 | 200-1580 | 50-310 | 复杂(破甲/反击/领域) |
| 末盘(41-50) | 1000-8000 | 380-5000 | 100-1000 | 组合(多属性/Boss) |

### 宝石投放

- **基础原则**：每个区域的总宝石增量应能覆盖该区域怪物的临界需求
- **投放密度**：每层约 3-6 个宝石（红/蓝/绿），2-4 个血瓶
- **区域递进**：高区域宝石增量 = 基础值 × ratio，自动递增
- **临界设计**：在关键怪物前放置黄宝石（加点），让玩家选择攻/防/血
- **避免过度投放**：过多宝石会导致玩家无脑堆属性，失去策略性

### 商店加点策略

- 一区(ratio=1)：攻击+2, 防御+4 — 鼓励加防御
- 二区(ratio=2)：攻击+4, 防御+8 — 攻防均衡
- 三区(ratio=3)：攻击+6, 防御+12 — 防御收益高
- 四区(ratio=4)：攻击+8, 防御+16 — 防御碾压

---

## 装备属性计算

### equip 结构

装备的 `equip.value` 定义基础加成：

```javascript
"equip": {
    "type": 0,       // 0=武器, 1=防具
    "value": {
        "atk": 160,  // 攻击加成
        "def": 0,    // 防御加成
        "mdef": 0    // 护盾加成
    }
}
```

### buff 系统

装备百分比加成通过 buff 系统实现。`core.getStatus` 和 `core.getRealStatus` 的区别：

| 函数 | 公式 | 说明 |
|------|------|------|
| `core.getStatus('atk')` | `hero.atk * (1 + buff.atk)` | 基础值 × (1 + buff比例) |
| `core.getRealStatus('atk')` | `getStatus` + 衰弱等临时减益 | 实际战斗用值 |

### 装备穿戴流程

1. **穿装备**（`loadEquip`）：
   - 将装备ID存入 `flag:nowWeapon`（武器）或 `flag:nowShield`（防具）
   - 执行 `itemEffect`（如 `core.status.hero.atk += 160`）
   - 部分装备设置 flag（如神圣盾设置 `flag:魔法免疫`）

2. **脱装备**（`unloadEquip`）：
   - 反向扣除属性
   - 清除对应 flag

3. **buff 叠加**：
   - `core.addBuff('atk', 0.1)` — 攻击+10%
   - `core.addBuff('def', -0.2)` — 防御-20%（衰弱）
   - buff 是临时的，读档后重置

### getStatus 完整公式

```
实际攻击 = (hero.atk + 装备加成) × (1 + buff.atk)
实际防御 = (hero.def + 装备加成) × (1 + buff.def)
实际护盾 = hero.mdef  (护盾不受buff影响)
```

**衰弱状态**（`flag:weak`）：
- `weakValue >= 1`：直接扣数值 `core.addStatus('atk', -weakValue)`
- `weakValue < 1`：扣比例 `core.addBuff('atk', -weakValue)`（如0.2=减20%）

---

## 常见数值陷阱

### 1. 坚固怪物无法破防

**问题**：坚固(3)怪物 `mon_def = hero_atk - 1`，每回合只能打1血。

**解决**：
- 使用固伤(22)怪物克制（直接扣血）
- 使用吸血(11)怪物（按比例回血）
- 使用高攻击+低回合武器（靠回合数碾压）
- 注意：加攻击力对坚固无效，临界为空

### 2. 护盾不抵消仇恨和固伤

**问题**：仇恨(17)和固伤(22)在扣护盾**之后**追加（`functions.js:782-788`）。

**影响**：
- 勇士护盾100，怪物固伤50，最终伤害 = (其他伤害 - 100) + 50
- 如果其他伤害为0，则最终伤害 = max(0, 0-100) + 50 = 50
- 护盾无法防住仇恨和固伤

**设计建议**：固伤和仇恨怪物的 `value`/`damage` 值不要设太高，否则护盾形同虚设。

### 3. 魔攻无视防御

**问题**：魔攻(2)怪物 `per_damage = mon_atk`，完全无视勇士防御。

**影响**：
- 防御堆再高对魔攻怪也无效
- 只能靠加血量/护盾/减回合数

**解决**：神圣盾设置 `flag:魔法免疫`，在 `updateCheckBlock` 中检查此 flag 可免疫领域/阻击/激光伤害（但战斗中的魔攻伤害**不**被免疫）。

### 4. 显伤不计入的致死属性

**问题**：自爆(19)/退化(21)/中毒(12)/衰弱(13)/诅咒(14)/领域(15)/夹击(16)/阻击(18)/激光(24)的伤害不计入显伤。

**后果**：玩家看到"显伤不红却会死"。

**解决**：在怪物说明文本中明确标注特殊效果（如 `"战斗后生命变成1"`），或在怪物手册的 `text` 中说明。

### 5. 模仿怪物临界为空

**问题**：模仿(10)怪物攻防等于勇士攻防，加攻击力后怪物攻击也增加，战损可能不降反升。

**解决**：不要在模仿怪前放宝石，用固定伤害道具或技能击杀。

### 6. 反击按勇士攻击计算

**问题**：反击(8) `counterDamage = floor(atkValue * hero_atk)`，勇士攻击越高反击越疼。

**影响**：高攻击打反击怪可能比低攻击更亏。

**解决**：降低 `values.counterAttack`（默认0.1=10%），或设计时注意反击怪的临界可能为负（加攻反而增伤）。

### 7. 光环叠加导致数值爆炸

**问题**：光环(25) `add=true` 时可叠加，多个光环怪在范围内会导致怪物属性暴增。

**解决**：
- 限制 `add=true` 的光环怪数量
- 使用 `range` 限制光环范围
- 使用 `zoneSquare=false` 限制为十字范围
- 缓存机制：`getEnemyInfo` 中有光环缓存（`checkBlock.cache`），避免重复计算

### 8. 支援递归导致计算深度

**问题**：支援(26)怪物的伤害递归计算，多层支援会导致 `getDamageInfo` 嵌套调用。

**注意**：
- 支援怪之间不应互相支援（会无限递归）
- `getDamageInfo` 中支援怪的 mdef 传0（护盾只算一次）
- `flag:__extraTurn__` 用于传递回合数

### 9. 吸血加到自身HP导致回合数增加

**问题**：吸血(11) `add=true` 时，`mon_hp += vampire_damage`，导致回合数增加。

**影响**：勇士血量越高，吸血怪越难打（回血更多+回合更多）。

**解决**：注意 `value` 不要设太高（默认0.1-0.3），或用 `add=false`（不加到自身）。

### 10. betweenAttackMax 选项影响夹击

**问题**：`flags.betweenAttackMax = true` 时，夹击伤害不超过两只夹击怪各自的战损。

**用途**：防止夹击伤害过高导致玩家瞬间死亡，但也会让夹击变得不致命。

**默认**：false（夹击伤害 = 当前血量 / 2）。
