# 地图格式

楼层地图由三层二维数组组成，数字编号对应 `maps.js` 中的图块定义。本文档记录完整编号对照、注册机制和通行性规则。

---

## 三层地图结构

每个楼层文件包含三个 `height × width` 的二维数组：

| 层 | 字段 | 渲染顺序 | 用途 |
|----|------|---------|------|
| 背景层 | `bgmap` | 最先（底层） | 地面纹理/边界/装饰 |
| 事件层 | `map` | 中间（核心层） | 所有可交互元素（怪物/道具/门/NPC/楼梯/墙） |
| 前景层 | `fgmap` | 最后（顶层） | 云雾/遮罩/覆盖物 |

渲染顺序：`bgmap` → `map` → `fgmap`。

### 0 值含义

- 三层中数字 `0` 均表示**空**（不渲染该层图块）
- `map` 层为 0 时，该格仅显示 `bgmap` 的内容（地面）
- `bgmap` 为 0 时，该格使用楼层的 `defaultGround`（如 `"ground"`）
- `fgmap` 为空数组 `[]` 时，前景层全为 0

### 尺寸

本项目所有楼层为 **13×13**（含边界墙）。有效游戏区域为内部 11×11。边界一圈为墙壁（编号1）。

---

## 数字编号完整对照表

### 0 — 空

| 编号 | 说明 |
|------|------|
| 0 | 空/默认地面 |

### 1-20 — 墙壁/地形/自动元件

| 编号 | cls | id | noPass | 说明 |
|------|-----|-----|--------|------|
| 1 | animates | yellowWall | true | 黄墙（可破坏） |
| 2 | animates | fakeWall | true | 假墙（可破坏，trigger=openDoor） |
| 3 | animates | fakeWall2 | true | 假墙2（不可破坏，trigger=openDoor） |
| 4 | animates | star | true | 星星（装饰） |
| 5 | animates | lava | true | 熔岩（每步扣血，持snow可清除） |
| 6 | terrains | ice | — | 冰面（滑冰） |
| 7 | terrains | blueShop-left | — | 蓝商店左半 |
| 8 | terrains | blueShop-right | — | 蓝商店右半 |
| 9 | terrains | pinkShop-left | — | 粉商店左半 |
| 10 | terrains | pinkShop-right | — | 粉商店右半 |
| 11 | animates | lavaNet | false | 熔岩网（trigger=passNet） |
| 12 | animates | poisonNet | false | 毒网（trigger=passNet） |
| 13 | animates | weakNet | false | 衰弱网（trigger=passNet） |
| 14 | animates | curseNet | false | 诅咒网（trigger=passNet） |
| 15 | animates | blueWater | true | 蓝水（装饰） |
| 16 | animates | water | true | 水（装饰） |
| 20 | autotile | autotile | true | 自动元件 |

### 21-73 — 道具

| 编号 | id | 说明 |
|------|-----|------|
| 21 | yellowKey | 黄钥匙 |
| 22 | blueKey | 蓝钥匙 |
| 23 | redKey | 红钥匙 |
| 24 | greenKey | 绿钥匙 |
| 25 | steelKey | 铁钥匙 |
| 26 | bigKey | 魔法钥匙 |
| 27 | redGem | 红宝石 |
| 28 | blueGem | 蓝宝石 |
| 29 | greenGem | 绿宝石 |
| 30 | yellowGem | 黄宝石 |
| 31 | redPotion | 红血瓶 |
| 32 | bluePotion | 蓝血瓶 |
| 33 | greenPotion | 绿血瓶 |
| 34 | yellowPotion | 黄血瓶 |
| 35 | sword1 | 铁剑 |
| 36 | shield1 | 铁盾 |
| 37 | sword2 | 银剑 |
| 38 | shield2 | 银盾 |
| 39 | sword3 | 骑士剑 |
| 40 | shield3 | 骑士盾 |
| 41 | sword4 | 圣剑 |
| 42 | shield4 | 圣盾 |
| 43 | sword5 | 神圣剑 |
| 44 | shield5 | 神圣盾 |
| 45 | book | 游戏手册 |
| 46 | fly | 魔杖(楼传) |
| 47 | pickaxe | 镐 |
| 48 | icePickaxe | 破冰镐 |
| 49 | bomb | 炸弹 |
| 50 | centerFly | 瞬移 |
| 51 | upFly | 向上传送 |
| 52 | downFly | 向下传送 |
| 53 | coin | 幸运金币 |
| 54 | snow | 冰魔法 |
| 55 | cross | 十字架 |
| 56 | superPotion | 圣水 |
| 57 | earthquake | 地震卷轴 |
| 58 | poisonWine | 解毒药水 |
| 59 | weakWine | 解衰药水 |
| 60 | curseWine | 解咒药水 |
| 61 | superWine | 万能药水 |
| 62 | knife | 屠龙匕首 |
| 63 | moneyPocket | 钱袋 |
| 64 | shoes | 鞋 |
| 65 | hammer | 圣锤 |
| 68 | lifeWand | 生命魔杖 |
| 69 | jumpShoes | 跳跃靴 |
| 70 | sword0 | 破旧的剑 |
| 71 | shield0 | 破旧的盾 |
| 72 | skill1 | 技能：二倍斩 |
| 73 | wand | 备忘录 |

