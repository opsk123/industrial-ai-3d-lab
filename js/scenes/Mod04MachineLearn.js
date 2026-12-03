import * as THREE from 'three';
import { addStudioFloor, addAxes3D, createGlowingSphere } from '../engine/ThreeHelpers.js';

const CLF_POINTS = [
  // Normal (blue, 0)
  [-2.2, 0.6, -1.6, 0], [-1.8, 0.9, -0.8, 0], [-1.4, 0.4, -2.0, 0], [-0.9, 0.7, -1.1, 0],
  [-2.0, 1.1, 0.4, 0], [-1.1, 0.5, 0.9, 0], [-0.5, 0.8, -0.4, 0], [-1.5, 1.3, -1.5, 0],
  // Defect (red, 1)
  [1.2, 1.8, 1.4, 1], [1.9, 2.2, 0.9, 1], [0.9, 2.4, 1.9, 1], [2.1, 1.5, 1.6, 1],
  [1.5, 2.0, -0.6, 1], [2.4, 2.6, 0.3, 1], [0.7, 1.9, 0.8, 1], [1.6, 2.5, 2.1, 1],
];

const REG_EX = [
  { x: 1, y: 2, yHat: 3 },
  { x: 2, y: 4, yHat: 5 },
  { x: 3, y: 6, yHat: 5 },
  { x: 4, y: 8, yHat: 9 },
];

export class Mod04MachineLearn {
  constructor() {
    this.lab = 'boundary'; // 'boundary' | 'regression' | 'overfit'
    this.algo = 'svm'; // 'logistic' | 'knn' | 'tree' | 'svm'
    this.knnK = 5;
    this.testPt = [0.2, 1.3, 0.2];
    this.complexity = 3; // 1=underfit, 3=good, 9=overfit
    this.statusText = 'Ⅳ. 머신러닝 모델 이해하기 3D 랩';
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

    if (this.lab === 'boundary') {
      mgr.show3D(this.statusText);
      addStudioFloor(scene, 24, 24);
      mgr.setCameraPreset([5.8, 5.2, 8.2], [0, 1.3, 0], false);
      this._buildBoundaryScene(scene, mgr);
    } else if (this.lab === 'regression') {
      this._renderRegression2D(mgr);
    } else {
      this._renderOverfit2D(mgr);
    }
  }

