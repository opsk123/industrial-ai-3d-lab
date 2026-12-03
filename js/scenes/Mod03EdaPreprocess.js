import * as THREE from 'three';
import { addStudioFloor, addAxes3D, createGlowingSphere } from '../engine/ThreeHelpers.js';

const BEAD_DATA = [37, 39, 47, 48, 49, 49, 50, 50, 51, 51, 52, 52, 53, 60, 61];
const CORR_LABELS = ['온도', '진동', '전류', '압력', '불량률'];
const CORR_MATRIX = [
  [1.00, 0.45, 0.82, -0.20, 0.35],
  [0.45, 1.00, 0.40, -0.30, 0.60],
  [0.82, 0.40, 1.00, -0.10, 0.55],
  [-0.20, -0.30, -0.10, 1.00, -0.25],
  [0.35, 0.60, 0.55, -0.25, 1.00],
];

export class Mod03EdaPreprocess {
  constructor() {
    this.lab = 'preprocess'; // 'preprocess' | 'eda'
    this.subMode = 'boxplot'; // 'boxplot' | 'scaling' | 'encoding'
    this.scaleMode = 'raw'; // 'raw' | 'minmax' | 'zscore'
    this.encodeMode = 'label'; // 'label' | 'onehot'
    this.edaMode = 'heatmap'; // 'heatmap' | 'scatter'
    this.meanTrapSet = 'A';
    this.statusText = 'Ⅲ. 데이터 분석 및 시각화 3D 랩';
  }

  init(mgr) {
    this.mgr = mgr;
    this.buildScene();
  }

  buildScene() {
    const mgr = this.mgr;
    const scene = mgr.scene;
    while (scene.children.length > 3) {
      scene.remove(scene.children[scene.children.length - 1]);
    }
    mgr.clickables = [];
    mgr.clearLabels();

    if (this.lab === 'preprocess') {
      if (this.subMode === 'boxplot') {
        this._renderBoxplot2D(mgr);
      } else {
        mgr.show3D(this.statusText);
        addStudioFloor(scene, 24, 24);
        mgr.setCameraPreset([5.5, 4.8, 8.8], [0, 1.6, 0], false);
        if (this.subMode === 'scaling') this._buildScaling3D(scene, mgr);
        else this._buildEncoding3D(scene, mgr);
      }
    } else {
      if (this.edaMode === 'heatmap') this._renderHeatmap2D(mgr);
      else this._renderScatter2D(mgr);
    }
  }

