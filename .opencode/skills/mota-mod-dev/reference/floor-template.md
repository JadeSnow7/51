# 楼层模板

楼层文件位于 `project/floors/MT{N}.js`，以 `main.floors.MT{N} = {...}` 赋值。本文档记录完整字段、最小模板和常见事件模板。

---

## 完整字段表

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `floorId` | string | ✓ | 楼层ID，与文件名一致（如 `"MT5"`） |
| `title` | string | ✓ | 显示标题（如 `"魔塔 第05层"`） |
| `name` | string | ✓ | 简称（如 `"第 5 层"`） |
| `width` | number | ✓ | 地图宽度（本项目均为 13） |
| `height` | number | ✓ | 地图高度（本项目均为 13） |
| `map` | number[][] | ✓ | 事件层地图，`height × width` 二维数组 |
| `bgmap` | number[][] | — | 背景层地图，同尺寸。默认全0 |
| `fgmap` | number[][] | — | 前景层地图。默认 `[]`（空数组=全0） |
| `canFlyTo` | boolean | — | 可否楼传到此层，默认 true |
| `canFlyFrom` | boolean | — | 可否从此层楼传，默认 true |
| `canUseQuickShop` | boolean | — | 可否使用快捷商店，默认 true |
| `images` | array | — | 楼层图片列表，默认 `[]` |
| `defaultGround` | string | — | 默认地面图块ID（如 `"ground"`） |
| `ratio` | number | — | 区域倍率（0=地下,1=一区,...,4=四区），影响宝石/血瓶效果和商店价格 |
| `bgm` | string | — | 背景音乐文件名 |
| `upFloor` | [x, y] | — | 上楼梯落地坐标 |
| `downFloor` | [x, y] | — | 下楼梯落地坐标 |
| `firstArrive` | array | — | 首次抵达时执行的事件指令数组 |
| `eachArrive` | array | — | 每次抵达时执行的事件指令数组 |
| `parallelDo` | string | — | 并行事件JS代码（每帧执行），默认 `""` |
| `events` | object | — | 坐标事件，键为 `"x,y"`，值为指令数组或事件对象 |
| `changeFloor` | object | — | 楼梯绑定，键为 `"x,y"` |
| `afterBattle` | object | — | 战后事件，键为 `"x,y"` |
| `afterGetItem` | object | — | 拾取道具后事件 |
| `afterOpenDoor` | object | — | 开门后事件 |
| `beforeBattle` | object | — | 战前事件（注意：此字段在楼层文件中通常为空，实际战前逻辑在 functions.js 的 `beforeBattle` 函数中） |
| `autoEvent` | object | — | 自动事件 |
| `cannotMove` | object | — | 移动限制，键为 `"x,y"`，值为方向数组，默认 `{}` |
| `cannotMoveIn` | object | — | 进入限制，同上 |
| `underGround` | boolean | — | 是否为地下层（影响楼传方向），本项目未使用 |

---

## 新建楼层最小模板

可直接复制此模板创建新楼层。将 `MT{N}` 替换为目标编号。

```javascript
main.floors.MT5 = {
    "floorId": "MT5",
    "title": "魔塔 第05层",
    "name": "第 5 层",
    "width": 13,
    "height": 13,
    "map": [
        [ 1,  1,  1,  1,  1,  1,  1,  1,  1,  1,  1,  1,  1],
        [ 1, 87,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  1],
        [ 1,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  1],
        [ 1,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  1],
        [ 1,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  1],
        [ 1,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  1],
        [ 1,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  1],
        [ 1,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  1],
        [ 1,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  1],
        [ 1,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  1],
        [ 1,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0, 88,  1],
        [ 1,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  1],
        [ 1,  1,  1,  1,  1,  1,  1,  1,  1,  1,  1,  1,  1]
    ],
    "bgmap": [
        [17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17],
        [17,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0, 17],
        [17,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0, 17],
        [17,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0, 17],
        [17,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0, 17],
        [17,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0, 17],
        [17,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0, 17],
        [17,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0, 17],
        [17,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0, 17],
        [17,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0, 17],
        [17,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0, 17],
        [17,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0, 17],
        [17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17]
    ],
    "fgmap": [],
    "canFlyTo": true,
    "canFlyFrom": true,
    "canUseQuickShop": true,
    "images": [],
    "defaultGround": "ground",
    "ratio": 1,
    "bgm": "section1.mp3",
    "upFloor": [1, 1],
    "downFloor": [11, 10],
    "firstArrive": [],
    "eachArrive": [],
    "parallelDo": "",
    "events": {},
    "changeFloor": {
        "1,1": { "floorId": ":before", "stair": "upFloor", "time": 0 },
        "11,10": { "floorId": ":next", "stair": "downFloor", "time": 0 }
    },
    "afterBattle": {},
    "afterGetItem": {},
    "afterOpenDoor": {},
    "beforeBattle": {},
    "autoEvent": {},
    "cannotMove": {},
    "cannotMoveIn": {}
};
```

