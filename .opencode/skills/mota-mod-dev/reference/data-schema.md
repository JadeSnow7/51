# 数据文件 Schema

8 个核心数据文件位于 `project/` 下，每个文件以 `var <类型>_<UUID> = {...}` 定义全局变量，`=` 之后为合法 JSON。本文档记录每个文件的完整字段结构。

---

## 1. data.js — 全塔属性

顶层分为 4 个对象：`main` / `firstData` / `values` / `flags`。

### main（全局配置与资源注册）

| 字段 | 类型 | 说明 |
|------|------|------|
| `floorIds` | string[] | 楼层ID列表，新建楼层**必须**在此注册 |
| `floorPartitions` | array | 楼层分区配置，默认空 |
| `images` | string[] | `project/images/` 下的独立图片文件名 |
| `tilesets` | string[] | `project/tilesets/` 下的额外图集 |
| `animates` | string[] | `project/animates/` 下的独立动画名 |
| `bgms` | string[] | `project/bgms/` 下的背景音乐文件名 |
| `sounds` | string[] | `project/sounds/` 下的音效文件名 |
| `fonts` | string[] | 自定义字体文件 |
| `nameMap` | object | 音效/图片中文名映射，如 `"获得道具": "get.wav"` |
| `levelChoose` | array | 难度选择项，每项 `{name, title}` |
| `equipName` | string[] | 装备孔名称列表 |
| `startBgm` | string | 开场BGM文件名 |
| `styles` | object | 界面样式（背景图/按钮/字体/颜色RGBA） |
| `splitImages` | array | 图片切分配置，每项 `{name, width, height, prefix}` |

### firstData（勇士初始与开场）

| 字段 | 类型 | 说明 |
|------|------|------|
| `title` | string | 游戏标题 |
| `name` | string | 工程名 |
| `version` | string | 版本号 |
| `floorId` | string | 初始楼层ID（如 `"MT1"`） |
| `hero` | object | 勇士初始属性（见下表） |
| `startCanvas` | array | 开场画面事件指令数组 |
| `startText` | array | 开场文字事件 |
| `shops` | array | 全局商店定义 |
| `levelUp` | array | 升级配置，每项 `{need, title, action}` |

**hero 子字段**：

| 字段 | 类型 | 说明 |
|------|------|------|
| `image` | string | 勇士行走图文件名 |
| `animate` | boolean | 是否使用行走动画 |
| `name` | string | 勇士名称 |
| `lv` | number | 初始等级 |
| `hpmax` | number | 生命上限（-1=无限） |
| `hp` | number | 初始生命 |
| `manamax` | number | 魔力上限（-1=无限） |
| `mana` | number | 初始魔力 |
| `atk` | number | 初始攻击 |
| `def` | number | 初始防御 |
| `mdef` | number | 初始护盾 |
| `money` | number | 初始金币 |
| `exp` | number | 初始经验 |
| `equipment` | array | 已装备道具ID列表 |
| `items` | object | 初始道具，分 `constants`/`tools`/`equips` 三类，键=道具ID，值=数量 |
| `loc` | object | 初始位置 `{direction, x, y}` |
| `flags` | object | 勇士专属开关 |
| `followers` | array | 跟随者列表 |
| `steps` | number | 初始步数 |

### values（全局数值参数）

| 字段 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `lavaDamage` | number | 100 | 熔岩每步伤害 |
| `poisonDamage` | number | 10 | 中毒每步伤害 |
| `weakValue` | number | 20 | 衰弱下降值（≥1为数值，<1为比例） |
| `redGem` | number | 1 | 红宝石攻击增量 |
| `blueGem` | number | 1 | 蓝宝石防御增量 |
| `greenGem` | number | 5 | 绿宝石护盾增量 |
| `redPotion` | number | 50 | 红血瓶生命增量 |
| `bluePotion` | number | 200 | 蓝血瓶生命增量 |
| `yellowPotion` | number | 500 | 黄血瓶生命增量 |
| `greenPotion` | number | 800 | 绿血瓶生命增量 |
| `breakArmor` | number | 0.9 | 破甲默认比例 |
| `counterAttack` | number | 0.1 | 反击默认比例 |
| `purify` | number | 3 | 净化默认倍数 |
| `hatred` | number | 2 | 每杀一怪增加的仇恨值 |
| `animateSpeed` | number | 200 | 动画速度 |
| `moveSpeed` | number | 50 | 行走速度 |
| `statusCanvasRowsOnMobile` | number | 3 | 竖屏状态栏行数 |
| `floorChangeTime` | number | 0 | 楼层切换时间 |

