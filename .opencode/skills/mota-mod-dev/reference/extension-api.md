# 扩展 API

引擎提供 `register` 系列 API 和函数复写机制用于扩展功能。本文档记录完整签名、复写规则和编辑器扩展流程。

---

## register 系列 API

所有 `register` 函数都通过 `core.` 前缀调用（引擎自动转发到各模块原型链）。

### registerEvent — 注册自定义事件

**签名**：`core.registerEvent(type, func)`

**位置**：`libs/events.js:938`

**参数**：
- `type` (string)：事件类型名，对应事件指令的 `type` 字段
- `func` (function)：处理函数，接受 `(data, x, y, prefix)`
  - `data`：事件指令对象（包含 type 和所有自定义参数）
  - `x, y`：当前坐标（可为 null）
  - `prefix`：当前点前缀

**示例**：

```javascript
// 在插件中注册自定义事件
core.registerEvent('myEvent', function (data, x, y, prefix) {
    // data.value 是事件中传入的参数
    core.status.hero.atk += data.value || 0;
    core.drawTip('攻击力+' + (data.value || 0));
    core.events.doAction(); // 继续执行下一条事件
});
```

在事件流中使用：
```json
{"type": "myEvent", "value": 100}
```

**注销**：`core.unregisterEvent(type)`

### registerAction — 注册用户交互行为

**签名**：`core.registerAction(action, name, func, priority)`

**位置**：`libs/actions.js:71`

**参数**：
- `action` (string)：交互类型，如 `ondown`/`onup`/`keyDown`/`keyUp`/`onkeyDown`/`onkeyUp`/`onmove`/`onmousewheel`/`onStatusBarClick`（`onclick` 视为 `ondown`）
- `name` (string)：自定义名称，用于注销；同名注册后者覆盖前者
- `func` (function)：执行函数。返回 `true` 阻止后续低优先级处理器执行
- `priority` (number)：优先级，默认0，大的先执行

**示例**：

```javascript
// 注册键盘按键处理
core.registerAction('keyUp', 'myShop', function (keycode) {
    if (keycode == 54) { // 数字键6
        core.insertCommonEvent('回收钥匙商店');
        return true; // 阻止其他处理器
    }
    return false;
}, 50);
```

**注销**：`core.unregisterAction(action, name)`

### registerAnimationFrame — 注册动画帧

**签名**：`core.registerAnimationFrame(name, needPlaying, func)`

**位置**：`libs/control.js:66`

**参数**：
- `name` (string)：名称，用于注销
- `needPlaying` (boolean)：true=仅在游戏运行时执行，false=标题界面也执行
- `func` (function | string)：每帧执行的函数，或插件中的函数名字符串。接受 `timestamp` 参数（页面加载至今的毫秒数）

**示例**：

```javascript
// 注册自定义动画帧
core.registerAnimationFrame('myAnimation', true, function (timestamp) {
    // 每帧（约16.6ms）执行一次
    if (core.status.floorId == 'MT5') {
        // 在MT5楼层绘制自定义效果
    }
});
```

**注销**：`core.unregisterAnimationFrame(name)`

### registerWeather — 注册天气

**签名**：`core.registerWeather(name, initFunc, frameFunc)`

**位置**：`libs/control.js:2682`

**参数**：
- `name` (string)：天气类型名（如 `"rain"`/`"snow"`/`"fog"`/`"cloud"`/`"sun"`）
- `initFunc` (function)：设置为此天气时的初始化函数，接受 `level` 参数
- `frameFunc` (function)：每帧效果函数，接受 `timestamp` 参数

**示例**：

```javascript
core.registerWeather('sandstorm', function (level) {
    // 初始化沙尘暴
    this.weatherLevel = level;
}, function (timestamp) {
    // 每帧绘制沙尘粒子
    var ctx = core.canvas.fg;
    core.fillRect('fg', 0, 0, core.__PIXELS__, core.__PIXELS__, 'rgba(255,200,100,0.1)');
});
```

**使用**：通过 `core.setWeather('sandstorm', 5)` 或事件指令 `{"type":"setWeather","name":"sandstorm","level":5}` 触发。

**注意**：新天气类型不会自动出现在编辑器的下拉列表中，需修改 `_server/MotaAction.g4` 的 `Weather_List` 规则。

**注销**：`core.unregisterWeather(name)`

### registerSystemEvent — 注册系统事件

**签名**：`core.registerSystemEvent(type, func)`

**位置**：`libs/events.js:298`

**参数**：
- `type` (string)：系统事件名（对应 `maps.js` 中图块的 `trigger` 字段）
- `func` (function)：处理函数，接受 `(data, callback)`
  - `data`：图块事件数据（包含 x, y 等）
  - `callback`：执行完毕后的回调

**示例**：

```javascript
// 注册自定义NPC触发器
core.registerSystemEvent('myNpc', function (data, callback) {
    var x = data.x, y = data.y;
    core.insertAction([
        "\t[自定义NPC,man]你好！",
        { "type": "insert", "name": "对话", "args": [core.status.floorId.substring(2), x, y, 0] }
    ]);
    if (callback) callback();
});
```