  _renderBoxplot2D(mgr) {
    const W = 720;
    const H = 290;
    const mapX = (v) => 55 + ((v - 34) / 30) * (W - 110);
    const cy = 140;
    const ticks = [35, 40, 42, 47, 48, 50, 52, 53, 58, 60, 65];

    const html = `
      <div class="stage-2d-card">
        <div class="stage-2d-title">2D 박스플롯(Box Plot) · 용접 비드 길이 이상치 탐지 (목표 50mm)</div>
        <div class="stage-2d-sub">Q1(48)~Q3(52) 상자(IQR=4)와 1.5×IQR 경계(42~58mm) 밖의 이상치(37, 39, 60, 61mm)를 한눈에 확인합니다.</div>
        <svg viewBox="0 0 ${W} ${H}" class="svg-2d">
          <!-- Axis -->
          <line x1="45" y1="230" x2="${W - 35}" y2="230" stroke="#d2d2d7" stroke-width="2" />
          ${ticks.map((t) => {
            const x = mapX(t);
            const isFence = t === 42 || t === 58;
            return `
              <line x1="${x}" y1="${isFence ? 60 : 225}" x2="${x}" y2="236" stroke="${isFence ? '#d92d4b' : '#86868b'}" stroke-width="${isFence ? 1.5 : 1}" stroke-dasharray="${isFence ? '4 3' : ''}" />
              <text x="${x}" y="254" text-anchor="middle" fill="${isFence ? '#d92d4b' : '#6e6e73'}" font-size="11">${t}</text>
            `;
          }).join('')}
          <text x="${mapX(42)}" y="50" text-anchor="middle" fill="#d92d4b" font-size="11" font-weight="600">하한 경계 42</text>
          <text x="${mapX(58)}" y="50" text-anchor="middle" fill="#d92d4b" font-size="11" font-weight="600">상한 경계 58</text>

          <!-- Whiskers (47 to 53) -->
          <line x1="${mapX(47)}" y1="${cy}" x2="${mapX(48)}" y2="${cy}" stroke="#0066cc" stroke-width="3" />
          <line x1="${mapX(52)}" y1="${cy}" x2="${mapX(53)}" y2="${cy}" stroke="#0066cc" stroke-width="3" />
          <line x1="${mapX(47)}" y1="${cy - 20}" x2="${mapX(47)}" y2="${cy + 20}" stroke="#0066cc" stroke-width="3" />
          <line x1="${mapX(53)}" y1="${cy - 20}" x2="${mapX(53)}" y2="${cy + 20}" stroke="#0066cc" stroke-width="3" />

          <!-- IQR Box (48 to 52) -->
          <rect x="${mapX(48)}" y="${cy - 36}" width="${mapX(52) - mapX(48)}" height="72" rx="6" fill="rgba(0, 102, 204, 0.14)" stroke="#0066cc" stroke-width="2.5" />
          <!-- Median Q2 (50) -->
          <line x1="${mapX(50)}" y1="${cy - 36}" x2="${mapX(50)}" y2="${cy + 36}" stroke="#d92d4b" stroke-width="3.5" />
          <text x="${mapX(48)}" y="${cy - 44}" text-anchor="middle" fill="#1d1d1f" font-size="11" font-weight="700">Q1=48</text>
          <text x="${mapX(50)}" y="${cy + 54}" text-anchor="middle" fill="#d92d4b" font-size="11" font-weight="700">중앙값 50</text>
          <text x="${mapX(52)}" y="${cy - 44}" text-anchor="middle" fill="#1d1d1f" font-size="11" font-weight="700">Q3=52</text>

          <!-- Data points -->
          ${BEAD_DATA.map((v, idx) => {
            const isOut = v < 42 || v > 58;
            const x = mapX(v);
            const jitter = ((idx % 3) - 1) * 10;
            return `<circle cx="${x}" cy="${cy + jitter}" r="${isOut ? 7 : 4.5}" fill="${isOut ? '#d92d4b' : '#1a8f5c'}" stroke="#ffffff" stroke-width="1.5" />`;
          }).join('')}
        </svg>
      </div>
    `;
    mgr.show2D(html, 'Ⅲ. 2D 박스플롯 (IQR 이상치 탐지)');
  }

  _buildScaling3D(scene, mgr) {
    addAxes3D(scene, 4.2, [0, 0.1, 0]);
    const rawPts = [
      [18, 2200, 12], [22, 2800, 15], [28, 3500, 18], [35, 4800, 22],
      [42, 6200, 26], [50, 7500, 30], [58, 8800, 33],
    ];
    rawPts.forEach(([age, salary, exp]) => {
      let x, y, z;
      if (this.scaleMode === 'raw') {
        // Age (0..60) squashed vs Salary (0..9000) huge
        x = (age / 60) * 0.6;
        y = (salary / 9000) * 4.2;
        z = (exp / 35) * 0.6;
      } else if (this.scaleMode === 'minmax') {
        x = ((age - 18) / (58 - 18)) * 3.0;
        y = ((salary - 2200) / (8800 - 2200)) * 3.0;
        z = ((exp - 12) / (33 - 12)) * 3.0;
      } else {
        // Z-Score centered around (2,2,2)
        x = 2 + ((age - 36.1) / 14.5) * 1.1;
        y = 2 + ((salary - 5114) / 2480) * 1.1;
        z = 2 + ((exp - 22.3) / 7.8) * 1.1;
      }
      const s = createGlowingSphere(0.16, 0x38bdf8, 0.5);
      s.position.set(x, y, z);
      scene.add(s);
    });
    mgr.addLabel(
      this.scaleMode === 'raw' ? '원본: 연봉 축만 비대 (왜곡)' : this.scaleMode === 'minmax' ? 'Min-Max: 모든 축 0~1 균형' : 'Z-Score: 평균 0 · 표준편차 1',
      new THREE.Vector3(1.5, 3.8, 1.5),
      this.scaleMode === 'raw' ? 'accent-coral' : 'accent-emerald'
    );
  }