### 81-86 — 门

| 编号 | id | keys | 说明 |
|------|-----|------|------|
| 81 | yellowDoor | yellowKey:1 | 黄门 |
| 82 | blueDoor | blueKey:1 | 蓝门 |
| 83 | redDoor | redKey:1 | 红门 |
| 84 | greenDoor | greenKey:1 | 绿门 |
| 85 | specialDoor | specialKey:1 | 机关门（需击败守卫） |
| 86 | steelDoor | steelKey:1 | 铁门 |

所有门均为 `cls:animates`，`trigger:openDoor`，`animate:1`，带 `doorInfo` 结构。

### 87-94 — 楼梯/传送门

| 编号 | cls | id | noPass | 说明 |
|------|-----|-----|--------|------|
| 87 | terrains | upFloor | false | 上楼梯 |
| 88 | terrains | downFloor | false | 下楼梯 |
| 89 | animates | portal | false | 传送门 |
| 90 | animates | starPortal | false | 星形传送门 |
| 91 | animates | upPortal | false | 上传送门 |
| 92 | animates | leftPortal | false | 左传送门 |
| 93 | animates | downPortal | false | 下传送门 |
| 94 | animates | rightPortal | false | 右传送门 |

### 101-104 — 晶体/火/开关

| 编号 | cls | id | 说明 |
|------|-----|-----|------|
| 101 | animates | crystalUp | 晶体（上箭头） |
| 102 | animates | crystalBottom | 晶体（下箭头） |
| 103 | animates | fire | 火（可被redWizard推动，canPass:true） |
| 104 | animates | switch | 开关 |

### 121-137 — NPC

| 编号 | cls | id | trigger | 说明 |
|------|-----|-----|---------|------|
| 121 | npcs | oldman | oldman | 老人 |
| 122 | npcs | trader | trader | 商人 |
| 123 | npcs | thief | — | 小偷 |
| 124 | npcs | specialTrader | — | 特殊商人 |
| 125 | npcs | magician | — | 魔术师 |
| 126 | npcs | womanMagician | — | 女魔术师 |
| 127 | npcs | king | — | 作者 |
| 128 | npcs | child | — | 小孩 |
| 129 | npcs | wood | — | 木头 |
| 130 | npcs | pinkShop | — | 粉商店NPC |
| 131 | npcs | blueShop | — | 蓝商店NPC |
| 132 | npcs | princess | — | 公主 |
| 133-137 | npc48 | npc0-npc4 | — | 48px NPC |

### 151-170 — 自动元件/箭头/灯/箱子

| 编号 | cls | id | noPass | 说明 |
|------|-----|-----|--------|------|
| 151 | autotile | autotile1 | true | 自动元件1 |
| 152 | autotile | autotile2 | true | 自动元件2 |
| 153 | autotile | autotile3 | true | 自动元件3 |
| 161 | terrains | arrowUp | false | 上箭头（cannotOut: left/right/down, cannotIn: up） |
| 162 | terrains | arrowDown | false | 下箭头 |
| 163 | terrains | arrowLeft | false | 左箭头 |
| 164 | terrains | arrowRight | false | 右箭头 |
| 165 | terrains | light | false | 灯（outEvent切换为darkLight） |
| 166 | terrains | darkLight | true | 暗灯 |
| 167 | terrains | ski | false | 滑冰（trigger=ski） |
| 168 | terrains | flower | true | 花（canPass:true，特定楼层有事件） |
| 169 | terrains | box | true | 箱子（trigger=pushBox） |
| 170 | terrains | boxed | true | 已推箱子（trigger=pushBox） |

### 181-196 — 通配NPC