  _buildBoundaryScene(scene, mgr) {
    addAxes3D(scene, 4.5, [-2.5, 0.05, -2.5]);

    CLF_POINTS.forEach(([x, y, z, cls]) => {
      const s = createGlowingSphere(0.16, cls === 0 ? 0x38bdf8 : 0xfb7185, 0.45);
      s.position.set(x, y, z);
      scene.add(s);
    });

    if (this.algo === 'logistic') {
      const plane = new THREE.Mesh(
        new THREE.PlaneGeometry(6.5, 4.2),
        new THREE.MeshStandardMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.28, side: THREE.DoubleSide })
      );
      plane.position.set(0, 1.4, 0);
      plane.rotation.y = Math.PI / 4;
      scene.add(plane);
      mgr.addLabel('로지스틱 회귀: 선형 결정경계 (확률 0.5)', new THREE.Vector3(0, 3.3, 0), 'accent-amber');
    } else if (this.algo === 'svm') {
      const mainPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(6.5, 4.2),
        new THREE.MeshStandardMaterial({ color: 0x34d399, transparent: true, opacity: 0.35, side: THREE.DoubleSide })
      );
      mainPlane.position.set(0, 1.4, 0);
      mainPlane.rotation.y = Math.PI / 4;
      scene.add(mainPlane);

      [-0.85, 0.85].forEach((offset) => {
        const margin = new THREE.Mesh(
          new THREE.PlaneGeometry(6.5, 4.2),
          new THREE.MeshBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.16, side: THREE.DoubleSide })
        );
        margin.position.set(offset * 0.7, 1.4, offset * 0.7);
        margin.rotation.y = Math.PI / 4;
        scene.add(margin);
      });
      mgr.addLabel('SVM: 최대 마진(Margin) & 서포트 벡터', new THREE.Vector3(0, 3.3, 0), 'accent-emerald');
    } else if (this.algo === 'tree') {
      // Axis-aligned decision boxes
      const split1 = new THREE.Mesh(
        new THREE.BoxGeometry(0.05, 3.2, 5.4),
        new THREE.MeshStandardMaterial({ color: 0xa78bfa, transparent: true, opacity: 0.32 })
      );
      split1.position.set(0.1, 1.6, 0);
      const split2 = new THREE.Mesh(
        new THREE.BoxGeometry(3.0, 0.05, 5.4),
        new THREE.MeshStandardMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.32 })
      );
      split2.position.set(1.6, 1.4, 0);
      scene.add(split1, split2);
      mgr.addLabel('의사결정나무: 축 수직 질문 분할 (온도>50? → 진동>3?)', new THREE.Vector3(0, 3.4, 0), 'accent-violet');
    } else if (this.algo === 'knn') {
      const tx = new THREE.Vector3(...this.testPt);
      const sorted = CLF_POINTS.map((p) => ({
        p,
        d: tx.distanceTo(new THREE.Vector3(p[0], p[1], p[2])),
      })).sort((a, b) => a.d - b.d);

      const neighbors = sorted.slice(0, this.knnK);
      const votes = neighbors.reduce((acc, n) => acc + (n.p[3] === 1 ? 1 : -1), 0);
      const predColor = votes > 0 ? 0xfb7185 : 0x38bdf8;

      const qSphere = createGlowingSphere(0.24, predColor, 0.85);
      qSphere.position.copy(tx);
      scene.add(qSphere);

      neighbors.forEach((n) => {
        const lineGeo = new THREE.BufferGeometry().setFromPoints([tx, new THREE.Vector3(n.p[0], n.p[1], n.p[2])]);
        const line = new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: 0xfbbf24 }));
        scene.add(line);
      });
      mgr.addLabel(`KNN (k=${this.knnK}) → ${votes > 0 ? '불량 판정' : '정상 판정'}`, tx.clone().add(new THREE.Vector3(0, 0.5, 0)), votes > 0 ? 'accent-coral' : '');
    }
  }

  _renderRegression2D(mgr) {
    const W = 680;
    const H = 310;
    const mapX = (x) => 75 + (x / 5) * (W - 130);
    const mapY = (y) => H - 45 - (y / 10.5) * (H - 80);

    const html = `
      <div class="stage-2d-card">
        <div class="stage-2d-title">2D 회귀 오차(Residual) 및 MSE 제곱 면적 시각화</div>
        <div class="stage-2d-sub">초록 점(실제값 y)과 파란 회귀선 위 노란 점(예측값 ŷ) 사이의 거리(|오차|)와 제곱 면적(e²)을 확인하세요.</div>
        <svg viewBox="0 0 ${W} ${H}" class="svg-2d">
          <line x1="65" y1="${H - 45}" x2="${W - 35}" y2="${H - 45}" stroke="#d2d2d7" stroke-width="2" />
          <line x1="65" y1="25" x2="65" y2="${H - 45}" stroke="#d2d2d7" stroke-width="2" />
          <line x1="${mapX(0.5)}" y1="${mapY(1.5)}" x2="${mapX(4.5)}" y2="${mapY(9.5)}" stroke="#0066cc" stroke-width="2.5" />
          ${REG_EX.map((pt) => {
            const px = mapX(pt.x);
            const py = mapY(pt.y);
            const pyHat = mapY(pt.yHat);
            const side = Math.abs(py - pyHat);
            const topY = Math.min(py, pyHat);
            return `
              <rect x="${px}" y="${topY}" width="${side}" height="${side}" fill="rgba(217, 45, 75, 0.16)" stroke="#d92d4b" stroke-width="1.5" />
              <line x1="${px}" y1="${py}" x2="${px}" y2="${pyHat}" stroke="#d92d4b" stroke-width="2.5" />
              <circle cx="${px}" cy="${py}" r="6" fill="#1a8f5c" stroke="#ffffff" stroke-width="1.5" />
              <circle cx="${px}" cy="${pyHat}" r="5" fill="#0066cc" stroke="#ffffff" stroke-width="1.5" />
              <text x="${px - 10}" y="${Math.min(py, pyHat) - 8}" text-anchor="end" fill="#1d1d1f" font-size="11" font-weight="600">y=${pt.y}, ŷ=${pt.yHat}</text>
            `;
          }).join('')}
        </svg>
      </div>
    `;
    mgr.show2D(html, 'Ⅳ. 2D 회귀 오차·MSE 시각화');
  }

  _renderOverfit2D(mgr) {
    const W = 680;
    const H = 300;
    const trainPts = [
      [-3.5, 0.9], [-2.5, 1.5], [-1.5, 1.8], [-0.5, 2.3], [0.5, 2.5], [1.5, 2.4], [2.5, 1.9], [3.5, 1.2],
    ];
    const mapX = (x) => 60 + ((x + 4) / 8) * (W - 120);
    const mapY = (y) => H - 45 - (y / 3.4) * (H - 80);

    const curvePts = [];
    for (let i = 0; i <= 80; i++) {
      const x = -3.8 + (i / 80) * 7.6;
      let y;
      if (this.complexity === 1) y = 1.7 + 0.05 * x;
      else if (this.complexity === 3) y = 2.5 - 0.11 * x * x;
      else y = 2.5 - 0.11 * x * x + Math.sin(x * 4.5) * 0.48;
      curvePts.push(`${i === 0 ? 'M' : 'L'} ${mapX(x).toFixed(1)} ${mapY(Math.max(0.1, y)).toFixed(1)}`);
    }

    const stroke = this.complexity === 3 ? '#1a8f5c' : '#d92d4b';
    const title = this.complexity === 1
      ? '과소적합 (Underfitting): 너무 단순해 패턴 학습 실패'
      : this.complexity === 3
      ? '적정 일반화 (Good Fit): 새 데이터도 잘 예측'
      : '과대적합 (Overfitting): 훈련 데이터 노이즈까지 암기';

    const html = `
      <div class="stage-2d-card">
        <div class="stage-2d-title">2D 모델 복잡도별 곡선 피팅 · ${title}</div>
        <div class="stage-2d-sub">우측에서 모델 복잡도를 전환해 과소적합과 과대적합의 차이를 비교하세요.</div>
        <svg viewBox="0 0 ${W} ${H}" class="svg-2d">
          <line x1="50" y1="${H - 45}" x2="${W - 40}" y2="${H - 45}" stroke="#d2d2d7" stroke-width="2" />
          <line x1="50" y1="25" x2="50" y2="${H - 45}" stroke="#d2d2d7" stroke-width="2" />
          <path d="${curvePts.join(' ')}" fill="none" stroke="${stroke}" stroke-width="3.5" />
          ${trainPts.map(([x, y]) => `<circle cx="${mapX(x)}" cy="${mapY(y)}" r="6.5" fill="#0066cc" stroke="#ffffff" stroke-width="1.5" />`).join('')}
        </svg>
      </div>
    `;
    mgr.show2D(html, 'Ⅳ. 2D 과소/과대적합 비교');
  }

  getSidebarConfig(refresh) {
    return {
      unitTag: 'UNIT Ⅳ · 머신러닝 모델 이해하기',
      title: '머신러닝 모델 이해하기',
      subtitle: '분류 결정경계, 회귀 잔차(MAE·MSE·R²), 과대/과소적합 및 데이터 분할',
      labs: [
        { id: 'boundary', label: '3D 분류 결정경계' },
        { id: 'regression', label: '회귀 오차·MSE 시각화' },
        { id: 'overfit', label: '과소/과대적합 비교' },
      ],
      activeLab: this.lab,
      onLabChange: (id) => { this.lab = id; this.buildScene(); refresh(); },
      html: this.lab === 'boundary' ? `
        <div class="card">
          <div class="card-title">분류 알고리즘 선택</div>
          <div class="btn-grid">
            <button class="ctrl-btn ${this.algo === 'logistic' ? 'active' : ''}" data-algo="logistic">로지스틱 회귀</button>
            <button class="ctrl-btn ${this.algo === 'knn' ? 'active' : ''}" data-algo="knn">KNN (이웃 기반)</button>
            <button class="ctrl-btn ${this.algo === 'tree' ? 'active' : ''}" data-algo="tree">의사결정나무</button>
            <button class="ctrl-btn ${this.algo === 'svm' ? 'active' : ''}" data-algo="svm">SVM (최대 마진)</button>
          </div>
        </div>
        ${this.algo === 'knn' ? `
          <div class="card">
            <div class="card-title">KNN 이웃 수(k) 및 테스트 점 위치</div>
            <div class="control-group">
              <div class="control-row">
                <label>이웃 수 k <span class="val">${this.knnK}</span></label>
                <input type="range" min="1" max="9" step="2" value="${this.knnK}" id="rng-k" />
              </div>
              <div class="control-row">
                <label>테스트 점 X 위치 <span class="val">${this.testPt[0].toFixed(1)}</span></label>
                <input type="range" min="-2.0" max="2.0" step="0.2" value="${this.testPt[0]}" id="rng-tx" />
              </div>
            </div>
          </div>
        ` : ''}
        <div class="card">
          <div class="card-title">앙상블 & 비지도학습 요약</div>
          <ul>
            <li><strong>보팅/배깅(랜덤 포레스트):</strong> 여러 모델 병렬 투표·평균</li>
            <li><strong>부스팅(AdaBoost·XGBoost):</strong> 앞 모델의 오차를 다음 모델이 직렬 보완</li>
            <li><strong>비지도학습:</strong> 정답 없이 군집화·차원축소·연관규칙(빵→우유) 발견</li>
            <li><strong>강화학습:</strong> 환경-행동-보상/벌점(+10/-5)으로 최적 행동 학습</li>
          </ul>
        </div>
        <details class="card">
          <summary class="card-title" style="cursor:pointer">학습 순환 6단계 & 정확도의 함정</summary>
          <p><strong>순환:</strong> ① 입력 → ② 예측 → ③ 정답 비교 → ④ 오차(손실) 계산 → ⑤ 가중치 수정 → ⑥ 재예측.<br/><strong>정확도의 함정:</strong> 100명 중 1명 희귀병을 모두 정상으로 예측해도 정확도는 99%이므로 반드시 <strong>재현율(Recall)</strong>을 확인해야 합니다.</p>
        </details>
      ` : this.lab === 'regression' ? `
        <div class="card">
          <div class="card-title">교재 10쪽 회귀 평가 지표 수치 예제</div>
          <div class="metric-grid">
            <div class="metric-box"><div class="m-label">MAE (평균 절대 오차)</div><div class="m-val">1.0</div></div>
            <div class="metric-box coral"><div class="m-label">MSE (평균 제곱 오차)</div><div class="m-val">1.0</div></div>
            <div class="metric-box"><div class="m-label">RMSE (제곱근)</div><div class="m-val">1.0</div></div>
            <div class="metric-box emerald"><div class="m-label">R² Score (결정계수)</div><div class="m-val">0.80</div></div>
          </div>
          <p style="margin-top:8px">2D 차트의 붉은 사각형 면적이 오차 제곱(e²)입니다. R²=0.80은 모델이 데이터 변동의 80%를 설명함을 뜻합니다.</p>
        </div>
      ` : `
        <div class="card">
          <div class="card-title">모델 복잡도 조절</div>
          <div class="btn-grid cols-3" style="margin-bottom:8px">
            <button class="ctrl-btn ${this.complexity === 1 ? 'active' : ''}" data-comp="1">과소적합</button>
            <button class="ctrl-btn ${this.complexity === 3 ? 'active' : ''}" data-comp="3">적정(일반화)</button>
            <button class="ctrl-btn ${this.complexity === 9 ? 'active' : ''}" data-comp="9">과대적합</button>
          </div>
          <p>데이터 분할 비율 예시: <strong>학습(70%, 교과서) · 검증(20%, 모의고사) · 시험(10%, 최종시험)</strong>으로 나누어 일반화 성능을 평가합니다.</p>
        </div>
      `,
      bind: (container) => {
        container.querySelectorAll('[data-algo]').forEach((b) => b.addEventListener('click', () => { this.algo = b.dataset.algo; this.buildScene(); refresh(); }));
        container.querySelectorAll('[data-comp]').forEach((b) => b.addEventListener('click', () => { this.complexity = Number(b.dataset.comp); this.buildScene(); refresh(); }));
        const rk = container.querySelector('#rng-k');
        if (rk) rk.addEventListener('input', (e) => { this.knnK = Number(e.target.value); this.buildScene(); refresh(); });
        const rtx = container.querySelector('#rng-tx');
        if (rtx) rtx.addEventListener('input', (e) => { this.testPt[0] = Number(e.target.value); this.buildScene(); refresh(); });
      },
    };
  }
}
