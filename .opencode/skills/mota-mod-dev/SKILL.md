---
name: mota-mod-dev
description: HTML5 魔塔 mod 开发辅助。Use when the user asks to edit 魔塔/mota data, create or modify floors (楼层), add enemies (怪物) or items (道具), write events (事件), adjust map layouts (地图), or balance combat numbers (数值/临界/破防/显伤). Covers the 50层魔塔 project and general HTML5 mota engine modding.
---

# 魔塔 Mod 开发辅助

本 skill 辅助 HTML5 魔塔样板（V2.8.x）的 mod 开发，涵盖数据文件编辑、楼层创建、事件编写、数值平衡四大任务。

!> **每次修改 `project/` 下任何文件前，必须先运行状态提取脚本获取最新项目状态。** 修改后会自动刷新（插件兜底），但修改前需手动确保状态是最新的。

## 第一步：获取项目状态

```bash
node .opencode/skills/mota-mod-dev/scripts/read-state.mjs
```

然后读取 `.opencode/skills/mota-mod-dev/state/summary.md` 获取当前完整的怪物/道具/楼层/数值清单。

状态脚本按文件 mtime 增量更新，仅重新解析变化的文件。输出到 `state/` 目录的 JSON 和 summary.md。

## 项目结构速查

```
project/
├── data.js          # 全塔属性: firstData(勇士初始) / values(全局数值) / flags(开关) / main(楼层列表/资源)
├── enemys.js        # 怪物属性: { 英文ID: {name,hp,atk,def,money,experience,special,...} }
├── items.js         # 道具装备: { 英文ID: {cls,name,text,equip,useItemEffect,...} }
├── maps.js          # 图块注册: { 数字编号: {cls,id,trigger,noPass,doorInfo,...} }
├── icons.js         # 图标索引: { 类别: { 英文ID: 精灵图行号 } }
├── events.js        # 公共事件: { commonEvent: { 中文名: [事件指令数组] } }
├── functions.js     # 脚本函数: { events: { getDamageInfo, win, lose, getSpecials,... } }
├── plugins.js       # 插件: { 插件名: function(){...} }
├── floors/MT*.js    # 楼层文件: main.floors.MT0 = { map, bgmap, fgmap, events, changeFloor,... }
├── materials/       # 素材精灵图 (terrains/animates/enemys/enemy48/npcs/npc48/autotile)
├── images/          # 独立图片 (立绘/贴图/winskin)
├── animates/        # 独立动画
├── bgms/ sounds/    # 音频
└── tilesets/        # 额外素材
```

**数据文件格式**：每个 `.js` 文件以 `var <类型>_<UUID> = {...}` 定义全局变量，`=` 之后的内容是合法 JSON。楼层文件以 `main.floors.MT0 = {...}` 赋值。

## ID 命名约定

| 类别 | 规则 | 示例 |
|------|------|------|
| 怪物 | 驼峰英文 | `greenSlime`, `magicDragon` |
| 道具 | 驼峰英文 | `yellowKey`, `redGem`, `pickaxe` |
| 装备 | `sword{N}` / `shield{N}` | `sword0`~`sword5` |
| 自定义道具 | `I{3XX}` 大写 | `I300`~`I310` |
| 楼层 | `MT{N}` | `MT0`~`MT50` |
| 公共事件 | **中文名** | `加点事件`, `商店` |

## 地图数字编号区间

| 区间 | 用途 |
|------|------|
| 0 | 空/默认地面 |
| 1-20 | 墙壁/地形/自动元件 |
| 21-73 | 道具（钥匙/宝石/血瓶/装备/工具） |
| 81-86 | 门（黄/蓝/红/绿/机关/铁） |
| 87-94 | 楼梯/传送门 |
| 101-104 | 晶体/火/开关 |
| 121-137 | NPC |
| 161-170 | 箭头/灯/箱子 |
| 181-196 | 通配NPC |
| 201-264 | 怪物 |
| 300-310 | 自定义道具 |

## 三层地图结构

每个楼层文件包含三个二维数组（`height × width`）：

- **`map`**（事件层）：核心层，所有可交互元素（怪物/道具/门/NPC/楼梯/墙）
- **`bgmap`**（背景层）：在事件层下方渲染，地面纹理/边界
- **`fgmap`**（前景层）：在事件层上方渲染，云雾/遮罩

渲染顺序：`bgmap` → `map` → `fgmap`。数字对应 `maps.js` 中的编号，`0` = 空。

## 事件指令格式

每条指令是一个 JSON 对象：

```json
{"type": "指令类型", "param1": "...", "param2": "...}
```

常见类型：`text`(显示文章), `choices`(选择项), `setValue`(数值操作), `if`(条件分支), `while`(循环), `changeFloor`(楼层切换), `battle`(战斗), `openDoor`(开门), `setBlock`(转变图块), `function`(自定义JS), `tip`(提示), `playSound`(音效) 等。

文本对话格式：`"\t[标题,图像ID]\b[对话框效果]正文"`，支持 `${表达式}` 求值。

## 四大任务工作流

### 1. 编辑数据文件

修改 `project/` 下的 8 个核心 `.js` 文件。

- **加怪物**：在 `enemys.js` 添加 `{ "newEnemy": {"name":"新怪","hp":100,"atk":50,"def":10,"money":5,"experience":0,"special":0} }`，同时需在 `maps.js` 注册数字编号（201-264区间），在 `icons.js` 添加图标索引，在 `materials/enemys.png` 追加素材
- **加道具**：在 `items.js` 添加道具定义，`maps.js` 注册编号，`icons.js` 添加图标
- **改数值**：`data.js` 的 `values` 对象（宝石/血瓶/破甲/反击等全局参数），`firstData.hero`（勇士初始属性）
- **改开关**：`data.js` 的 `flags` 对象（状态栏显示项/负伤/加点等）