| 编号 | cls | id | 说明 |
|------|-----|-----|------|
| 181 | npcs | wlt | 通配NPC（左上） |
| 182 | npcs | wt | 上 |
| 183 | npcs | wrt | 右上 |
| 184 | npcs | wl | 左 |
| 185 | npcs | wc | 中 |
| 186 | npcs | wr | 右 |
| 187 | npcs | wlb | 左下 |
| 188 | npcs | wrb | 右下 |
| 189 | npcs | dlt | 通配NPC（左上，另一组） |
| 190-196 | npcs | dt/drt/dl/dc/dr/dlb/drb | 其他方向 |

### 201-264 — 怪物

| 编号 | cls | id | 编号 | cls | id |
|------|-----|-----|------|-----|-----|
| 201 | enemys | greenSlime | 233 | enemys | goldSlime |
| 202 | enemys | redSlime | 234 | enemys | poisonSkeleton |
| 203 | enemys | blackSlime | 235 | enemys | poisonBat |
| 204 | enemys | slimelord | 236 | enemys | steelRock |
| 205 | enemys | bat | 237 | enemys | skeletonPriest |
| 206 | enemys | bigBat | 238 | enemys | skeletonKing |
| 207 | enemys | redBat | 239 | enemys | skeletonWizard |
| 208 | enemys | vampire | 240 | enemys | redSkeletonCaption |
| 209 | enemys | skeleton | 241 | enemys | badHero |
| 210 | enemys | skeletonSoldier | 242 | enemys | demon |
| 211 | enemys | skeletonCaptain | 243 | enemys | demonPriest |
| 212 | enemys | ghostSkeleton | 244 | enemys | goldHornSlime |
| 213 | enemys | zombie | 245 | enemys | redKing |
| 214 | enemys | zombieKnight | 246 | enemys | whiteKing |
| 215 | enemys | rock | 247 | enemys | blackMagician |
| 216 | enemys | slimeMan | 248 | enemys | silverSlime |
| 217 | enemys | bluePriest | 249 | enemys | swordEmperor |
| 218 | enemys | redPriest | 250 | enemys | whiteHornSlime |
| 219 | enemys | brownWizard | 251 | enemys | badPrincess |
| 220 | enemys | redWizard | 252 | enemys | badFairy |
| 221 | enemys | yellowGuard | 253 | enemys | grayPriest |
| 222 | enemys | blueGuard | 254 | enemys | redSwordsman |
| 223 | enemys | redGuard | 255 | enemys | whiteGhost |
| 224 | enemys | swordsman | 256 | enemys | poisonZombie |
| 225 | enemys | soldier | 257 | enemys | magicDragon |
| 226 | enemys | yellowKnight | 258 | enemys | octopus |
| 227 | enemys | redKnight | 259 | enemys | darkFairy |
| 228 | enemys | darkKnight | 260 | enemys | greenKnight |
| 229 | enemys | blackKing | 261 | enemy48 | angel |
| 230 | enemys | yellowKing | 262 | enemy48 | elemental |
| 231 | enemys | greenKing | 263 | enemy48 | steelGuard |
| 232 | enemys | blueKnight | 264 | enemy48 | evilBat |

### 300-332 — 自定义道具/地形

| 编号 | cls | id | 说明 |
|------|-----|-----|------|
| 300-310 | items | I300-I310 | 自定义道具 |
| 311 | terrains | ground | 地面 |
| 312 | terrains | grass | 草地 |
| 313 | terrains | grass2 | 草地2 |
| 314 | terrains | snowGround | 雪地 |
| 315 | terrains | ground2 | 地面2 |
| 316 | terrains | ground3 | 地面3 |
| 317 | terrains | ground4 | 地面4 |
| 318 | terrains | sand | 沙地 |
| 319 | terrains | ground5 | 地面5 |
| 320 | terrains | yellowWall2 | 黄墙2 |
| 321 | terrains | whiteWall2 | 白墙2 |
| 322 | terrains | blueWall2 | 蓝墙2 |
| 323 | terrains | blockWall | 方块墙 |
| 324 | terrains | grayWall | 灰墙 |
| 325 | terrains | white | 白色 |
| 326 | terrains | ground6 | 地面6 |
| 327 | terrains | soil | 泥土 |
| 328 | terrains | ground7 | 地面7 |
| 329 | terrains | ground8 | 地面8 |
| 330 | animates | unbreakableWall | 不可破坏墙 |
| 331 | items | centerFly3 | 瞬移(3次) |
| 332 | enemys | redWizardRepulse | 高级巫师(阻击) |

---

## 图块注册机制

新增一个图块需要同步更新**三处**：

### 1. maps.js — 注册数字编号和属性

```javascript
"265": {"cls":"enemys","id":"newEnemy"}
```

