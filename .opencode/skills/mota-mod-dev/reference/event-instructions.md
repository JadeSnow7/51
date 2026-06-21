# 事件指令速查

从 `_server/MotaAction.g4` 的 `action` 规则提取的事件指令全集。事件指令是 JSON 对象，通过 `type` 字段区分。按功能分为 11 类。

每条格式：`type` | 参数 | 对应API | 说明

---

## 文字/对话

| type | 参数 | API | 说明 |
|------|------|-----|------|
| `text` | 简单形式：仅正文文本 | `core.events.insertAction` | 显示文章。正文为字符串，支持 `\t[标题,图像]` `\b[对话框效果]` |
| `text` | title, image, dialogEffect, px, py, width, code, async, body | 同上 | 完整形式，可指定位置/宽度和异步 |
| `text` | 同上 + textDrawingList(立绘数组) | 同上 | 带立绘的文本。每个立绘：image, reverse, x/y/w/h, crop, opacity, rotation |
| `autoText` | title, image, dialogEffect, time, body | `core.events.insertAction` | 自动消失的文本，time后自动关闭 |
| `scrollText` | time, lineHeight, async, text | `core.events.insertAction` | 滚动文本 |
| `setText` | position, offset, align, bold, titleColor, textColor, background, titlefont, textfont, lineHeight, time, letterSpacing, animateTime | `core.events.setText` | 设置文本框样式 |
| `moveTextBox` | code, px, py, relative, moveMode, time, async | `core.events.moveTextBox` | 移动文本框 |
| `clearTextBox` | code列表 | `core.events.clearTextBox` | 清除指定文本框 |
| `comment` | text | — | 注释，游戏执行时跳过 |
| `tip` | text, icon | `core.events.insertAction` → `core.drawTip` | 顶部提示条，可带图标 |
| `choices` | text, title, image, timeout, width, norecord, **choices**(子选项数组) | `core.events.insertAction` → `core.ui.drawChoices` | 选择项。每个子选项：text, icon, color, need(启用条件), condition(出现条件), norecord, action |
| `confirm` | text, timeout, norecord, defaultYes, **yes**(指令数组), **no**(指令数组) | `core.events.insertAction` | 确认框，是/否两个分支 |

---

## 数据/数值

| type | 参数 | API | 说明 |
|------|------|-----|------|
| `setValue` | name, operator(=,+=,-=,*=,/=,%=), value, norefresh | `core.events.setValue` | 数值操作。name格式：`status:atk`/`flag:xxx`/`item:xxx`/`temp:A` |
| `setEnemy` | id, name(属性名), operator, value, norefresh | `core.events.setEnemy` | 修改怪物属性（全局） |
| `setEnemyOnPoint` | x, y, floorId, name, operator, value, norefresh | `core.events.setEnemyOnPoint` | 修改指定坐标怪物属性 |
| `resetEnemyOnPoint` | x, y, floorId, norefresh | `core.events.resetEnemyOnPoint` | 重置指定坐标怪物 |
| `moveEnemyOnPoint` | fromX, fromY, toX, toY, floorId, norefresh | `core.events.moveEnemyOnPoint` | 移动怪物到指定坐标 |
| `moveEnemyOnPoint` | fromX, fromY, dxy(dx,dy), floorId, norefresh | 同上 | 移动怪物（相对偏移） |
| `setEquip` | id, valueType(equip/value), name, operator, value | `core.events.setEquip` | 修改装备属性 |
| `setFloor` | name(楼层属性名), floorId, value | `core.events.setFloor` | 修改楼层属性 |
| `setGlobalAttribute` | name(font/statusBarColor等), value | `core.events.setGlobalAttribute` | 修改全局属性 |
| `setGlobalValue` | name, value | `core.events.setGlobalValue` | 修改全局数值 |
| `setGlobalFlag` | name, value(布尔) | `core.events.setGlobalFlag` | 修改全局开关 |
| `setNameMap` | name, value | `core.events.setNameMap` | 设置名称映射 |
| `setHeroIcon` | name, noDraw | `core.events.setHeroIcon` | 更换勇士行走图 |
| `update` | doNotCheckAutoEvents | `core.updateStatusBar` | 刷新状态栏 |