### flags（全局开关）

| 字段 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `statusBarItems` | string[] | — | 状态栏显示项：`enableFloor`/`enableHP`/`enableAtk`/`enableDef`/`enableMoney`/`enableKeys`/`enableSkill`/`enableMdef`/`enableExp` |
| `extendToolbar` | boolean | false | 拓展装备栏 |
| `flyNearStair` | boolean | true | 楼传需在楼梯旁 |
| `flyRecordPosition` | boolean | false | 楼传记录位置 |
| `itemFirstText` | boolean | false | 道具效果优先显示文字 |
| `equipboxButton` | boolean | false | 装备栏按钮 |
| `enableAddPoint` | boolean | false | 启用加点系统 |
| `enableNegativeDamage` | boolean | false | 允许负伤 |
| `betweenAttackMax` | boolean | false | 夹击伤害不超过怪物攻击 |
| `useLoop` | boolean | true | 临界计算使用循环法 |
| `startUsingCanvas` | boolean | false | 开场使用Canvas |
| `statusCanvas` | boolean | false | 状态栏Canvas化 |
| `enableEnemyPoint` | boolean | true | 启用怪物加点 |
| `enableGentleClick` | boolean | false | 轻按拾取 |
| `ignoreChangeFloor` | boolean | true | 忽略楼层切换 |
| `canGoDeadZone` | boolean | false | 可进入致死区域 |
| `enableMoveDirectly` | boolean | true | 启用瞬移 |
| `enableRouteFolding` | boolean | true | 启用路径折叠 |
| `disableShopOnDamage` | boolean | false | 受伤时禁用商店 |
| `blurFg` | boolean | false | 模糊前景层 |

---

## 2. enemys.js — 怪物属性

每个键为怪物英文ID，值为属性对象。

### 基础字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `name` | string | 中文名 |
| `hp` | number | 生命 |
| `atk` | number | 攻击 |
| `def` | number | 防御 |
| `money` | number | 金币掉落 |
| `experience` | number | 经验掉落 |
| `special` | number \| number[] | 特殊属性编号，可为单个数字或数组（多属性） |

### 可选字段（特殊属性相关）

| 字段 | 类型 | 使用者 | 说明 |
|------|------|--------|------|
| `value` | number | 11吸血/15领域/18阻击/24激光/25光环 | 百分比或固定值 |
| `atkValue` | number | 8反击/21退化/25光环 | 攻击相关数值 |
| `defValue` | number | 7破甲/21退化/25光环 | 防御相关数值 |
| `n` | number | 6N连击/9净化 | 连击次数或净化倍数 |
| `range` | number | 15领域/18阻击/25光环 | 作用范围格数 |
| `zoneSquare` | boolean | 15领域/18阻击/27捕捉 | true=九宫格，false=十字 |
| `add` | boolean | 11吸血/25光环 | 吸血加到自身 / 光环可叠加 |
| `damage` | number | 22固伤 | 固定伤害值 |
| `point` | number | 加点系统 | 战后加点数 |
| `notBomb` | boolean | — | 不可被炸弹炸死 |
| `bomb` | boolean | — | 同 notBomb 的反向 |
| `exp` | number | — | 经验覆盖（别名） |
| `bigImage` | string | — | 大立绘图（如 `"dragon_0.png"`） |
| `displayIdInBook` | string | — | 怪物手册中显示的替代ID |

### special 编号对照（27种）

详见 `reference/glossary.md` 第二节。编号 1-27 对应：先攻/魔攻/坚固/2连/3连/N连/破甲/反击/净化/模仿/吸血/中毒/衰弱/诅咒/领域/夹击/仇恨/阻击/自爆/无敌/退化/固伤/重生/激光/光环/支援/捕捉。

### value 字段冲突

`value`/`atkValue`/`defValue`/`n` 被多种特殊属性共用。**同一怪物不应同时设置使用同一字段的多种特殊属性**，否则数值会互相覆盖。详见 `reference/numerical-balance.md`。