**创建后必须**：在 `data.js` 的 `main.floorIds` 数组中添加 `"MT5"`，否则游戏无法加载该楼层。

---

## changeFloor 楼梯绑定

### :next / :before 用法

`changeFloor` 键为楼梯图块坐标 `"x,y"`，值定义切换目标：

```javascript
"changeFloor": {
    "1,1":  { "floorId": ":before", "stair": "upFloor",   "time": 0 },
    "11,10": { "floorId": ":next",  "stair": "downFloor", "time": 0 }
}
```

| floorId 值 | 含义 | 配合 stair |
|-----------|------|-----------|
| `:next` | 下一层（floorIds 数组中当前层索引+1） | `"downFloor"`（到达目标层的下楼梯位置） |
| `:before` | 上一层（当前层索引-1） | `"upFloor"`（到达目标层的上楼梯位置） |
| 具体ID如 `"MT50"` | 指定楼层 | 指定落地楼梯类型 |

| stair 值 | 含义 |
|---------|------|
| `"upFloor"` | 落地到目标层的 `upFloor` 坐标 |
| `"downFloor"` | 落地到目标层的 `downFloor` 坐标 |
| `:now` | 保持当前坐标 |
| `:flyPoint` | 落地到楼层的 `flyPoint` 坐标 |

### 约定

- 上楼梯（图块87）绑定 `:next` + `downFloor`：向上走，到达上层后站在下楼梯位置
- 下楼梯（图块88）绑定 `:before` + `upFloor`：向下走，到达下层后站在上楼梯位置
- `upFloor:[x,y]` / `downFloor:[x,y]` 定义本层的楼梯落地坐标
- 地下层（MT0）只有向上的楼梯，无 `:before` 绑定

### 自定义切换（事件中）

在事件中用 `changeFloor` 指令切换到指定楼层：

```json
{ "type": "changeFloor", "loc": [6, 7], "floorId": "MT50", "stair": ":now", "direction": "down" }
```

---

## 常见事件模板

### 商店 NPC

在地图上放置蓝商店NPC图块（编号131，配合7/8构成3格宽图形），在对应坐标绑定事件：

```javascript
"events": {
    "6,1": [
        { "type": "setValue", "name": "flag:ratio", "value": "1" },
        { "type": "insert", "name": "商店" }
    ]
}
```

- 先设置 `flag:ratio` 为本楼层的 `ratio` 值（商店价格按区域倍率递增）
- 然后 `insert` 调用公共事件 `"商店"`（定义在 events.js 中）
- `ratio` 值对应区域：1=一区, 2=二区, 3=三区, 4=四区

### 强制战斗 Boss

Boss 房间通常包含：关门（图块81-85）、守卫（怪物图块）、Boss NPC（事件触发）。

**模板**：Boss NPC对话 → 关门 → 强制战斗 → 战后开门

```javascript
"events": {
    "6,2": [
        "\t[骷髅队长,skeletonCaptain]你竟敢闯入我的领地！",
        { "type": "playSound", "name": "开关门" },
        { "type": "setBlock", "number": 81, "loc": [[1,3],[2,3],[3,3]] },
        { "type": "battle", "id": "skeletonCaptain" },
        { "type": "tip", "text": "击败了骷髅队长！" },
        { "type": "openDoor", "loc": [1,3] },
        { "type": "openDoor", "loc": [2,3] },
        { "type": "openDoor", "loc": [3,3] }
    ]
}
```

**进阶**：使用 `setEnemy` 动态修改Boss属性，用 `afterBattle` 处理战后逻辑：

```javascript
"afterBattle": {
    "6,2": [
        { "type": "setValue", "name": "flag:10f战胜骷髅队长", "value": "true" },
        { "type": "playSound", "name": "开关门" },
        { "type": "setBlock", "number": 27, "loc": [[1,3],[2,3],[3,3]] }
    ]
}
```

### 机关门绑定（击败守卫开门）

机关门（编号85）需击败所有关联守卫后自动开启。

**方法一**：在 `autoEvent` 中检测守卫是否被击败：

```javascript
"autoEvent": {
    "1,3": {
        "0": {
            "condition": "core.getBlockCls(1,1) !== 'enemys' && core.getBlockCls(3,1) !== 'enemys'",
            "currentFloor": true,
            "priority": 0,
            "delayExecute": false,
            "multiExecute": false,
            "data": [
                { "type": "openDoor", "loc": [1, 3] },
                { "type": "setBlock", "number": "redKey", "loc": [[1, 3]] }
            ]
        },
        "1": null
    }
}
```