---

## 地图

| type | 参数 | API | 说明 |
|------|------|-----|------|
| `show` | x, y, floorId, time, async | `core.events.showBlock` | 显示图块 |
| `hide` | x, y, floorId, remove, time, destruct, async | `core.events.hideBlock` | 隐藏/销毁图块。remove=true删除，destruct=true彻底销毁 |
| `setBlock` | number(图块ID), x, y, floorId, destruct, time, async | `core.events.setBlock` | 设置图块。number可为数字编号或英文ID |
| `turnBlock` | direction, x, y, floorId | `core.events.turnBlock` | 转向图块 |
| `setBlockOpacity` | x, y, floorId, opacity, time, async | `core.events.setBlockOpacity` | 设置图块透明度 |
| `setBlockFilter` | x, y, floorId, blur, hue, grayscale, invert, shadow | `core.events.setBlockFilter` | 设置图块滤镜 |
| `showFloorImg` | x, y, floorId | `core.events.showFloorImage` | 显示楼层图片 |
| `hideFloorImg` | x, y, floorId | `core.events.hideFloorImage` | 隐藏楼层图片 |
| `showBgFgMap` | name(bg/fg), x, y, floorId | `core.events.showBgFgMap` | 显示背景/前景层 |
| `hideBgFgMap` | name(bg/fg), x, y, floorId | `core.events.hideBgFgMap` | 隐藏背景/前景层 |
| `setBgFgBlock` | name(bg/fg), number, x, y, floorId | `core.events.setBgFgBlock` | 设置背景/前景层图块 |
| `openDoor` | x, y, floorId, needKey, async | `core.events.openDoor` | 开门。needKey=false可免钥匙开门 |
| `closeDoor` | x, y, id(门类型ID), async | `core.events.closeDoor` | 关门 |
| `changeFloor` | floorId(:next/:before/具体ID), stair(upFloor/downFloor/:now/:flyPoint), x, y, direction, time | `core.changeFloor` | 切换楼层 |
| `changePos` | x, y, direction | `core.events.changePos` | 改变勇士位置（不换层） |
| `generateMove` | x, y, id, time, keep, fadeInTime, zIndex, async, **steps**(移动方向数组) | `core.maps.generateAndMoveBlock` | 生成并移动图块。steps格式：`["dir:n", ...]` |
| `move` | x, y, time, keep, async, **steps** | `core.events.moveBlock` | 移动图块 |
| `moveAction` | (无) | `core.events.moveAction` | 勇士行动一步（碰墙/触发事件） |
| `moveHero` | time, async, **steps** | `core.events.moveHero` | 移动勇士。steps如 `["up:1","right:2"]` |
| `jump` | fromX, fromY, toX, toY, time, keep, async | `core.events.jumpBlock` | 图块跳跃（绝对坐标） |
| `jump` | fromX, fromY, dxy(dx,dy), time, keep, async | 同上 | 图块跳跃（相对偏移） |
| `jumpHero` | x, y, time, async | `core.events.jumpHero` | 勇士跳跃（绝对坐标） |
| `jumpHero` | dx, dy, time, async | 同上 | 勇士跳跃（相对偏移） |

**steps 移动方向格式**：`"方向:格数"`，如 `"left:2"`。方向支持 up/down/left/right 和 speed(N≥16)。

---

## 流程控制

| type | 参数 | API | 说明 |
|------|------|-----|------|
| `if` | condition, **true**(指令数组), **false**(指令数组) | `core.events.insertAction` | 条件分支。condition为JS表达式字符串 |
| `if` | condition, **true**(指令数组) | 同上 | 条件分支（无else） |
| `switch` | condition, **caseList**(case数组) | `core.events.insertAction` | 多分支。每项：case(值), nobreak, action |
| `for` | name(temp:A), from, to, step, **data**(指令数组) | `core.events.insertAction` | 循环。name必须为 `temp:[A-Z]` |
| `forEach` | name(temp:A), list(JSON数组), **data** | `core.events.insertAction` | 遍历数组 |
| `while` | condition, **data** | `core.events.insertAction` | while循环 |
| `dowhile` | **data**, condition | `core.events.insertAction` | do-while循环 |
| `break` | n(≥1) | `core.events._break` | 跳出n层循环/公共事件 |
| `continue` | n(≥1) | `core.events._continue` | 继续n层循环 |
| `exit` | (无) | `core.events._exit` | 立即结束当前事件 |
| `trigger` | x, y | `core.events.trigger` | 触发指定坐标的事件 |
| `insert` | name(公共事件名), args(参数数组) | `core.insertCommonEvent` | 插入公共事件 |
| `insert` | x, y, which(事件类型), floorId, args | `core.events.insertEvent` | 插入指定坐标的事件 |