在 `maps.js` 中设置图块的 `trigger` 为 `"myNpc"`，勇士踩到时触发。

**注销**：`core.unregisterSystemEvent(type)`

### registerReplayAction — 注册录像行为

**签名**：`core.registerReplayAction(name, func)`

**位置**：`libs/control.js:1607`

**参数**：
- `name` (string)：名称，用于注销
- `func` (function | string)：录像回放函数，接受 `action` 参数（录像中的操作字符串）。返回 `true` 表示成功处理，`false` 表示未处理（交给下一个处理器）

**示例**：

```javascript
// 注册自定义录像行为
core.registerReplayAction('myAction', function (action) {
    if (!action || action.indexOf('myAction:') !== 0) return false;
    var param = action.substring(9);
    // 处理录像中的 myAction:xxx 操作
    core.insertAction([...]);
    return true;
});
```

在录像中记录：`core.status.route.push('myAction:' + param);`

**注销**：`core.unregisterReplayAction(name)`

---

## 函数复写规则

引擎核心函数可通过原型链复写。在 `plugins.js` 的任意插件函数中执行：

### 复写模式

```javascript
"myPlugin": function () {
    // 复写 events 模块的函数
    events.prototype.battle = function (id, x, y, force, callback) {
        // 自定义战斗逻辑
        // 可调用原函数：core.events._originBattle(...)
    };

    // 复写 control 模块的函数
    control.prototype.moveAction = function (callback) {
        // 自定义移动逻辑
    };

    // 复写 enemys 模块的函数
    enemys.prototype.getDamageInfo = function (enemy, hero, x, y, floorId) {
        // 自定义伤害计算
    };

    // 复写 ui 模块的函数
    ui.prototype.drawTip = function (text, id) {
        // 自定义提示
    };

    // 复写 maps 模块的函数
    maps.prototype.noPass = function (x, y, floorId) {
        // 自定义通行性
    };
}
```

### 可复写的模块原型

| 原型 | 对应模块 | 示例函数 |
|------|---------|---------|
| `events.prototype` | 事件系统 | `battle`, `openDoor`, `getItem`, `changeFloor` |
| `control.prototype` | 控制系统 | `moveAction`, `resize`, `autosave`, `_updateStatusBar` |
| `actions.prototype` | 交互系统 | `onKeyDown`, `_getClickLoc` |
| `enemys.prototype` | 怪物系统 | `getDamageInfo`, `getEnemyInfo`, `getDamageString` |
| `ui.prototype` | UI系统 | `drawTip`, `drawChoices`, `drawBook`, `_drawCenterFly` |
| `maps.prototype` | 地图系统 | `noPass`, `generateAndMoveBlock`, `_canMoveDirectly_checkGlobal` |

### 复写注意事项

1. **保留原函数**：复写前保存原函数引用以便调用：
   ```javascript
   var originBattle = events.prototype.battle;
   events.prototype.battle = function (id, x, y, force, callback) {
       // 前置逻辑
       originBattle.call(this, id, x, y, force, callback);
       // 后置逻辑
   };
   ```

2. **`this` 上下文**：复写函数中 `this` 指向对应模块实例（如 `events.prototype` 的函数中 `this` 是 `core.events`）

3. **函数转发**：所有模块的非下划线函数都自动转发到 `core` 对象，所以 `core.battle` 实际调用 `core.events.battle`。复写原型方法后转发自动更新。

---

## register 系列无法直接复写的处理

`registerEvent`/`registerAction` 等函数向内部对象（如 `this.actions`/`this.systemEvents`）添加条目，不能通过原型链复写。替代方案：

### 注册同名覆盖

```javascript
// 覆盖已有事件类型的处理
core.registerEvent('text', function (data, x, y, prefix) {
    // 自定义文本显示逻辑
    // 注意：这会完全替换原有的text指令处理
});
```

`register` 系列内部使用"后注册覆盖前注册"的机制（`unregister` 后再 `push`），同名注册会自动替换旧处理函数。

### 修改内部数据结构

对于 `registerWeather` 等存储在对象中的注册项，可直接操作：

```javascript
// 覆盖已有天气
core.control.weathers['rain'] = {
    initFunc: function (level) { /* ... */ },
    frameFunc: function (timestamp) { /* ... */ }
};
```

---

## 插件编写模式

### 插件结构

```javascript
var plugins_<UUID> = {
    "插件名": function () {
        // this === core.plugin

        // 1. 定义插件函数（非下划线开头会自动转发到 core）
        this.myFunction = function () {
            // 可通过 core.myFunction() 调用
        };

        // 2. 定义内部函数（下划线开头不转发）
        this._internalHelper = function () { ... };

        // 3. 复写引擎函数
        events.prototype.someFunction = function () { ... };

        // 4. 注册自定义事件/行为
        core.registerEvent('myEvent', function (data) { ... });
    }
}
```

### this._afterLoadResources 模式

在 `init` 插件中定义 `this._afterLoadResources`，在所有资源加载完毕、游戏开始前执行：

