import * as THREE from 'three';
import { addStudioFloor, createGlowingSphere } from '../engine/ThreeHelpers.js';

export class Mod05DeepLearning {
  constructor() {
    this.lab = 'perceptron'; // 'perceptron' | 'gradient'
    this.inputs = [2, 1, 3]; // Specimen A default
    this.weights = [-2, 0.5, 1.5];
    this.bias = -2;
    this.dropout = false;
    this.pulseDir = 1; // 1=forward, -1=backward
    this.lr = 0.28; // learning rate for gradient descent
    this.gdStep = 0;
    this.ballPos = { x: -2.6, z: 2.2 };
    this.pathPts = [];
    this.pulses = [];
    this.statusText = 'Ⅴ. 딥러닝 이해하기 3D 랩';
  }

  init(mgr) {
    this.mgr = mgr;
    this.buildScene();
  }

  _sigmoid(z) {
    return 1 / (1 + Math.exp(-z));
  }

  _lossFn(x, z) {
    return 0.28 * (x * x + 1.3 * z * z) + 0.35 * Math.sin(x * 1.4) * Math.cos(z * 1.4);
  }

  _lossGrad(x, z) {
    const dx = 0.56 * x + 0.35 * 1.4 * Math.cos(x * 1.4) * Math.cos(z * 1.4);
    const dz = 0.728 * z - 0.35 * 1.4 * Math.sin(x * 1.4) * Math.sin(z * 1.4);
    return { dx, dz };
  }

  buildScene() {
    const mgr = this.mgr;
    const scene = mgr.scene;
    while (scene.children.length > 3) {
      scene.remove(scene.children[scene.children.length - 1]);
    }
    mgr.clickables = [];
    mgr.clearLabels();
    this.pulses = [];
    addStudioFloor(scene, 24, 24);

    if (this.lab === 'perceptron') {
      mgr.setCameraPreset([0, 4.6, 10.5], [0, 1.8, 0], false);
      this._buildNetworkScene(scene, mgr);
    } else {
      mgr.setCameraPreset([5.8, 5.4, 7.2], [0, 1.0, 0], false);
      this._buildGradientScene(scene, mgr);
    }
  }