---

## 战斗

| type | 参数 | API | 说明 |
|------|------|-----|------|
| `battle` | id(怪物ID) | `core.events.battle` | 强制战斗（按ID） |
| `battle` | x, y | 同上 | 战斗（按坐标） |

---

## 音像

### 音效/音乐

| type | 参数 | API | 说明 |
|------|------|-----|------|
| `playBgm` | name, startTime, keep | `core.playBgm` | 播放BGM |
| `pauseBgm` | (无) | `core.pauseBgm` | 暂停BGM |
| `resumeBgm` | resume | `core.resumeBgm` | 恢复BGM |
| `loadBgm` | name | `core.loadBgm` | 预加载BGM |
| `freeBgm` | name | `core.freeBgm` | 释放BGM |
| `playSound` | name, stop, pitch(30-300), sync | `core.playSound` | 播放音效 |
| `playSound` | name(nameMap中文名), stop, pitch, sync | 同上 | 播放系统音效（中文名） |
| `stopSound` | (无) | `core.stopSound` | 停止音效 |
| `setVolume` | value, time, async | `core.events.setVolume` | 设置音量 |
| `setBgmSpeed` | value(30-300), pitch | `core.setBgmSpeed` | 设置BGM速度 |

### 动画/震动

| type | 参数 | API | 说明 |
|------|------|-----|------|
| `vibrate` | direction, time, speed, power, async | `core.events.vibrate` | 画面震动 |
| `animate` | name, x, y, alignWindow, async | `core.events.animate` | 播放动画（指定位置） |
| `animate` | name, async | 同上 | 播放动画（跟随勇士） |
| `stopAnimate` | doCallback | `core.events.stopAnimate` | 停止动画 |

### 图片

| type | 参数 | API | 说明 |
|------|------|-----|------|
| `showImage` | code, image, reverse, x, y, opacity, time, async | `core.events.showImage` | 显示图片 |
| `showImage` | code, image, reverse, sloc(裁剪x/y/w/h), loc(绘制x/y/w/h), opacity, time, async | 同上 | 显示图片（带裁剪） |
| `showTextImage` | text, code, x, y, lineHeight, reverse, opacity, time, async | `core.events.showTextImage` | 显示文本图片 |
| `hideImage` | code, time, async | `core.events.hideImage` | 隐藏图片 |
| `showGif` | name, x, y | `core.events.showGif` | 显示GIF |
| `moveImage` | code, toX, toY, opacity, moveMode, time, async | `core.events.moveImage` | 移动图片 |
| `rotateImage` | code, centerX, centerY, moveMode, angle, time, async | `core.events.rotateImage` | 旋转图片 |
| `scaleImage` | code, centerX, centerY, moveMode, scale, time, async | `core.events.scaleImage` | 缩放图片 |

### 画面/天气/视角

| type | 参数 | API | 说明 |
|------|------|-----|------|
| `setCurtain` | color, time, moveMode, keep, async | `core.events.setCurtain` | 设置色调 |
| `setCurtain` | time, moveMode, async | 同上 | 恢复色调 |
| `screenFlash` | color, time, times, moveMode, async | `core.events.screenFlash` | 屏幕闪烁 |
| `setWeather` | name(rain/snow/fog/cloud/sun), level(1-10), keep | `core.setWeather` | 设置天气 |
| `setViewport` | x, y, moveMode, time, async | `core.events.setViewport` | 设置视角（绝对） |
| `setViewport` | dx, dy, moveMode, time, async | 同上 | 设置视角（相对） |
| `lockViewport` | lock | `core.events.lockViewport` | 锁定视角 |