  _buildEncoding3D(scene, mgr) {
    addAxes3D(scene, 3.8, [0, 0.1, 0]);
    if (this.encodeMode === 'label') {
      // All on 1D X-axis: 0, 1, 2
      const items = [
        { name: '사과 (0)', x: 0.4, c: 0xfb7185 },
        { name: '바나나 (1)', x: 1.8, c: 0xfbbf24 },
        { name: '포도 (2)', x: 3.2, c: 0xa78bfa },
      ];
      items.forEach((it) => {
        const s = createGlowingSphere(0.24, it.c, 0.55);
        s.position.set(it.x, 0.5, 0);
        scene.add(s);
        mgr.addLabel(it.name, new THREE.Vector3(it.x, 1.0, 0));
      });
      mgr.addLabel('1차원 수직선: 포도(2) > 사과(0) 크기 오해!', new THREE.Vector3(1.8, 2.2, 0), 'accent-coral');
    } else {
      // Orthogonal unit vectors in 3D: [1,0,0], [0,1,0], [0,0,1]
      const items = [
        { name: '사과 [1,0,0]', pos: [2.8, 0.2, 0], c: 0xfb7185 },
        { name: '바나나 [0,1,0]', pos: [0, 2.8, 0], c: 0xfbbf24 },
        { name: '포도 [0,0,1]', pos: [0, 0.2, 2.8], c: 0xa78bfa },
      ];
      items.forEach((it) => {
        const s = createGlowingSphere(0.26, it.c, 0.6);
        s.position.set(...it.pos);
        scene.add(s);
        mgr.addLabel(it.name, new THREE.Vector3(it.pos[0], it.pos[1] + 0.45, it.pos[2]), 'accent-emerald');
      });
      mgr.addLabel('3차원 직교 배치: 모든 범주 간 거리 동일!', new THREE.Vector3(1.4, 3.2, 1.4), 'accent-emerald');
    }
  }

  _renderHeatmap2D(mgr) {
    const cell = 64;
    const padX = 88;
    const padY = 48;
    const W = padX + cell * 5 + 30;
    const H = padY + cell * 5 + 30;

    let cellsSvg = '';
    for (let r = 0; r < 5; r++) {
      cellsSvg += `<text x="${padX - 12}" y="${padY + r * cell + cell / 2}" text-anchor="end" dominant-baseline="middle" fill="#1d1d1f" font-size="12" font-weight="600">${CORR_LABELS[r]}</text>`;
      cellsSvg += `<text x="${padX + r * cell + cell / 2}" y="${padY - 14}" text-anchor="middle" fill="#1d1d1f" font-size="12" font-weight="600">${CORR_LABELS[r]}</text>`;
      for (let c = 0; c < 5; c++) {
        const val = CORR_MATRIX[r][c];
        const bg = val >= 0
          ? `rgba(217, 45, 75, ${(0.08 + val * 0.55).toFixed(2)})`
          : `rgba(0, 102, 204, ${(0.08 + (-val) * 0.55).toFixed(2)})`;
        cellsSvg += `
          <rect x="${padX + c * cell}" y="${padY + r * cell}" width="${cell - 4}" height="${cell - 4}" rx="8" fill="${bg}" stroke="#e0e0e0" stroke-width="1" />
          <text x="${padX + c * cell + (cell - 4) / 2}" y="${padY + r * cell + (cell - 4) / 2}" text-anchor="middle" dominant-baseline="middle" fill="#1d1d1f" font-size="12.5" font-weight="700">${val.toFixed(2)}</text>
        `;
      }
    }

    const html = `
      <div class="stage-2d-card" style="max-width:540px">
        <div class="stage-2d-title">2D 상관계수 히트맵 (온도 · 진동 · 전류 · 압력 · 불량률)</div>
        <div class="stage-2d-sub">붉은색에 가까울수록 강한 양의 상관(+1.0), 푸른색에 가까울수록 음의 상관(-1.0)입니다.</div>
        <svg viewBox="0 0 ${W} ${H}" class="svg-2d">${cellsSvg}</svg>
      </div>
    `;
    mgr.show2D(html, 'Ⅲ. 2D 상관계수 히트맵');
  }