  _buildNetworkScene(scene, mgr) {
    const layers = [
      { x: -3.6, ys: [3.0, 1.8, 0.6], labels: [`전류 x₁=${this.inputs[0]}`, `전압 x₂=${this.inputs[1]}`, `속도 x₃=${this.inputs[2]}`] },
      { x: -1.2, ys: [3.3, 2.3, 1.3, 0.3], labels: [] },
      { x: 1.2, ys: [3.0, 1.8, 0.6], labels: [] },
      { x: 3.6, ys: [1.8], labels: [] },
    ];

    const z = this.inputs[0] * this.weights[0] + this.inputs[1] * this.weights[1] + this.inputs[2] * this.weights[2] + this.bias;
    const prob = this._sigmoid(z);
    const isDefect = prob > 0.5;

    const layerNodes = [];
    layers.forEach((L, li) => {
      const nodes = [];
      L.ys.forEach((y, ni) => {
        const isDropped = this.dropout && (li === 1 || li === 2) && (ni + li) % 2 === 1;
        let color = 0x38bdf8;
        if (li === 3) color = isDefect ? 0xfb7185 : 0x34d399;
        if (isDropped) color = 0x334155;

        const mesh = createGlowingSphere(li === 3 ? 0.34 : 0.22, color, isDropped ? 0.05 : 0.6);
        mesh.position.set(L.x, y, 0);
        scene.add(mesh);
        nodes.push({ pos: mesh.position, dropped: isDropped });

        if (L.labels[ni]) {
          mgr.addLabel(L.labels[ni], new THREE.Vector3(L.x - 0.2, y + 0.38, 0));
        }
      });
      layerNodes.push(nodes);
    });

    // Connect edges (first layer shows CO2 welding weight sign/thickness)
    for (let li = 0; li < layerNodes.length - 1; li++) {
      layerNodes[li].forEach((a, ai) => {
        layerNodes[li + 1].forEach((b) => {
          if (a.dropped || b.dropped) return;
          let color = 0x475569;
          if (li === 0) {
            color = this.weights[ai] < 0 ? 0x38bdf8 : 0xfb7185;
          } else if (this.pulseDir < 0) {
            color = 0xfb7185;
          }
          const geo = new THREE.BufferGeometry().setFromPoints([a.pos, b.pos]);
          scene.add(new THREE.Line(geo, new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.55 })));

          if (Math.random() < 0.35) {
            const p = createGlowingSphere(0.06, this.pulseDir > 0 ? 0xfbbf24 : 0xfb7185, 0.9);
            scene.add(p);
            this.pulses.push({ mesh: p, a: a.pos, b: b.pos, offset: Math.random() });
          }
        });
      });
    }

    mgr.addLabel('은닉층 2개 이상 → 심층 신경망(DNN)', new THREE.Vector3(0, 3.85, 0), 'accent-amber');
    mgr.addLabel(
      `출력 σ(${z.toFixed(2)}) = ${prob.toFixed(2)} → ${isDefect ? '불량' : '정상'}`,
      new THREE.Vector3(3.6, 2.45, 0),
      isDefect ? 'accent-coral' : 'accent-emerald'
    );
  }

  _buildGradientScene(scene, mgr) {
    // 3D Loss surface
    const geo = new THREE.PlaneGeometry(7, 7, 42, 42);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    const colors = [];
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = this._lossFn(x, z);
      pos.setY(i, y);
      const c = new THREE.Color().lerpColors(new THREE.Color(0x0284c7), new THREE.Color(0xfb7185), Math.min(1, y / 4.5));
      colors.push(c.r, c.g, c.b);
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geo.computeVertexNormals();

    const surf = new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, metalness: 0.15, wireframe: false, transparent: true, opacity: 0.86 })
    );
    scene.add(surf);

    const wire = new THREE.Mesh(
      geo,
      new THREE.MeshBasicMaterial({ color: 0x94a3b8, wireframe: true, transparent: true, opacity: 0.14 })
    );
    scene.add(wire);

    // Ball at current position
    const by = this._lossFn(this.ballPos.x, this.ballPos.z);
    const ball = createGlowingSphere(0.22, 0xfbbf24, 0.85);
    ball.position.set(this.ballPos.x, by + 0.22, this.ballPos.z);
    scene.add(ball);

    if (this.pathPts.length > 1) {
      const lineGeo = new THREE.BufferGeometry().setFromPoints(this.pathPts);
      scene.add(new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: 0xfef08a })));
    }

    mgr.addLabel(`현재 손실(Loss): ${by.toFixed(2)}`, new THREE.Vector3(this.ballPos.x, by + 0.7, this.ballPos.z), 'accent-amber');
    mgr.addLabel('최저점 (목표)', new THREE.Vector3(0, 0.4, 0), 'accent-emerald');
  }

  _stepGradient() {
    const { dx, dz } = this._lossGrad(this.ballPos.x, this.ballPos.z);
    const nx = THREE.MathUtils.clamp(this.ballPos.x - this.lr * dx, -3.3, 3.3);
    const nz = THREE.MathUtils.clamp(this.ballPos.z - this.lr * dz, -3.3, 3.3);
    this.ballPos = { x: nx, z: nz };
    this.pathPts.push(new THREE.Vector3(nx, this._lossFn(nx, nz) + 0.12, nz));
    this.gdStep += 1;
    this.buildScene();
  }

  update(_dt, elapsed) {
    if (this.lab === 'perceptron') {
      this.pulses.forEach((p) => {
        let t = (elapsed * 0.65 + p.offset) % 1;
        if (this.pulseDir < 0) t = 1 - t;
        p.mesh.position.lerpVectors(p.a, p.b, t);
      });
    }
  }

  getSidebarConfig(refresh) {
    const z = this.inputs[0] * this.weights[0] + this.inputs[1] * this.weights[1] + this.inputs[2] * this.weights[2] + this.bias;
    const prob = this._sigmoid(z);

    return {
      unitTag: 'UNIT Ⅴ · 딥러닝 이해하기',
      title: '딥러닝 이해하기',
      subtitle: 'CO₂ 용접 퍼셉트론, 순전파·역전파, 경사하강법과 학습률, 과대적합 방지',
      labs: [
        { id: 'perceptron', label: 'CO₂ 용접 퍼셉트론 · 신경망' },
        { id: 'gradient', label: '3D 경사하강법 손실 지형' },
      ],
      activeLab: this.lab,
      onLabChange: (id) => { this.lab = id; this.buildScene(); refresh(); },
      html: this.lab === 'perceptron' ? `
        <div class="card">
          <div class="card-title">CO₂ 용접 시편 프리셋 (교재 4쪽 예제)</div>
          <div class="btn-grid" style="margin-bottom:8px">
            <button class="ctrl-btn" id="btn-spec-a">시편 A [2, 1, 3] → 정상</button>
            <button class="ctrl-btn" id="btn-spec-b">시편 B [1, 1, 3] → 불량</button>
          </div>
          <div class="control-group">
            <div class="control-row">
              <label>전류 x₁ (가중치 -2.0) <span class="val">${this.inputs[0]}</span></label>
              <input type="range" min="0" max="3" step="0.5" value="${this.inputs[0]}" data-in="0" />
            </div>
            <div class="control-row">
              <label>전압 x₂ (가중치 +0.5) <span class="val">${this.inputs[1]}</span></label>
              <input type="range" min="0" max="3" step="0.5" value="${this.inputs[1]}" data-in="1" />
            </div>
            <div class="control-row">
              <label>속도 x₃ (가중치 +1.5) <span class="val">${this.inputs[2]}</span></label>
              <input type="range" min="0" max="3" step="0.5" value="${this.inputs[2]}" data-in="2" />
            </div>
          </div>
        </div>
        <div class="card">
          <div class="card-title">신호 방향 & 과적합 방지</div>
          <div class="btn-grid" style="margin-bottom:8px">
            <button class="ctrl-btn ${this.pulseDir === 1 ? 'active' : ''}" id="btn-fwd">① 순전파 (예측)</button>
            <button class="ctrl-btn ${this.pulseDir === -1 ? 'active' : ''}" id="btn-bwd">② 오차 역전파 (수정)</button>
          </div>
          <button class="ctrl-btn ${this.dropout ? 'active' : ''}" id="btn-drop" style="width:100%">드롭아웃(Dropout) ${this.dropout ? 'ON' : 'OFF'}</button>
          <div class="formula-box" style="margin-top:8px">
            z = (-2×${this.inputs[0]}) + (0.5×${this.inputs[1]}) + (1.5×${this.inputs[2]}) - 2 = ${z.toFixed(2)}<br/>
            σ(z) = ${(prob * 100).toFixed(1)}% (${prob > 0.5 ? '불량 판정' : '정상 판정'})
          </div>
        </div>
        <details class="card">
          <summary class="card-title" style="cursor:pointer">활성화 함수 4종 & 손실 함수 매핑</summary>
          <ul>
            <li><strong>계단 함수:</strong> 0/1 출력 (초기 퍼셉트론)</li>
            <li><strong>시그모이드:</strong> 0~1 확률 (이진 분류 출력층 + 이진 교차 엔트로피)</li>
            <li><strong>ReLU:</strong> 0 이하는 0, 양수 그대로 (대부분의 은닉층)</li>
            <li><strong>소프트맥스:</strong> 확률 합=1 (다중 분류 출력층 + 범주형 교차 엔트로피)</li>
            <li><strong>회귀:</strong> 연속 숫자 예측 (MSE 손실)</li>
          </ul>
        </details>
      ` : `
        <div class="card">
          <div class="card-title">학습률(Learning Rate) & 경사 하강</div>
          <div class="control-row" style="margin-bottom:8px">
            <label>학습률 (LR) <span class="val">${this.lr.toFixed(2)}</span></label>
            <input type="range" min="0.05" max="1.65" step="0.05" value="${this.lr}" id="rng-lr" />
          </div>
          <div class="btn-grid cols-3" style="margin-bottom:8px">
            <button class="ctrl-btn" data-lr="0.08">작음 (느림)</button>
            <button class="ctrl-btn" data-lr="0.30">적절 (수렴)</button>
            <button class="ctrl-btn" data-lr="1.45">큼 (발산)</button>
          </div>
          <div class="btn-grid">
            <button class="ctrl-btn primary" id="btn-gd-step">1스텝 이동 (${this.gdStep}회)</button>
            <button class="ctrl-btn" id="btn-gd-reset">위치 초기화</button>
          </div>
        </div>
        <div class="callout">
          <strong>옵티마이저 & 학습 인자:</strong> Adam은 모멘텀(방향 관성)과 RMSProp(보폭 조절)을 결합한 대표 옵티마이저입니다. 학습 곡선에서 검증 손실이 오르기 시작하면 <strong>조기 종료(Early Stopping)</strong>를 적용합니다.
        </div>
        <details class="card">
          <summary class="card-title" style="cursor:pointer">하이퍼파라미터 · 과대적합 방지 · 5-겹 교차검증</summary>
          <ul>
            <li><strong>반복(Iteration):</strong> 사진 1,200장 ÷ 배치 100 = 1에포크당 12회, 20에포크 = 총 240회 수정.</li>
            <li><strong>초기화:</strong> Xavier, He 초기화 사용.</li>
            <li><strong>과대적합 방지 5종:</strong> 데이터 증강, 조기 종료, 드롭아웃, L1·L2 가중치 규제, 모델 단순화.</li>
            <li><strong>K-겹 교차검증:</strong> 데이터를 K묶음으로 나누어 K번 학습·평가 후 평균(적은 불량 데이터에 유용).</li>
          </ul>
        </details>
      `,
      bind: (container) => {
        const sa = container.querySelector('#btn-spec-a');
        if (sa) sa.addEventListener('click', () => { this.inputs = [2, 1, 3]; this.buildScene(); refresh(); });
        const sb = container.querySelector('#btn-spec-b');
        if (sb) sb.addEventListener('click', () => { this.inputs = [1, 1, 3]; this.buildScene(); refresh(); });
        container.querySelectorAll('[data-in]').forEach((inp) => {
          inp.addEventListener('input', (e) => {
            this.inputs[Number(inp.dataset.in)] = Number(e.target.value);
            this.buildScene();
            refresh();
          });
        });
        const fwd = container.querySelector('#btn-fwd');
        if (fwd) fwd.addEventListener('click', () => { this.pulseDir = 1; this.buildScene(); refresh(); });
        const bwd = container.querySelector('#btn-bwd');
        if (bwd) bwd.addEventListener('click', () => { this.pulseDir = -1; this.buildScene(); refresh(); });
        const drop = container.querySelector('#btn-drop');
        if (drop) drop.addEventListener('click', () => { this.dropout = !this.dropout; this.buildScene(); refresh(); });

        const rlr = container.querySelector('#rng-lr');
        if (rlr) rlr.addEventListener('input', (e) => { this.lr = Number(e.target.value); refresh(); });
        container.querySelectorAll('[data-lr]').forEach((b) => {
          b.addEventListener('click', () => { this.lr = Number(b.dataset.lr); refresh(); });
        });
        const gds = container.querySelector('#btn-gd-step');
        if (gds) gds.addEventListener('click', () => { this._stepGradient(); refresh(); });
        const gdr = container.querySelector('#btn-gd-reset');
        if (gdr) gdr.addEventListener('click', () => {
          this.ballPos = { x: -2.6, z: 2.2 };
          this.pathPts = [];
          this.gdStep = 0;
          this.buildScene();
          refresh();
        });
      },
    };
  }
}
