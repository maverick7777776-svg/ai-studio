import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';

const checksData = [
  {
    "id": "V01",
    "source": "N02",
    "location": "摘要 Results／Results Figure 3",
    "name": "蛋白補充對去脂體重的合併差",
    "operation": "interval",
    "input": [
      0.3,
      0.09,
      0.52
    ],
    "expected": "正向，95% 信賴區間未跨零",
    "interval": "信賴",
    "unit": "kg",
    "interpretation": "平均差 0.30 kg。結局為去脂體重"
  },
  {
    "id": "V02",
    "source": "N02",
    "location": "Results Figure 5 與分段迴歸",
    "name": "蛋白質斷點估計的區間寬度",
    "operation": "subtract",
    "input": [
      2.2,
      1.03
    ],
    "expected": 1.17,
    "digits": 2,
    "unit": "g／kg／日",
    "interpretation": "估計值 1.62，界限 1.03 至 2.20。模型比較 p＝0.079"
  },
  {
    "id": "V03",
    "source": "A04",
    "location": "Results Figure 3 與 Discussion",
    "name": "坐姿與俯臥腿後勾的整體腿後肌體積差",
    "operation": "subtract",
    "input": [
      14.1,
      9.3
    ],
    "expected": 4.8,
    "digits": 1,
    "unit": "百分點",
    "interpretation": "12 週、同人兩腿的調整後變化差"
  },
  {
    "id": "V04",
    "source": "R03",
    "location": "摘要與 Results §3.2",
    "name": "急性睡眠剝奪後的肌蛋白合成率絕對變化",
    "operation": "subtract",
    "input": [
      0.059,
      0.072
    ],
    "expected": -0.013,
    "digits": 3,
    "unit": "百分點／小時",
    "interpretation": "由正常睡眠到完全剝奪的組別摘要差"
  },
  {
    "id": "V05",
    "source": "R03",
    "location": "摘要與 Results §3.2",
    "name": "同一比較的相對變化",
    "operation": "percentChange",
    "input": [
      0.059,
      0.072
    ],
    "expected": -18.1,
    "digits": 1,
    "unit": "%",
    "interpretation": "由四捨五入後的公開均值計算，原文約為下降 18%"
  },
  {
    "id": "V06",
    "source": "T10",
    "location": "摘要 Results：爆發力",
    "name": "並行有氧與阻力訓練對爆發力的合併差",
    "operation": "interval",
    "input": [
      -0.28,
      -0.48,
      -0.08
    ],
    "expected": "負向，95% 信賴區間未跨零",
    "interval": "信賴",
    "unit": "SMD",
    "interpretation": "這是有氧加阻力訓練相對於單做阻力訓練"
  },
  {
    "id": "V07",
    "source": "T10",
    "location": "摘要 Results：最大肌力",
    "name": "並行訓練對最大肌力的合併差",
    "operation": "interval",
    "input": [
      -0.06,
      -0.2,
      0.09
    ],
    "expected": "負向，95% 信賴區間包含零",
    "interval": "信賴",
    "unit": "SMD",
    "interpretation": "平均估計接近零，尚容許小差異"
  },
  {
    "id": "V08",
    "source": "T10",
    "location": "摘要 Results：肌肥大",
    "name": "並行訓練對肌肥大的合併差",
    "operation": "interval",
    "input": [
      -0.01,
      -0.16,
      0.18
    ],
    "expected": "負向，95% 信賴區間包含零",
    "interval": "信賴",
    "unit": "SMD",
    "interpretation": "與最大肌力、爆發力分開判讀"
  },
  {
    "id": "V09",
    "source": "R08",
    "location": "摘要及 Results Figure 2",
    "name": "運動後冷水浸泡的肌肥大合併差",
    "operation": "interval",
    "input": [
      -0.22,
      -0.47,
      0.04
    ],
    "expected": "負向，95% 可信區間包含零",
    "interval": "可信",
    "unit": "SMD",
    "interpretation": "負向點估計代表單做重訓較有利，區間仍容許接近零的差異"
  },
  {
    "id": "V10",
    "source": "N09",
    "location": "摘要與 NIH Clinical Center 試驗說明",
    "name": "Hall 交叉試驗兩套菜單的平均體重變化差",
    "operation": "subtract",
    "input": [
      0.9,
      -0.9
    ],
    "expected": 1.8,
    "digits": 1,
    "unit": "kg",
    "interpretation": "超加工時段增重 0.9 kg，未加工時段減重 0.9 kg。用公開四捨五入的均數相減，未估計配對差的區間"
  },
  {
    "id": "V11",
    "source": "T09",
    "location": "Adults aged 18–64 years 段落",
    "name": "公共衛生指南所列有氧分鐘的等效關係",
    "operation": "scale",
    "input": [
      75,
      2
    ],
    "expected": 150,
    "digits": 0,
    "unit": "等效中強度分鐘",
    "interpretation": "指南中的換算約定，非個人耗能測量"
  }
];

function evaluate(check) {
  const [value, other, upper] = check.input;
  assert.ok(check.input.every(Number.isFinite), `${check.id} 含無效數值`);
  switch (check.operation) {
    case 'subtract':
      assert.equal(check.input.length, 2);
      return value - other;
    case 'percentChange':
      assert.equal(check.input.length, 2);
      assert.notEqual(other, 0, '基準值不得為零');
      return (value - other) / other * 100;
    case 'scale':
      assert.equal(check.input.length, 2);
      return value * other;
    case 'interval': {
      assert.equal(check.input.length, 3);
      assert.ok(other <= value && value <= upper, '點估計必須落在所列區間');
      assert.ok(['信賴', '可信'].includes(check.interval));
      const direction = value > 0 ? '正向' : value < 0 ? '負向' : '為零';
      const inclusion = other <= 0 && upper >= 0 ? '包含零' : '未跨零';
      return `${direction}，95% ${check.interval}區間${inclusion}`;
    }
    default:
      throw new Error(`未定義的運算 ${check.operation}`);
  }
}

export function runChecks() {
  const usedIds = new Set();
  return checksData.map((check) => {
    assert.match(check.id, /^V\d{2}$/);
    assert.ok(!usedIds.has(check.id), `${check.id} 重複`);
    usedIds.add(check.id);
    const value = evaluate(check);
    const result = typeof value === 'number' ? value.toFixed(check.digits) : value;
    if (typeof value === 'number') {
      const tolerance = 0.5 * 10 ** -check.digits;
      assert.ok(Math.abs(value - check.expected) <= tolerance, `${check.id} 結果超出四捨五入容許值`);
      assert.equal(Number(result), check.expected);
    } else {
      assert.equal(result, check.expected);
    }
    return {...check, result};
  });
}

export function validateLogic() {
  const base = {id: '案例', operation: 'interval', interval: '可信'};
  assert.equal(evaluate({...base, input: [0.1, 0, 0.2]}), '正向，95% 可信區間包含零');
  assert.throws(() => evaluate({...base, input: [1, 0, 0.2]}), /點估計/);
  assert.throws(() => evaluate({id: '案例', operation: 'percentChange', input: [1, 0]}), /基準值/);
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  validateLogic();
  const checks = runChecks();
  for (const check of checks) {
    const suffix = typeof check.expected === 'number' ? ` ${check.unit}` : '';
    console.log(`${check.id}\t${check.source}\t${check.name}\t${check.result}${suffix}\t通過`);
  }
  console.log(`數值與判讀 ${checks.length}/${checks.length} 通過。另通過 3 個邊界案例。`);
}