---

## 3. items.js — 道具与装备

每个键为道具英文ID，值为属性对象。

### 通用字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `cls` | string | 类别：`items`(宝石/血瓶) / `tools`(工具) / `constants`(永久道具) / `equips`(装备，用equip字段) |
| `name` | string | 中文名 |
| `text` | string | 描述文本，支持 `${表达式}` 求值 |
| `hideInToolbox` | boolean | 在工具栏中隐藏 |
| `hideInReplay` | boolean | 在录像中隐藏 |

### 拾取效果（踩到自动触发）

| 字段 | 类型 | 说明 |
|------|------|------|
| `itemEffect` | string(JS) | 拾取时执行的JS代码，`core.status.hero.xxx += ...` |
| `itemEffectTip` | string | 拾取时提示文字 |

### 使用效果（手动使用）

| 字段 | 类型 | 说明 |
|------|------|------|
| `useItemEffect` | string(JS) | 使用时执行的JS代码 |
| `useItemEvent` | array | 使用时执行的事件指令数组（与useItemEffect二选一） |
| `canUseItemEffect` | string(JS) | 返回true时才能使用 |

### equip 子结构（装备专用）

```json
"equip": {
    "type": 0,        // 0=武器, 1=防具
    "animate": "sword", // 装备动画类型（武器用）
    "value": {
        "atk": 10,    // 攻击加成
        "def": 0,     // 防御加成
        "mdef": 0     // 护盾加成
    }
}
```

`equip.type`：0=武器（对应装备孔 `nowWeapon`），1=防具（对应 `nowShield`）。`value` 中的键可为 `atk`/`def`/`mdef`，未列出的表示不加成。

---

## 4. maps.js — 图块注册

每个键为数字编号（字符串形式），值为图块定义。

### 通用字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `cls` | string | 类别：`terrains`/`animates`/`items`/`npcs`/`npc48`/`enemys`/`enemy48`/`autotile` |
| `id` | string | 对应 enemys.js/items.js 中的英文ID，或独立ID |
| `noPass` | boolean | 是否不可通行（true=阻挡，false=可走） |
| `trigger` | string \| null | 触发器类型（见下表） |
| `name` | string | 中文显示名（门/NPC常用） |

### trigger 触发器类型

| 值 | 说明 |
|------|------|
| `null` | 无触发器（纯装饰或用events绑定） |
| `openDoor` | 开门（需配 doorInfo） |
| `passNet` | 经过网（血网/毒网等） |
| `pushBox` | 推箱子 |
| `ski` | 滑冰 |
| `oldman` | 老人NPC |
| `trader` | 商人NPC |
| `battle` | 战斗（怪物默认） |
| `getItem` | 拾取道具 |

### doorInfo 结构（门和可破坏墙）

```json
"doorInfo": {
    "time": 120,            // 开门动画时间(ms)
    "openSound": "开关门",   // 开门音效（nameMap中的中文名）
    "closeSound": "开关门",  // 关门音效
    "keys": {               // 所需钥匙 {道具ID: 数量}
        "yellowKey": 1
    },
    "afterOpenDoor": [...]  // 开门后事件（可选）
}
```

机关门(`specialDoor`)的 `keys` 为 `{specialKey: 1}`，需在 maps.js 的 `doorInfo.keys` 中关联守卫坐标而非钥匙。

### 可通行性/不可出入方向

箭头图块(`arrowUp`等)使用 `cannotOut`/`cannotIn` 数组：

```json
"cannotOut": ["left", "right", "down"],  // 不可从此图块向这些方向走出
"cannotIn": ["up"]                       // 不可从这些方向走入此图块
```

`canPass`：设为 `true` 时即使 `noPass:true` 也可在特定条件下通过（如 `flower` 图块）。

### script 字段

部分图块（如 `lava`/`fire`）带有 `script` 字符串，勇士踩到时执行的JS代码。

---

## 5. icons.js — 图标索引

顶层按类别分组，值为 `{ 图块ID: 精灵图行号 }`。

### 类别分组

