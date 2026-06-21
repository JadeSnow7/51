#!/usr/bin/env node
// read-state.mjs — 魔塔项目状态快照提取脚本
// 用法: node .opencode/skills/mota-mod-dev/scripts/read-state.mjs
// 输出: state/{enemies,items,maps,floors,hero,events}.json + state/summary.md
// 策略: 按文件 mtime 增量更新，仅重新解析变化的文件

import { readFile, writeFile, readdir, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, basename } from 'node:path';

const ROOT = join(new URL('../../../../', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1'), '/');
const PROJECT = join(ROOT, 'project');
const STATE_DIR = join(ROOT, '.opencode/skills/mota-mod-dev/state');

// 27 种特殊属性编号 -> 中文名（源自 functions.js getSpecials）
// 若 getSpecials 被修改，此处需同步更新
const SPECIAL_NAMES = {
  1: '先攻', 2: '魔攻', 3: '坚固', 4: '2连击', 5: '3连击', 6: 'N连击',
  7: '破甲', 8: '反击', 9: '净化', 10: '模仿', 11: '吸血', 12: '中毒',
  13: '衰弱', 14: '诅咒', 15: '领域', 16: '夹击', 17: '仇恨', 18: '阻击',
  19: '自爆', 20: '无敌', 21: '退化', 22: '固伤', 23: '重生', 24: '激光',
  25: '光环', 26: '支援', 27: '捕捉',
};

// 地图数字编号区间（源自 maps.js 约定）
const IDNUM_RANGES = [
  { min: 0, max: 0, label: '空/默认地面' },
  { min: 1, max: 20, label: '墙壁/地形/自动元件' },
  { min: 21, max: 73, label: '道具' },
  { min: 81, max: 86, label: '门' },
  { min: 87, max: 94, label: '楼梯/传送门' },
  { min: 101, max: 104, label: '晶体/火/开关' },
  { min: 121, max: 137, label: 'NPC' },
  { min: 151, max: 153, label: '自动元件' },
  { min: 161, max: 170, label: '箭头/灯/箱子' },
  { min: 181, max: 196, label: '通配NPC' },
  { min: 201, max: 264, label: '怪物' },
  { min: 300, max: 310, label: '自定义道具(I3xx)' },
  { min: 311, max: 999, label: '扩展地形/道具/怪物' },
];

async function fileMtime(path) {
  try {
    const s = await stat(path);
    return s.mtimeMs;
  } catch {
    return 0;
  }
}

async function parseDataFile(path) {
  const content = await readFile(path, 'utf-8');
  const eqIdx = content.indexOf('=');
  if (eqIdx < 0) throw new Error(`No '=' found in ${path}`);
  const jsonPart = content.slice(eqIdx + 1).trim().replace(/\/\/.*$/gm, '').replace(/;\s*$/, '').trim();
  return JSON.parse(jsonPart);
}

function resolveSpecial(special) {
  if (!special || special === 0) return [];
  const nums = Array.isArray(special) ? special : [special];
  return nums.map((n) => SPECIAL_NAMES[n] || `未知(${n})`);
}

function classifyIdnum(idnum) {
  for (const r of IDNUM_RANGES) {
    if (idnum >= r.min && idnum <= r.max) return r.label;
  }
  return '其他';
}

async function loadMtimes() {
  const path = join(STATE_DIR, '.mtimes.json');
  if (existsSync(path)) {
    try { return JSON.parse(await readFile(path, 'utf-8')); } catch { return {}; }
  }
  return {};
}

async function ensureStateDir() {
  if (!existsSync(STATE_DIR)) {
    const { mkdirSync } = await import('node:fs');
    mkdirSync(STATE_DIR, { recursive: true });
  }
}

async function extractEnemies(prevMtimes, mtimes) {
  const path = join(PROJECT, 'enemys.js');
  const mtime = await fileMtime(path);
  mtimes['enemys.js'] = mtime;
  if (prevMtimes['enemys.js'] === mtime && existsSync(join(STATE_DIR, 'enemies.json'))) {
    return JSON.parse(await readFile(join(STATE_DIR, 'enemies.json'), 'utf-8'));
  }
  const data = await parseDataFile(path);
  const enemies = [];
  for (const [id, e] of Object.entries(data)) {
    enemies.push({
      id,
      name: e.name,
      hp: e.hp, atk: e.atk, def: e.def,
      money: e.money, exp: e.experience,
      special: e.special,
      specialNames: resolveSpecial(e.special),
      notBomb: !!e.notBomb,
      point: e.point || 0,
      value: e.value, n: e.n, atkValue: e.atkValue, defValue: e.defValue,
    });
  }
  enemies.sort((a, b) => a.id.localeCompare(b.id));
  return enemies;
}

async function extractItems(prevMtimes, mtimes) {
  const path = join(PROJECT, 'items.js');
  const mtime = await fileMtime(path);
  mtimes['items.js'] = mtime;
  if (prevMtimes['items.js'] === mtime && existsSync(join(STATE_DIR, 'items.json'))) {
    return JSON.parse(await readFile(join(STATE_DIR, 'items.json'), 'utf-8'));
  }
  const data = await parseDataFile(path);
  const items = [];
  for (const [id, item] of Object.entries(data)) {
    items.push({
      id,
      name: item.name,
      cls: item.cls,
      text: item.text ? String(item.text).slice(0, 60) : null,
      equip: item.equip ? {
        type: item.equip.type,
        value: item.equip.value,
      } : null,
    });
  }
  items.sort((a, b) => a.id.localeCompare(b.id));
  return items;
}

async function extractMaps(prevMtimes, mtimes) {
  const path = join(PROJECT, 'maps.js');
  const mtime = await fileMtime(path);
  mtimes['maps.js'] = mtime;
  if (prevMtimes['maps.js'] === mtime && existsSync(join(STATE_DIR, 'maps.json'))) {
    return JSON.parse(await readFile(join(STATE_DIR, 'maps.json'), 'utf-8'));
  }
  const data = await parseDataFile(path);
  const entries = [];
  const idnumSet = new Map();
  const conflicts = [];
  for (const [key, info] of Object.entries(data)) {
    const idnum = parseInt(key, 10);
    if (isNaN(idnum)) continue;
    if (idnumSet.has(info.id)) {
      conflicts.push({ idnum, id: info.id, conflictWith: idnumSet.get(info.id) });
    }
    idnumSet.set(info.id, idnum);
    entries.push({
      idnum,
      id: info.id,
      cls: info.cls,
      trigger: info.trigger || null,
      noPass: info.noPass,
      category: classifyIdnum(idnum),
    });
  }
  entries.sort((a, b) => a.idnum - b.idnum);
  return { entries, conflicts };
}

async function extractHero(prevMtimes, mtimes) {
  const path = join(PROJECT, 'data.js');
  const mtime = await fileMtime(path);
  mtimes['data.js'] = mtime;
  if (prevMtimes['data.js'] === mtime && existsSync(join(STATE_DIR, 'hero.json'))) {
    return JSON.parse(await readFile(join(STATE_DIR, 'hero.json'), 'utf-8'));
  }
  const data = await parseDataFile(path);
  return {
    title: data.firstData?.title,
    startFloorId: data.firstData?.floorId,
    hero: data.firstData?.hero,
    values: data.values,
    flags: data.flags,
    floorIds: data.main?.floorIds || [],
    equipName: data.main?.equipName || [],
    shops: data.firstData?.shops || [],
    nameMap: data.main?.nameMap || {},
  };
}

async function extractEvents(prevMtimes, mtimes) {
  const eventsPath = join(PROJECT, 'events.js');
  const pluginsPath = join(PROJECT, 'plugins.js');
  const eventsMtime = await fileMtime(eventsPath);
  const pluginsMtime = await fileMtime(pluginsPath);
  mtimes['events.js'] = eventsMtime;
  mtimes['plugins.js'] = pluginsMtime;
  if (prevMtimes['events.js'] === eventsMtime && prevMtimes['plugins.js'] === pluginsMtime
      && existsSync(join(STATE_DIR, 'events.json'))) {
    return JSON.parse(await readFile(join(STATE_DIR, 'events.json'), 'utf-8'));
  }
  const eventsData = await parseDataFile(eventsPath);
  // plugins.js 含函数定义，无法 JSON.parse，用正则提取顶层键名
  const pluginsContent = await readFile(pluginsPath, 'utf-8');
  const pluginNames = [];
  const pluginKeyRe = /^\s*"([a-zA-Z_][a-zA-Z0-9_]*)"\s*:/gm;
  let m;
  while ((m = pluginKeyRe.exec(pluginsContent)) !== null) {
    pluginNames.push(m[1]);
  }
  return {
    commonEvents: Object.keys(eventsData.commonEvent || {}),
    plugins: pluginNames,
  };
}

async function extractFloors(prevMtimes, mtimes, floorIds) {
  const floorsDir = join(PROJECT, 'floors');
  const files = (await readdir(floorsDir)).filter((f) => f.endsWith('.js') && !f.includes('(') && !f.includes(' '));
  const floors = [];
  let dataJsChanged = prevMtimes['data.js'] !== mtimes['data.js'];

  // 加载缓存的楼层条目，用于未变化时直接复用
  const cachedFloors = {};
  if (existsSync(join(STATE_DIR, 'floors.json'))) {
    try {
      const cached = JSON.parse(await readFile(join(STATE_DIR, 'floors.json'), 'utf-8'));
      for (const f of cached) { cachedFloors[f.file] = f; }
    } catch { /* ignore */ }
  }

  for (const file of files) {
    const path = join(floorsDir, file);
    const mtime = await fileMtime(path);
    const key = `floors/${file}`;
    mtimes[key] = mtime;
    const floorId = file.replace('.js', '');
    const registered = floorIds.includes(floorId);

    // 未变化且缓存中有：直接复用缓存条目
    if (!dataJsChanged && prevMtimes[key] === mtime && cachedFloors[file]) {
      floors.push(cachedFloors[file]);
      continue;
    }
    try {
      const data = await parseDataFile(path);
      const map = data.map || [];
      const height = map.length;
      const width = height > 0 ? map[0].length : 0;
      let enemyCount = 0, itemCount = 0, doorCount = 0, eventCount = 0;
      for (const row of map) {
        for (const cell of row) {
          if (cell >= 201 && cell <= 264) enemyCount++;
          else if ((cell >= 21 && cell <= 73) || (cell >= 300 && cell <= 310)) itemCount++;
          else if (cell >= 81 && cell <= 86) doorCount++;
        }
      }
      if (data.events) eventCount += Object.keys(data.events).length;
      if (data.autoEvent) eventCount += Object.keys(data.autoEvent).length;
      floors.push({
        floorId,
        file,
        title: data.title,
        name: data.name,
        ratio: data.ratio,
        bgm: data.bgm,
        width, height,
        enemyCount, itemCount, doorCount, eventCount,
        registered,
        hasChangeFloor: !!data.changeFloor && Object.keys(data.changeFloor).length > 0,
        hasFirstArrive: !!data.firstArrive && data.firstArrive.length > 0,
      });
    } catch (e) {
      floors.push({ floorId, file, error: e.message, registered });
    }
  }
  floors.sort((a, b) => a.floorId.localeCompare(b.floorId, undefined, { numeric: true }));
  return floors;
}

async function findUnregisteredFloors(floors) {
  return floors.filter((f) => !f.registered && !f.error).map((f) => f.file);
}

async function findIdnumConflicts(maps) {
  return maps.conflicts;
}

async function generateSummary(hero, enemies, items, maps, floors, events, audits) {
  const lines = [];
  lines.push(`# 50层魔塔 项目状态快照`);
  lines.push(`> 生成时间: ${new Date().toLocaleString('zh-CN')}`);
  lines.push('');

  const h = hero.hero || {};
  lines.push('## 勇士初始属性');
  lines.push(`- 标题: ${hero.title}`);
  lines.push(`- 起始楼层: ${hero.startFloorId}  位置: (${h.loc?.x},${h.loc?.y}) 朝向: ${h.loc?.direction}`);
  lines.push(`- HP:${h.hp} ATK:${h.atk} DEF:${h.def} MDEF:${h.mdef || 0} 金币:${h.money} 经验:${h.exp}`);
  lines.push(`- 初始装备: 武器=${h.flags?.nowWeapon || '无'} 盾=${h.flags?.nowShield || '无'}`);
  lines.push('');

  const v = hero.values || {};
  lines.push('## 全局数值 (values)');
  lines.push(`- 宝石: 红+${v.redGem} 蓝+${v.blueGem} 绿+${v.greenGem}`);
  lines.push(`- 血瓶: 红+${v.redPotion} 蓝+${v.bluePotion} 黄+${v.yellowPotion} 绿+${v.greenPotion}`);
  lines.push(`- 破甲比例:${v.breakArmor} 反击比例:${v.counterAttack} 净化倍数:${v.purify} 仇恨值:${v.hatred}`);
  lines.push(`- 熔岩伤害:${v.lavaDamage} 中毒伤害:${v.poisonDamage} 衰弱值:${v.weakValue}`);
  lines.push('');

  lines.push(`## 怪物清单 (共${enemies.length}只)`);
  lines.push('| ID | 名称 | HP | ATK | DEF | 金币 | 经验 | 特殊 |');
  lines.push('|---|---|---|---|---|---|---|---|');
  for (const e of enemies) {
    const sp = e.specialNames.length > 0 ? e.specialNames.join(',') : '无';
    lines.push(`| ${e.id} | ${e.name} | ${e.hp} | ${e.atk} | ${e.def} | ${e.money} | ${e.exp} | ${sp} |`);
  }
  lines.push('');

  lines.push(`## 道具清单 (共${items.length}个)`);
  lines.push('| ID | 名称 | cls | 装备 |');
  lines.push('|---|---|---|---|');
  for (const it of items) {
    const equip = it.equip ? `type=${it.equip.type} ${JSON.stringify(it.equip.value)}` : '-';
    lines.push(`| ${it.id} | ${it.name} | ${it.cls} | ${equip} |`);
  }
  lines.push('');

  lines.push(`## 地图编号 (共${maps.entries.length}项)`);
  const byCategory = {};
  for (const m of maps.entries) {
    if (!byCategory[m.category]) byCategory[m.category] = [];
    byCategory[m.category].push(m);
  }
  for (const [cat, entries] of Object.entries(byCategory)) {
    lines.push(`### ${cat} (${entries.length}项)`);
    const sample = entries.slice(0, 20);
    lines.push('| idnum | id | cls | trigger |');
    lines.push('|---|---|---|---|');
    for (const m of sample) {
      lines.push(`| ${m.idnum} | ${m.id} | ${m.cls} | ${m.trigger || '-'} |`);
    }
    if (entries.length > 20) lines.push(`| ... | *(另有${entries.length - 20}项)* | | |`);
    lines.push('');
  }

  lines.push(`## 楼层清单 (共${floors.length}层)`);
  lines.push('| floorId | title | ratio | bgm | 尺寸 | 怪物 | 道具 | 门 | 事件 | 注册 |');
  lines.push('|---|---|---|---|---|---|---|---|---|---|');
  for (const f of floors) {
    if (f.error) {
      lines.push(`| ${f.floorId} | *解析错误* | - | - | - | - | - | - | - | - |`);
      continue;
    }
    const reg = f.registered ? '✓' : '✗';
    lines.push(`| ${f.floorId} | ${f.title} | ${f.ratio} | ${f.bgm || '-'} | ${f.width}x${f.height} | ${f.enemyCount} | ${f.itemCount} | ${f.doorCount} | ${f.eventCount} | ${reg} |`);
  }
  lines.push('');

  lines.push('## 公共事件与插件');
  lines.push(`- 公共事件: ${events.commonEvents.join(', ') || '(无)'}`);
  lines.push(`- 插件: ${events.plugins.join(', ') || '(无)'}`);
  lines.push('');

  lines.push('## 审计结果');
  if (audits.unregisteredFloors.length === 0) {
    lines.push('- ✓ 所有楼层文件已注册在 floorIds');
  } else {
    lines.push(`- ✗ 未注册的楼层文件: ${audits.unregisteredFloors.join(', ')}`);
  }
  if (audits.idnumConflicts.length === 0) {
    lines.push('- ✓ 无 idnum 冲突');
  } else {
    lines.push(`- ✗ idnum 冲突: ${JSON.stringify(audits.idnumConflicts)}`);
  }
  const specialEnemies = enemies.filter((e) => e.specialNames.length > 0);
  lines.push(`- 特殊属性怪物: ${specialEnemies.length}/${enemies.length} 只`);
  lines.push('');

  return lines.join('\n');
}

async function main() {
  await ensureStateDir();
  const prevMtimes = await loadMtimes();
  const mtimes = {};

  const hero = await extractHero(prevMtimes, mtimes);
  const enemies = await extractEnemies(prevMtimes, mtimes);
  const items = await extractItems(prevMtimes, mtimes);
  const maps = await extractMaps(prevMtimes, mtimes);
  const events = await extractEvents(prevMtimes, mtimes);
  const floors = await extractFloors(prevMtimes, mtimes, hero.floorIds);

  const audits = {
    unregisteredFloors: await findUnregisteredFloors(floors),
    idnumConflicts: await findIdnumConflicts(maps),
  };

  await writeFile(join(STATE_DIR, 'enemies.json'), JSON.stringify(enemies, null, 2));
  await writeFile(join(STATE_DIR, 'items.json'), JSON.stringify(items, null, 2));
  await writeFile(join(STATE_DIR, 'maps.json'), JSON.stringify(maps, null, 2));
  await writeFile(join(STATE_DIR, 'floors.json'), JSON.stringify(floors, null, 2));
  await writeFile(join(STATE_DIR, 'hero.json'), JSON.stringify(hero, null, 2));
  await writeFile(join(STATE_DIR, 'events.json'), JSON.stringify(events, null, 2));
  await writeFile(join(STATE_DIR, '.mtimes.json'), JSON.stringify(mtimes, null, 2));

  const summary = await generateSummary(hero, enemies, items, maps, floors, events, audits);
  await writeFile(join(STATE_DIR, 'summary.md'), summary);

  console.log('状态快照已生成:');
  console.log(`  怪物: ${enemies.length}  道具: ${items.length}  地图编号: ${maps.entries.length}  楼层: ${floors.length}`);
  console.log(`  审计: ${audits.unregisteredFloors.length} 未注册楼层, ${audits.idnumConflicts.length} idnum冲突`);
  console.log(`  输出: ${STATE_DIR}/summary.md`);
}

main().catch((e) => {
  console.error('状态提取失败:', e.message);
  process.exit(1);
});