  _renderScatter2D(mgr) {
    const sets = {
      A: [38, 39, 40, 41, 42],
      B: [20, 30, 40, 50, 60],
      C: [10, 40, 40, 40, 70],
    };
    const arr = sets[this.meanTrapSet];
    const W = 680;
    const H = 260;
    const mapX = (v) => 60 + ((v - 0) / 80) * (W - 120);
    const cy = 125;

    const html = `
      <div class="stage-2d-card">
        <div class="stage-2d-title">2D 분포 비교 · 평균의 함정 (Data ${this.meanTrapSet})</div>
        <div class="stage-2d-sub">세 데이터셋 모두 산술평균은 40이지만, 퍼진 정도(분산)와 극단값 포함 여부는 완전히 다릅니다.</div>
        <svg viewBox="0 0 ${W} ${H}" class="svg-2d">
          <line x1="50" y1="190" x2="${W - 50}" y2="190" stroke="#d2d2d7" stroke-width="2" />
          ${[0, 10, 20, 30, 40, 50, 60, 70, 80].map((t) => `
            <line x1="${mapX(t)}" y1="184" x2="${mapX(t)}" y2="196" stroke="#86868b" />
            <text x="${mapX(t)}" y="214" text-anchor="middle" fill="#6e6e73" font-size="11">${t}</text>
          `).join('')}
          <line x1="${mapX(40)}" y1="38" x2="${mapX(40)}" y2="190" stroke="#b45309" stroke-width="2" stroke-dasharray="5 4" />
          <text x="${mapX(40)}" y="26" text-anchor="middle" fill="#b45309" font-size="12" font-weight="700">평균 = 40</text>
          ${arr.map((v, i) => {
            const x = mapX(v);
            const y = cy + (v === 40 ? ((i - 2) * 18) : 0);
            const isExt = v === 10 || v === 70;
            return `
              <circle cx="${x}" cy="${y}" r="9" fill="${isExt ? '#d92d4b' : '#0066cc'}" stroke="#ffffff" stroke-width="2" />
              <text x="${x}" y="${y - 14}" text-anchor="middle" fill="#1d1d1f" font-size="11" font-weight="700">${v}</text>
            `;
          }).join('')}
        </svg>
      </div>
    `;
    mgr.show2D(html, `Ⅲ. 2D 평균의 함정 (Data ${this.meanTrapSet})`);
  }