| 类别 | 对应素材文件 | 说明 |
|------|------------|------|
| `terrains` | `materials/terrains.png` | 地形 |
| `animates` | `materials/animates.png` | 动画图块 |
| `npcs` | `materials/npcs.png` | 32px NPC |
| `npc48` | `materials/npc48.png` | 48px NPC |
| `enemys` | `materials/enemys.png` | 32px 怪物 |
| `enemy48` | `materials/enemy48.png` | 48px 怪物 |
| `items` | `materials/items.png` | 道具 |
| `autotile` | `materials/autotile.png` | 自动元件 |

### hero 特殊结构

`hero` 不是简单的 `{id: 行号}`，而是按方向的行走帧动画：

```json
"hero": {
    "down":  { "loc": 0, "stop": 0, "leftFoot": 1, "rightFoot": 3 },
    "left":  { "loc": 1, "stop": 0, "leftFoot": 1, "rightFoot": 3 },
    "right": { "loc": 2, "stop": 0, "leftFoot": 1, "rightFoot": 3 },
    "up":    { "loc": 3, "stop": 0, "leftFoot": 1, "rightFoot": 3 },
    "height": 48
}
```

- `loc`：该方向在精灵图中的行号
- `stop`/`leftFoot`/`rightFoot`：站立/左脚/右脚的列号
- `height`：精灵高度（32 或 48）

### 同步要求

新增图块时 **必须** 同步更新三处：
1. `maps.js` — 注册数字编号和属性
2. `icons.js` — 添加对应类别的图标行号
3. `materials/` — 在对应精灵图文件中追加素材

任一处缺失会导致图块显示为红色问号或无法交互。

---

## 6. events.js — 公共事件

顶层结构：

```json
{
    "commonEvent": {
        "事件名": [事件指令数组],
        ...
    }
}
```

事件名使用**中文名**（如 `"加点事件"`、`"商店"`、`"对话"`）。

通过 `core.insertCommonEvent("事件名", [参数数组])` 调用。参数通过 `flag:arg1`/`flag:arg2`/... 传递给事件内代码。

### 本项目已有公共事件

| 事件名 | 说明 |
|--------|------|
| `加点事件` | 黄宝石加点，`flag:arg1` 传加点数值 |
| `回收钥匙商店` | 卖钥匙换金币 |
| `游戏说明` | 帮助菜单 |
| `对话` | 老人/商人对话，`flag:arg1`=楼层号，`arg2/arg3`=坐标，`arg4`=是否商人 |
| `商人` | 商人交易，`flag:arg1`=楼层号 |
| `商店` | 祭坛加点商店，`flag:ratio`=区域倍率 |
| `记事本` | 留言簿翻页 |
| `关于游戏` | 版本信息 |

---

## 7. functions.js — 脚本函数

顶层按模块分组，每个模块下为函数定义。

### 模块与函数清单

| 模块 | 函数名 | 参数 | 说明 |
|------|--------|------|------|
| **events** | `resetGame` | (hero, hard, floorId, maps, values) | 重置游戏，读档时最先调用 |
| | `win` | (reason, norank, noexit) | 游戏胜利 |
| | `lose` | (reason) | 游戏失败 |
| | `changingFloor` | (floorId, heroLoc) | 楼层切换中（黑屏时） |
| | `afterChangeFloor` | (floorId) | 楼层切换后（亮屏后） |
| | `flyTo` | (toId, callback) | 楼传，返回false不可飞 |
| | `beforeBattle` | (enemyId, x, y) | 战前事件，返回false取消战斗 |
| | `afterBattle` | (enemyId, x, y, dr) | 战后事件，处理伤害/金币/经验/状态 |
| | `afterOpenDoor` | (doorId, x, y) | 开门后事件 |
| | `afterGetItem` | (itemId, x, y, isGentleClick) | 拾取道具后事件 |
| | `afterPushBox` | () | 推箱子后事件 |
| **enemys** | `getSpecials` | () | 返回27种特殊属性定义数组 |
| | `getEnemyInfo` | (enemy, hero, x, y, floorId) | 获取怪物变化后数据（处理坚固/模仿/光环/支援） |
| | `getDamageInfo` | (enemy, hero, x, y, floorId) | 计算战损，返回 `{mon_hp, mon_atk, mon_def, init_damage, per_damage, hero_per_damage, turn, damage}` 或 null |
| **actions** | `onKeyUp` | (keyCode, altKey) | 键盘按键处理 |
| | `onStatusBarClick` | (px, py, vertical) | 状态栏点击（自绘模式） |
| **control** | `saveData` | (override) | 返回存档数据对象 |
| | `loadData` | (data, callback) | 读档操作 |
| | `getStatusLabel` | (name) | 状态英文名→中文标签 |
| | `triggerDebuff` | (action, type) | 毒衰咒的获得与解除 |
| | `updateStatusBar` | () | 更新状态栏+显伤 |
| | `updateCheckBlock` | (floorId) | 阻激夹域捕捉伤害计算 |
| | `moveOneStep` | (fromX, fromY, callback) | 每走一步后执行 |
| | `moveDirectly` | (x, y, ignoreSteps) | 瞬移，返回true成功 |
| | `parallelDo` | (timestamp) | 并行事件，每帧执行 |
| **ui** | `getToolboxItems` | (cls) | 道具栏显示项 |
| | `drawStatusBar` | () | 自绘状态栏 |
| | `drawStatistics` | () | 统计项目列表 |
| | `drawAbout` | () | 关于页面 |

