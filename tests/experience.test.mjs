// 參數化體驗引擎（#114 進化版併入 #115）：與 world-core 同法，vm 載入瀏覽器檔。
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const sandbox = {};
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(new URL('../dashboard/yuyu-office/core/experience-core.js', import.meta.url), 'utf8'), sandbox);
const E = sandbox.EXPERIENCE_CORE;
const cfgFile = JSON.parse(fs.readFileSync(new URL('../dashboard/yuyu-office/core/experience-config.json', import.meta.url), 'utf8'));

test('experience: 參數表單一真版本，壞參數夾制不進引擎', () => {
  const cfg = E.resolveExperienceConfig(cfgFile);
  assert.equal(cfg.dialogue.enterCells, 2);
  assert.equal(cfg.dialogue.exitCells, 4);
  const bad = E.resolveExperienceConfig({ dialogue: { enterCells: 99, exitCells: 1 }, accessibility: { minTouchPx: 10 }, transition: { easing: 'nope' } });
  assert.ok(bad.dialogue.exitCells > bad.dialogue.enterCells);
  assert.ok(bad.accessibility.minTouchPx >= 44);
  assert.equal(bad.transition.easing, 'easeOutCubic');
  assert.equal(E.experienceAudit(cfg).pass, true);
});

test('experience: 移動慣性與 dt 封頂，60/120Hz 同距離量級', () => {
  let a = { x: 0, y: 0, vx: 0, vy: 0, heading: 0 };
  for (let i = 0; i < 60; i++) a = E.velocityStep(a, { x: 1, y: 0 }, 1 / 60);
  let b = { x: 0, y: 0, vx: 0, vy: 0, heading: 0 };
  for (let i = 0; i < 120; i++) b = E.velocityStep(b, { x: 1, y: 0 }, 1 / 120);
  assert.ok(Math.abs(a.x - b.x) < 0.35, `${a.x} vs ${b.x}`);
  const capped = E.velocityStep({ x: 0, y: 0, vx: 0, vy: 0, heading: 0 }, { x: 1, y: 0 }, 10);
  assert.ok(capped.x < 0.1);
});

test('experience: 對話遲滯連續呈現、過渡三階段、減動效即時完成', () => {
  assert.equal(E.dialoguePresentation(1.5, false).open, true);
  assert.equal(E.dialoguePresentation(3, true).open, true);
  assert.equal(E.dialoguePresentation(3, false).open, false);
  assert.equal(E.dialoguePresentation(5, true).open, false);
  assert.equal(E.transitionState(0).stage, 'prepare');
  assert.equal(E.transitionState(9999).done, true);
  assert.equal(E.transitionState(0, E.resolveExperienceConfig(), { reducedMotion: true }).done, true);
});

test('experience: 效能遲滯、防疲勞、音效包絡、光影連續、事件解耦', () => {
  assert.equal(E.adaptiveQualityV2([30, 30, 30], 'high').tier, 'medium');
  assert.equal(E.adaptiveQualityV2([60], 'high').tier, 'high');
  assert.equal(E.fatigueGuard(100, 23).level, 'rest-now');
  assert.equal(E.fatigueGuard(100, 23).nightDim, true);
  assert.ok(E.audioEnvelope(15, 1000).gain < E.audioEnvelope(500, 1000).gain);
  const noon = E.lightingTransition(12), dusk = E.lightingTransition(18.5);
  assert.ok(noon.brightness > dusk.brightness - 0.4);
  assert.equal(noon.continuous, true);
  const bus = E.createEventBus(); let n = 0;
  const off = bus.on('x', () => n++); bus.emit('x'); off(); bus.emit('x');
  assert.equal(n, 1);
  assert.equal(bus.emit('*').errors, 0);
});