### 状态栏/勇士

| type | 参数 | API | 说明 |
|------|------|-----|------|
| `showStatusBar` | (无) | `core.showStatusBar` | 显示状态栏 |
| `hideStatusBar` | toolbox | `core.hideStatusBar` | 隐藏状态栏。toolbox=true保留工具栏 |
| `setHeroOpacity` | opacity, moveMode, time, async | `core.events.setHeroOpacity` | 设置勇士透明度 |

---

## UI 绘制

| type | 参数 | API | 说明 |
|------|------|-----|------|
| `previewUI` | **action**(UI绘制指令数组) | `core.events.previewUI` | 预览UI绘制（不执行游戏事件） |
| `clearMap` | x, y, width, height | `core.clearMap` | 清空画布区域 |
| `setAttribute` | font, fillStyle, strokeStyle, lineWidth, alpha, align, baseline, z | `core.setAttribute` | 设置画布属性 |
| `setFilter` | blur, hue(0-359), grayscale(0-1), invert, shadow | `core.setFilter` | 设置滤镜 |
| `fillText` | x, y, style, font, maxWidth, text | `core.fillText` | 填充文字 |
| `fillBoldText` | x, y, style, strokeStyle, font, text | `core.fillBoldText` | 填充描边文字 |
| `drawTextContent` | text, x, y, maxWidth, color, align, fontSize, lineHeight, bold | `core.ui.drawTextContent` | 绘制文本内容（自动换行） |
| `fillRect` | x, y, width, height, radius, angle, style | `core.fillRect` | 填充矩形 |
| `strokeRect` | x, y, width, height, radius, angle, style, lineWidth | `core.strokeRect` | 描边矩形 |
| `drawLine` | x1, y1, x2, y2, style, lineWidth | `core.drawLine` | 画线 |
| `drawArrow` | x1, y1, x2, y2, style, lineWidth | `core.drawArrow` | 画箭头 |
| `fillPolygon` | x(逗号分隔), y(逗号分隔), style | `core.fillPolygon` | 填充多边形 |
| `strokePolygon` | x, y, style, lineWidth | `core.strokePolygon` | 描边多边形 |
| `fillEllipse` | x, y, a, b, angle, style | `core.fillEllipse` | 填充椭圆 |
| `strokeEllipse` | x, y, a, b, angle, style, lineWidth | `core.strokeEllipse` | 描边椭圆 |
| `fillArc` | x, y, r, start, end, style | `core.fillArc` | 填充弧形 |
| `strokeArc` | x, y, r, start, end, style, lineWidth | `core.strokeArc` | 描边弧形 |
| `drawImage` | image, reverse, x, y, w, h, angle | `core.drawImage` | 绘制图片 |
| `drawImage` | image, reverse, crop(x/y/w/h), draw(x/y/w/h), angle | 同上 | 绘制图片（带裁剪） |
| `drawIcon` | id, frame, x, y, width, height | `core.drawIcon` | 绘制图标 |
| `drawBackground` | background, x, y, width, height | `core.drawBackground` | 绘制背景 |
| `drawSelector` | image, code, x, y, width, height | `core.events.drawSelector` | 绘制闪烁选择框 |
| `drawSelector` | code | 同上 | 清除闪烁选择框 |

---

## 等待/输入

| type | 参数 | API | 说明 |
|------|------|-----|------|
| `sleep` | time(ms), noSkip | `core.events.sleep` | 等待指定毫秒 |
| `wait` | forceChild, timeout, **data**(case数组) | `core.events.wait` | 等待用户操作。case类型：keyboard(keycode,break,action) / mouse(px范围,py范围,break,action) / condition(条件,break,action) / timeout(break,action) |
| `waitAsync` | excludeAnimates, includeSounds | `core.events.waitAsync` | 等待所有异步事件完成 |
| `stopAsync` | (无) | `core.events.stopAsync` | 立即结束所有异步事件 |
| `input` | text | `core.events.input` | 弹窗输入非负整数，结果存入 `flag:input` |
| `input2` | text | `core.events.input2` | 弹窗输入任意文本，结果存入 `flag:input` |