### getDamageInfo 参数与返回值

**参数**：
- `enemy`：怪物对象（enemys.js 中的定义）
- `hero`：勇士数据覆盖（null时取 `core.status.hero`）
- `x, y`：怪物坐标（查看手册/强制战斗时为 undefined）
- `floorId`：楼层ID（null时取当前层）

**返回值**：

```javascript
{
    mon_hp: number,         // 怪物最终生命
    mon_atk: number,        // 怪物最终攻击
    mon_def: number,        // 怪物最终防御
    init_damage: number,    // 战前额外伤害（先攻+破甲+净化+吸血）
    per_damage: number,     // 每回合怪物对勇士伤害
    hero_per_damage: number, // 每回合勇士对怪物伤害
    turn: number,           // 战斗回合数
    damage: number          // 最终伤害（=init + (turn-1)*per + turn*counter - mdef + 仇恨 + 固伤）
}
```

返回 `null` 表示不可战斗（未破防或无敌属性未持有十字架）。

---

## 8. plugins.js — 插件

顶层结构：

```javascript
var plugins_<UUID> = {
    "插件名": function() {
        // 插件代码
        // this === core.plugin
    },
    ...
}
```

每个插件是一个函数，以 `core.plugin` 为 `this` 被调用。插件中定义的非下划线开头函数会自动转发到 `core` 对象（如 `core.plugin.myFunc` → `core.myFunc`）。

### this._afterLoadResources 模式

`init` 插件是特殊的，在其中定义 `this._afterLoadResources` 会在所有资源加载完毕、游戏开启前执行：

```javascript
"init": function () {
    this._afterLoadResources = function () {
        // 资源加载完毕后、游戏开始前执行
        // 可用于切分图片、初始化UI等
        core.ui.statusBar.init();
    }
}
```

引擎在 `core._afterLoadResources()` 中检查并调用 `core.plugin._afterLoadResources()`（`libs/core.js:489`）。

### 函数复写模式

在插件中可通过原型链复写引擎函数：

```javascript
"override": function () {
    // 复写战斗函数
    events.prototype.battle = function (id, x, y, force, callback) {
        // 自定义战斗逻辑
    }

    // 复写控制函数
    control.prototype.moveAction = function (callback) {
        // 自定义移动逻辑
    }
}
```

详见 `reference/extension-api.md`。

### 本项目已有插件

| 插件名 | 说明 |
|--------|------|
| `init` | 初始化，定义 `_afterLoadResources` |
| `resizeTo11` | 适配 11×11 地图 |
| `statusBar` | 自定义高清状态栏（Canvas绘制） |
| `override` | 复写引擎函数（战斗/移动/穿墙等） |

---

## 文件格式约定

- 全局变量名格式：`var <类型>_<UUID> = {...}`，UUID 在编辑器创建时生成
- `=` 之后的内容必须是合法 JSON（函数文件 functions.js/plugins.js 除外，它们包含可执行JS）
- 楼层文件格式：`main.floors.MT{N} = {...}`，详见 `reference/floor-template.md`
- 编辑器通过 `_server/table/*.comment.js` 定义每个字段的编辑器UI