- `condition`：JS表达式，检查守卫坐标的图块不再是 `enemys` 类（即已被击败）
- `currentFloor: true`：仅在当前楼层检测
- `multiExecute: false`：仅执行一次
- `"1": null`：第二个槽位为空

**方法二**：用计数器flag（多个守卫中击败任意一个计数+1，达到总数开门）：

```javascript
"afterBattle": {
    "1,10": [
        { "type": "if", "condition": "flag:32",
          "true":  [{ "type": "openDoor", "loc": [2,9] }],
          "false": [{ "type": "setValue", "name": "flag:32", "operator": "+=", "value": "1" }]
        }
    ],
    "3,10": [
        { "type": "if", "condition": "flag:32",
          "true":  [{ "type": "openDoor", "loc": [2,9] }],
          "false": [{ "type": "setValue", "name": "flag:32", "operator": "+=", "value": "1" }]
        }
    ]
}
```

### 楼梯绑定

在 `map` 中放置楼梯图块，在 `changeFloor` 中绑定：

```javascript
"map": [
    // ... 第1行第1列放 87 (上楼梯)
    // ... 第10行第11列放 88 (下楼梯)
],
"upFloor": [1, 1],      // 上楼梯落地坐标
"downFloor": [11, 10],   // 下楼梯落地坐标
"changeFloor": {
    "1,1":  { "floorId": ":before", "stair": "upFloor",   "time": 0 },
    "11,10": { "floorId": ":next",  "stair": "downFloor", "time": 0 }
}
```

### 自动事件

自动事件在条件满足时自动执行，无需玩家踩到特定坐标。

```javascript
"autoEvent": {
    "0,0": {
        "0": {
            "condition": "flag:已触发剧情",
            "currentFloor": true,
            "priority": 0,
            "delayExecute": false,
            "multiExecute": false,
            "data": [
                "\t[旁白]你听到了远处的声响...",
                { "type": "setValue", "name": "flag:已触发剧情", "value": "false" }
            ]
        }
    }
}
```

| 字段 | 说明 |
|------|------|
| `condition` | JS表达式，为true时触发 |
| `currentFloor` | true=仅在当前楼层检测，false=全局检测 |
| `priority` | 优先级，大的先执行 |
| `delayExecute` | true=延迟到当前事件流结束再执行 |
| `multiExecute` | false=仅执行一次，true=条件满足时重复执行 |

### firstArrive / eachArrive

```javascript
"firstArrive": [
    { "type": "tip", "text": "欢迎来到第5层！" },
    { "type": "loadBgm", "name": "section2.mp3" }
],
"eachArrive": [
    { "type": "setValue", "name": "flag:对话能量", "value": "0" }
]
```

- `firstArrive`：首次抵达时执行（仅一次，`core.hasVisitedFloor` 判定）
- `eachArrive`：每次抵达都执行（包括首次）
- 引擎在 `afterChangeFloor` 中先执行 `eachArrive`，再执行 `firstArrive`（后插入先执行）

---

## floorIds 注册流程

新建楼层必须完成以下步骤：

1. **创建楼层文件**：在 `project/floors/` 创建 `MT{N}.js`，赋值 `main.floors.MT{N} = {...}`
2. **注册到 data.js**：在 `data.js` 的 `main.floorIds` 数组中添加 `"MT{N}"`
3. **验证**：运行 `node .opencode/skills/mota-mod-dev/scripts/read-state.mjs`，确认审计结果为"0 未注册楼层"

**未注册后果**：楼层文件存在但未加入 `floorIds`，游戏无法加载该楼层，`core.floors["MT{N}"]` 为 undefined。

**顺序要求**：`floorIds` 数组中的顺序决定 `:next`/`:before` 的楼层导航。楼层文件本身可以按任意顺序创建，但 `floorIds` 中的顺序必须与游戏内的楼层递进关系一致。

---

## map 数组说明

- 尺寸：`height × width`（本项目均为 13×13）
- 外圈一圈（第0行/第12行/第0列/第12列）为墙壁（编号1）
- 内部 11×11 为有效游戏区域
- 楼梯图块：87=上楼梯，88=下楼梯
- 数字编号对照详见 `reference/map-format.md`

## bgmap / fgmap 说明

- `bgmap`：背景层，通常外圈用17（白色装饰），内部用0（使用 defaultGround）
- `fgmap`：前景层，默认为 `[]`（空数组=全0=无前景）
- 需要覆盖效果时（如云雾）在 fgmap 中放置图块编号