- 编号选择对应区间（怪物201-264扩展、道具300-310扩展等）
- `cls` 决定素材文件：`enemys`→`materials/enemys.png`，`items`→`materials/items.png` 等
- `id` 对应 enemys.js/items.js 中的英文ID

### 2. icons.js — 添加图标行号

```javascript
"enemys": {
    ...
    "newEnemy": 61   // 在 enemys.png 中的行号（从0开始）
}
```

- 行号 = 该图块在精灵图中的垂直位置（每行32px或48px）
- `autotile` 类别特殊：所有autotile共享行号0

### 3. materials/ — 追加素材

在对应的精灵图PNG文件中追加新行。精灵图宽度固定，每行一个图块。

### 未能同步的后果

| 缺失 | 后果 |
|------|------|
| maps.js 缺失 | 图块无法放置到地图上 |
| icons.js 缺失 | 图块显示为红色问号 |
| materials 缺失 | 图块显示为空白 |

---

## autotile 与 tileset

### autotile（自动元件）

- `cls: "autotile"`，编号 20/151/152/153
- 自动根据相邻同类型图块选择拼接图案
- 素材文件：`materials/autotile.png`（单行多列布局）
- icons.js 中所有autotile行号均为0（自动计算）
- 适合大面积地形（水面/草地等）

### tileset（额外图集）

- 在 `data.js` 的 `main.tilesets` 中注册文件名（如 `"magictower.png"`）
- 素材放在 `project/tilesets/` 目录
- 不占用 maps.js 编号，通过编辑器直接引用
- 适合一次性装饰图块

---

## 可通行性

### noPass 字段

`maps.js` 中每个图块可设 `noPass`：

- `true` — 不可通行（墙/门/水/怪物）
- `false` — 可通行（地面/楼梯/传送门）
- 未设置 — 默认取决于 `cls`：`terrains`默认可通行，其他默认不可通行

### cannotOut / cannotIn

箭头图块(161-164)使用方向限制：

```javascript
"161": {
    "cls":"terrains","id":"arrowUp","noPass":false,
    "cannotOut":["left","right","down"],  // 从此格不能向左/右/下走出
    "cannotIn":["up"]                      // 不能从上方走入此格
}
```

效果：勇士只能从下方进入此格，只能向上方走出。

### canPass

`canPass: true` 表示即使 `noPass: true` 也可在特定条件下通过（如 `flower` 图块用于特定楼层事件）。

### 楼层级移动限制

楼层文件中的 `cannotMove` / `cannotMoveIn` 字段（本项目均未使用，默认为 `{}`）：

```javascript
"cannotMove": { "5,3": ["up", "down"] },      // 坐标5,3不能向上/下移动
"cannotMoveIn": { "5,4": ["up"] }              // 不能从上方进入5,4
```

---

## trigger 触发器

勇士踩到图块时触发的行为，在 `maps.js` 的 `trigger` 字段定义：

| trigger | 触发时机 | 处理函数 |
|---------|---------|---------|
| `null` | 不自动触发 | 需通过 events/坐标事件手动处理 |
| `openDoor` | 踩到门/假墙 | `core.events.openDoor`（检查钥匙/守卫） |
| `passNet` | 踩到网 | `core.events.triggerDebuff`（获得毒/衰/咒状态） |
| `pushBox` | 推箱子时 | `core.events.pushBox` |
| `ski` | 踩到冰面 | `core.events.ski`（滑行到边界） |
| `oldman` | 踩到老人NPC | 触发 `oldman` 系统事件 |
| `trader` | 踩到商人NPC | 触发 `trader` 系统事件 |
| `battle` | 撞击怪物 | `core.events.battle` |
| `getItem` | 踩到道具 | `core.events.getItem` |

怪物(`cls:enemys`/`enemy48`)默认 `trigger:battle`（即使未显式设置）。

---

## doorInfo 结构

门和可破坏墙都带有 `doorInfo`：

```javascript
"doorInfo": {
    "time": 120,               // 开门动画时长(ms)
    "openSound": "开关门",      // 开门音效(nameMap中文名)
    "closeSound": "开关门",     // 关门音效
    "keys": {                   // 所需钥匙 {道具ID: 数量}
        "yellowKey": 1          // 需要1把黄钥匙
    },
    "afterOpenDoor": [...]      // 开门后自动执行的事件（可选）
}
```

机关门(`specialDoor`, 编号85)的 `keys` 为 `{specialKey: 1}`，实际开门条件由编辑器中的守卫绑定决定（需击败关联的所有守卫）。

可破坏墙(`yellowWall`/`fakeWall`)也带 `doorInfo`，`canBreak:true` 时可用镐破坏，`keys` 为空表示无需钥匙但需要工具。