```javascript
"init": function () {
    this._afterLoadResources = function () {
        // 资源加载完毕后执行
        // 适合：初始化UI、切分图片、注册需要素材的回调

        // 示例：初始化自定义状态栏
        core.ui.statusBar.init();

        // 示例：切分图片
        // core.splitImage(core.material.images.images['myImage.png'], 32, 32);
    }
}
```

引擎在 `core._afterLoadResources()`（`libs/core.js:489`）中检查并调用 `core.plugin._afterLoadResources()`。

### 插件自动加载机制

引擎在 `core._init_plugins()`（`libs/core.js:495`）中遍历 `plugins_<UUID>` 对象的所有属性，将每个函数以 `core.plugin` 为 `this` 调用。之后通过 `core._forwardFunc("plugin")` 将插件中的非下划线函数转发到 `core` 对象。

### 函数转发规则

- 插件中 `this.xxx = function(){}` 且 `xxx` 不以 `_` 开头 → 自动创建 `core.xxx`
- 插件中 `this._xxx = function(){}` → 仅 `core.plugin._xxx` 可访问，不转发
- 转发时若 `core` 上已存在同名函数，会报错并跳转

---

## 编辑器扩展

### MotaAction.g4 新增指令（4步流程）

在事件编辑器（Blockly）中添加自定义事件指令需要修改 `_server/MotaAction.g4`：

**步骤1**：在 `action` 规则中添加新的子规则引用

```
action
    :   ...
    |   myEvent_s        // 添加你的规则
    |   unknown_s
    |   function_s
    ;
```

**步骤2**：定义子规则（在文件末尾附近添加）

```
myEvent_s
    :   '我的事件' BGNL? EvalString Newline
    /* myEvent_s
    tooltip : 我的自定义事件
    helpUrl : /_docs/#/instruction
    default : ['参数值']
    colour : this.dataColor
    var code = '{"type": "myEvent", "value": ' + EvalString_0 + '},\n';
    return code;
    */;
```

- `'我的事件'`：在Blockly中显示的中文标签
- `EvalString`：参数类型（字符串表达式）
- 注释块中的JS代码负责将Blockly块转换为JSON

**步骤3**：如果指令有子结构（嵌套事件数组），需定义 actionList

```
myEvent_s
    :   '我的事件' BGNL? EvalString Newline actionList_m BEND Newline
    /* myEvent_s
    ...
    var code = '{"type": "myEvent", "value": ' + EvalString_0 + ', "data": [\n' + actionList_m_0 + ']},\n';
    return code;
    */;
```

**步骤4**：在插件中注册处理函数

```javascript
core.registerEvent('myEvent', function (data, x, y, prefix) {
    // data.value 是参数
    // data.data 是子事件数组（如有）
    core.events.insertAction(data.data); // 执行子事件
    core.events.doAction(); // 继续主事件流
});
```

### table/*.comment.js 加字段

编辑器表格界面通过 `_server/table/*.comment.js` 定义字段的编辑器UI。

**文件用途**：

| 文件 | 用途 |
|------|------|
| `comment.js` | 道具/怪物/图块/楼层属性表 |
| `data.comment.js` | 全塔属性配置 |
| `events.comment.js` | 公共事件 |
| `functions.comment.js` | 脚本函数 |
| `plugins.comment.js` | 插件 |

**添加新字段示例**（以怪物属性为例，在 `comment.js` 中）：

```javascript
// 在怪物的 _data 中添加新字段
"myCustomField": {
    "_leaf": true,
    "_type": "textarea",          // 编辑器控件类型
    "_range": "typeof(thiseval)=='string'",
    "_docs": "自定义字段说明",
    "_data": "自定义字段"
}
```

**控件类型** (`_type`)：

| 值 | 说明 |
|------|------|
| `textarea` | 文本域 |
| `checkbox` | 复选框 |
| `select` | 下拉选择（配合 `_select.values`） |
| `disable` | 只读显示 |
| `event` | 事件编辑器（配合 `_event` 指定类型） |
| `material` | 素材选择器 |
| `color` | 颜色选择器 |

**动态字段**：`_data` 可以是函数，接收 `key` 参数返回对应配置：

```javascript
"_data": function (key) {
    var known = { "init": {...}, "statusBar": {...} };
    if (known[key]) return known[key];
    return { "_leaf": true, "_type": "textarea", "_template": "...", "_data": "自定义插件" };
}
```

### extensions/ 自动加载

编辑器扩展放在 `_server/` 下的相关目录。项目级的自动加载机制：

1. **插件自动加载**：`project/plugins.js` 中的所有函数在游戏启动时自动执行（`core._init_plugins`）
2. **楼层自动加载**：`project/floors/` 下所有 `.js` 文件自动加载，但必须在 `data.js` 的 `main.floorIds` 中注册
3. **素材自动加载**：`project/materials/`、`project/images/`、`project/animates/` 等目录的文件自动加载，需在 `data.js` 的对应数组中注册

**编辑器修改入口**：通过 `editor_multi.editCommentJs(mod)` 修改 comment.js 文件（`mod` 为文件名标识）。