详见 `reference/data-schema.md`。

### 2. 编辑/创建楼层

- **新建楼层**：在 `project/floors/` 创建 `MT{N}.js`，赋值 `main.floors.MT{N} = {...}`，**必须**同时在 `data.js` 的 `main.floorIds` 数组中注册
- **楼层结构**：`floorId` / `title` / `name` / `width` / `height` / `map` / `bgmap` / `fgmap` / `events` / `changeFloor` / `firstArrive` / `autoEvent` / `ratio` / `bgm`
- **绑定楼梯**：在 `map` 中放置楼梯图块(87/88)，在 `changeFloor` 中绑定 `{"x,y": {"floorId": ":next", "stair": "downFloor"}}`
- **绑定机关门**：放置机关门+守卫，右击绑定（编辑器中）或手动在门的 `doorInfo` 中关联

详见 `reference/floor-template.md` 和 `reference/map-format.md`。

### 3. 编写事件

事件存在于楼层文件的 `events`/`autoEvent`/`firstArrive`/`afterBattle` 等字段，以及 `events.js` 的公共事件中。

- **坐标事件**：楼层 `"events": {"7,10": [指令数组]}`，勇士走到该点触发
- **自动事件**：楼层 `"autoEvent": {"0,0": {"condition": "flag:xxx", "data": [指令数组]}}`，条件满足自动执行
- **公共事件**：`events.js` 的 `commonEvent`，通过 `core.insertCommonEvent("事件名")` 调用
- **自定义事件**：用 `core.registerEvent("type", fn)` 注册，事件流中用 `{"type":"type",...}` 触发

详见 `reference/event-instructions.md`。

### 4. 数值平衡设计

**核心公式**（`functions.js:getDamageInfo`）：

```
最终伤害 = 战前额外伤害 + (回合数-1) × 每回合战斗伤害 + 回合数 × 反击伤害 - 护盾 + 仇恨 + 固伤
回合数 = ceil(怪物HP / max(勇士攻击 - 怪物防御, 0))
```

**关键概念**（详见 `reference/glossary.md`）：
- **临界**：加多少攻击能降一档战损（`nextCriticals`）
- **破防**：勇士攻击 > 怪物防御，否则不可战斗
- **显伤**：地图上显示的战损，部分特殊属性不计入
- **27种特殊属性**：先攻/魔攻/坚固/连击/破甲/反击/净化/模仿/吸血/领域/夹击/仇恨/阻击/自爆/无敌/退化/固伤/重生/激光/光环/支援/捕捉等

调整数值时务必运行状态脚本查看当前怪物清单和勇士属性，确保修改不与现有数据冲突。

## 测试工作流

```bash
# 1. 启动本地服务（保持运行）
python3 server.py
# 或 Windows: 启动服务.exe

# 2. 浏览器打开
# 游戏: http://127.0.0.1:1055/index.html
# 编辑器: http://127.0.0.1:1055/editor.html

# 3. F12 控制台调试
core.status.hero.atk          # 当前攻击力
core.status.floorId           # 当前楼层
core.material.enemys          # 所有怪物
core.getDamageInfo('greenSlime')  # 查看战损
```

## 常见陷阱

1. **value 字段冲突**：怪物的 `value`/`atkValue`/`defValue`/`n` 被多种特殊属性共用，一个怪物不应同时设置多个使用同一字段的特殊属性
2. **显伤不计入**：自爆/退化/中毒/衰弱/诅咒/领域/夹击/阻击/激光的伤害不计入显伤，需用说明文字提醒玩家
3. **自动存档失效**：使用"碰触事件"或"覆盖触发器+天降强制战斗"实现开门/战斗时不自动存档，优先使用批量战前/战后事件
4. **ID 重复**：怪物/道具的英文名不应重复，否则事件编辑器中文替换失效
5. **楼层未注册**：新建楼层文件必须加入 `data.js` 的 `main.floorIds`，否则游戏无法加载
6. **maps.js 与 icons.js 不同步**：新增图块需同时注册两处，否则显示为红色问号
7. **坚固无法破防**：坚固怪物只能打1血/回合，需靠固伤/吸血/反击等特殊机制
8. **护盾不抵消仇恨/固伤**：这两个属性在扣护盾之后追加

## 验证清单

每次修改后检查：

- [ ] 运行 `node .opencode/skills/mota-mod-dev/scripts/read-state.mjs`，查看 summary.md 审计结果
- [ ] 新增的 ID 未与现有 ID 重复
- [ ] 新增的地图数字编号未与现有编号冲突
- [ ] 新建楼层已注册在 `main.floorIds`
- [ ] `maps.js` 和 `icons.js` 同步更新
- [ ] 特殊属性的 value 字段无冲突
- [ ] 启动 `server.py` 在浏览器中实际测试

## 参考文档

| 文件 | 内容 | 加载时机 |
|------|------|---------|
| `reference/glossary.md` | 术语表：临界/破防/转换/显伤详细解释 + 27种特殊属性速查 | 需理解战斗机制时 |
| `reference/data-schema.md` | 8个数据文件完整字段schema | 编辑数据文件时 |
| `reference/event-instructions.md` | ~140种事件指令速查 | 编写事件时 |
| `reference/map-format.md` | 三层地图格式 + 数字编号完整表 | 编辑地图时 |
| `reference/floor-template.md` | 楼层模板 + 常见事件模板 | 创建楼层时 |
| `reference/extension-api.md` | register系列API + 函数复写 | 扩展功能时 |
| `reference/numerical-balance.md` | 伤害公式 + 临界计算 + 难度曲线 | 数值平衡时 |