---

## 道具/装备/商店/跟随

| type | 参数 | API | 说明 |
|------|------|-----|------|
| `useItem` | id | `core.useItem` | 使用道具 |
| `loadEquip` | id | `core.items.loadEquip` | 装备道具 |
| `unloadEquip` | pos | `core.items.unloadEquip` | 卸下装备。pos=装备孔索引 |
| `openShop` | id, open | `core.events.openShop` | 打开商店 |
| `disableShop` | id | `core.events.disableShop` | 禁用商店 |
| `follow` | name(行走图) | `core.events.follow` | 添加跟随者 |
| `unfollow` | name | `core.events.unfollow` | 移除跟随者 |

---

## 存档/胜负

| type | 参数 | API | 说明 |
|------|------|-----|------|
| `callBook` | (无) | `core.openBook` | 打开怪物手册 |
| `callSave` | (无) | `core.save` | 打开存档页面 |
| `autoSave` | nohint | `core.control.autosave` | 自动存档 |
| `forbidSave` | forbid | `core.control.setFlag` | 禁止/允许存档 |
| `callLoad` | (无) | `core.load` | 打开读档页面 |
| `win` | reason, norank, noexit | `core.events.win` | 游戏胜利 |
| `lose` | reason | `core.events.lose` | 游戏失败 |
| `restart` | (无) | `core.control.restart` | 回到标题画面 |

---

## 逃生舱（Escape Hatch）

### function_s — 自定义JS脚本

```json
{
    "type": "function",
    "async": false,
    "function": "function(){\n  // 任意JS代码\n  core.status.hero.atk += 100;\n}"
}
```

- `async`：true时不自动执行下一个事件（需手动调用 `core.events.doAction()` 继续）
- `function`：被包裹为 `function(){...}` 的JS代码字符串
- **限制**：请勿使用异步代码（setTimeout回调中无法控制事件流）
- **用途**：无法用现有指令实现的任意逻辑

### unknown_s — 自定义事件类型

```json
{"type": "你自定义的类型名", "data": "任意JSON参数"}
```

- 编辑器接受任何包含 `type` 字段的合法JSON
- 需通过 `core.registerEvent("类型名", function(data, x, y, prefix){...})` 注册处理函数
- **用途**：编辑器不认识的事件类型不会被丢弃，可用来扩展自定义事件

### pass_s — 空行

不产生任何JSON，纯占位符。

---

## 文本格式约定

对话文本中使用以下转义序列：

| 格式 | 说明 | 示例 |
|------|------|------|
| `\t[标题,图像ID]` | 设置说话者和头像 | `\t[老人,oldman]你好` |
| `\t[标题]` | 仅标题无图像 | `\t[旁白]...` |
| `\b[对话框效果]` | 设置对话框样式 | `\b[win]` |
| `${表达式}` | 求值并替换 | `攻击+${core.values.redGem}` |
| `flag:xxx` | 引用flag变量 | `${flag:hatred}` |
| `status:xxx` | 引用勇士属性 | `${status:atk}` |
| `item:xxx` | 引用道具数量 | `${item:yellowKey}` |
| `temp:A` | 临时变量 | `${temp:A}` |

---

## 移动模式（moveMode）

以下指令的 `moveMode` 参数支持：

| 值 | 说明 |
|------|------|
| `linear` | 线性移动 |
| `easeIn` | 缓入 |
| `easeOut` | 缓出 |
| `easeInOut` | 缓入缓出 |
| `back` | 回弹 |
| `bounce` | 弹跳 |
| `elastic` | 弹性 |

---

## 统计

- `action` 规则包含 **143** 个子规则分支
- 产生约 **124** 个不同 `type` 字符串值（部分type有多个语法变体）
- 加上 `function`(自定义JS) 和 `unknown`(自定义事件类型) 两个逃生舱
- 子结构递归出现在：`if`、`switch`(caseList)、`for`/`forEach`/`while`/`dowhile`(data)、`choices`(choices)、`confirm`(yes/no)、`wait`(data)、`previewUI`(action)、`move`/`moveHero`/`generateMove`(steps)、`text`(textDrawingList)