  getSidebarConfig(refresh) {
    return {
      unitTag: 'UNIT Ⅲ · 데이터 분석 및 시각화',
      title: '데이터 분석 및 시각화',
      subtitle: 'GIGO, 결측치·이상치(IQR), 스케일링·인코딩, EDA 및 상관계수 히트맵',
      labs: [
        { id: 'preprocess', label: '전처리 · 박스플롯 · 스케일링' },
        { id: 'eda', label: 'EDA 상관 히트맵 · 평균의 함정' },
      ],
      activeLab: this.lab,
      onLabChange: (id) => { this.lab = id; this.buildScene(); refresh(); },
      html: this.lab === 'preprocess' ? `
        <div class="card">
          <div class="card-title">3D 실험 선택</div>
          <div class="btn-grid cols-3">
            <button class="ctrl-btn ${this.subMode === 'boxplot' ? 'active' : ''}" data-sub="boxplot">박스플롯 IQR</button>
            <button class="ctrl-btn ${this.subMode === 'scaling' ? 'active' : ''}" data-sub="scaling">스케일링</button>
            <button class="ctrl-btn ${this.subMode === 'encoding' ? 'active' : ''}" data-sub="encoding">인코딩</button>
          </div>
        </div>
        ${this.subMode === 'boxplot' ? `
          <div class="card">
            <div class="card-title">용접 비드 길이 이상치 탐지 (목표 50mm)</div>
            <p>15개 측정값: 37, 39, 47, 48, 49, 49, 50, 50, 51, 51, 52, 52, 53, 60, 61</p>
            <div class="metric-grid" style="margin-top:8px">
              <div class="metric-box"><div class="m-label">Q1 / 중앙값 / Q3</div><div class="m-val">48 / 50 / 52</div></div>
              <div class="metric-box amber"><div class="m-label">IQR (Q3-Q1)</div><div class="m-val">4 mm</div></div>
              <div class="metric-box"><div class="m-label">정상 수염 경계</div><div class="m-val">42 ~ 58</div></div>
              <div class="metric-box coral"><div class="m-label">이상치 (4개)</div><div class="m-val">37, 39, 60, 61</div></div>
            </div>
          </div>
          <details class="card">
            <summary class="card-title" style="cursor:pointer">GIGO · 전처리 6단계 · 결측치 · 축소 · 증강</summary>
            <ul>
              <li><strong>GIGO:</strong> 나쁜 데이터 입력 → 신뢰도 낮은 결과(18% vs 98%).</li>
              <li><strong>전처리 6단계:</strong> 원시 → 정제 → 통합(날짜·단위·컬럼명 일치) → 변환 → 축소 → AI 학습 데이터.</li>
              <li><strong>결측치(Null/NaN):</strong> 행·열 삭제 또는 대푯값(평균·중앙·최빈)·무작위·회귀 대체.</li>
              <li><strong>데이터 축소/증강:</strong> 특성 선택·PCA·표본추출·집계 / 좌우반전·회전·밝기 조절(과적합 방지).</li>
            </ul>
          </details>
        ` : this.subMode === 'scaling' ? `
          <div class="card">
            <div class="card-title">스케일링 방식 전환</div>
            <div class="btn-grid cols-3" style="margin-bottom:8px">
              <button class="ctrl-btn ${this.scaleMode === 'raw' ? 'active' : ''}" data-sc="raw">원본</button>
              <button class="ctrl-btn ${this.scaleMode === 'minmax' ? 'active' : ''}" data-sc="minmax">Min-Max</button>
              <button class="ctrl-btn ${this.scaleMode === 'zscore' ? 'active' : ''}" data-sc="zscore">Z-Score</button>
            </div>
            <p>나이(10단위)와 연봉(수천만)처럼 단위가 다르면 큰 숫자 특성이 학습을 지배합니다. 스케일링으로 축의 균형을 맞춥니다.</p>
          </div>
        ` : `
          <div class="card">
            <div class="card-title">인코딩 비교 (사과·바나나·포도)</div>
            <div class="btn-grid" style="margin-bottom:8px">
              <button class="ctrl-btn ${this.encodeMode === 'label' ? 'active' : ''}" data-enc="label">레이블 인코딩</button>
              <button class="ctrl-btn ${this.encodeMode === 'onehot' ? 'active' : ''}" data-enc="onehot">원-핫 인코딩</button>
            </div>
            <p>순서 없는 명목형 범주(결함 종류 등)는 3D 직교 축처럼 서로 독립된 <strong>원-핫 인코딩</strong>을 써야 잘못된 크기 학습을 방지합니다.</p>
          </div>
        `}
      ` : `
        <div class="card">
          <div class="card-title">EDA 시각화 선택</div>
          <div class="btn-grid">
            <button class="ctrl-btn ${this.edaMode === 'heatmap' ? 'active' : ''}" data-eda="heatmap">5×5 상관 히트맵</button>
            <button class="ctrl-btn ${this.edaMode === 'scatter' ? 'active' : ''}" data-eda="scatter">평균의 함정 (A/B/C)</button>
          </div>
        </div>
        ${this.edaMode === 'heatmap' ? `
          <div class="card">
            <div class="card-title">공정 변수 상관계수 해석</div>
            <ul>
              <li><strong style="color:#fb7185">온도 ↔ 전류 (r = +0.82):</strong> 강한 양의 상관관계</li>
              <li><strong style="color:#fbbf24">진동 ↔ 불량률 (r = +0.60):</strong> 양의 상관관계</li>
              <li><strong style="color:#38bdf8">압력 ↔ 불량률 (r = -0.25):</strong> 약한 음의 상관관계</li>
            </ul>
            <p style="margin-top:6px">※ 상관관계는 인과관계가 아니므로 현장 논리 판단이 필요합니다.</p>
          </div>
        ` : `
          <div class="card">
            <div class="card-title">평균은 모두 40, 분포는 전혀 다름!</div>
            <div class="btn-grid cols-3" style="margin-bottom:8px">
              <button class="ctrl-btn ${this.meanTrapSet === 'A' ? 'active' : ''}" data-trap="A">Data A</button>
              <button class="ctrl-btn ${this.meanTrapSet === 'B' ? 'active' : ''}" data-trap="B">Data B</button>
              <button class="ctrl-btn ${this.meanTrapSet === 'C' ? 'active' : ''}" data-trap="C">Data C</button>
            </div>
            <p>Data A(고른 분포), Data B(큰 분산), Data C(극단값 10·70 포함) 모두 평균은 40입니다.</p>
          </div>
        `}
      `,
      bind: (container) => {
        container.querySelectorAll('[data-sub]').forEach((b) => b.addEventListener('click', () => { this.subMode = b.dataset.sub; this.buildScene(); refresh(); }));
        container.querySelectorAll('[data-sc]').forEach((b) => b.addEventListener('click', () => { this.scaleMode = b.dataset.sc; this.buildScene(); refresh(); }));
        container.querySelectorAll('[data-enc]').forEach((b) => b.addEventListener('click', () => { this.encodeMode = b.dataset.enc; this.buildScene(); refresh(); }));
        container.querySelectorAll('[data-eda]').forEach((b) => b.addEventListener('click', () => { this.edaMode = b.dataset.eda; this.buildScene(); refresh(); }));
        container.querySelectorAll('[data-trap]').forEach((b) => b.addEventListener('click', () => { this.meanTrapSet = b.dataset.trap; this.buildScene(); refresh(); }));
      },
    };
  }
}
