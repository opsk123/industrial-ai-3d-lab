import * as THREE from 'three';
import { addStudioFloor, createPipeSegment, createGlowingSphere } from '../engine/ThreeHelpers.js';

const CONV_IN = [
  [1, 2, 0, 1],
  [0, 1, 3, 1],
  [2, 1, 0, 0],
  [1, 0, 1, 2],
];
const CONV_K = [
  [1, 0],
  [0, 1],
];

export class Mod06VisionAI {
  constructor() {
    this.lab = 'cnn'; // 'cnn' | 'tasks'
    this.convStep = 0; // 0..8
    this.poolMode = 'max'; // 'max' | 'avg'
    this.visionTask = 'detection'; // 'classification' | 'detection' | 'segmentation' | 'keypoint' | 'anomaly' | 'ocr' | 'vla'
    this.threshold = 0.5;
    this.boxShift = 1; // 0, 1, 2 for IoU demo
    this.statusText = 'Ⅵ. 비전 AI 이해하기 3D 랩';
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
    addStudioFloor(scene, 24, 24);

    if (this.lab === 'cnn') {
      mgr.setCameraPreset([0, 5.2, 11.2], [0, 1.5, 0], false);
      this._buildCnnScene(scene, mgr);
    } else {
      mgr.setCameraPreset([0, 4.4, 8.2], [-1.3, 1.4, 0], false);
      this._buildTasksScene(scene, mgr);
    }
  }

  _buildCnnScene(scene, mgr) {
    // 1. RGB 3-Channel Tensor Exploded View on the left (-4.2)
    const chColors = [0xfb7185, 0x34d399, 0x38bdf8];
    const chNames = ['R', 'G', 'B'];
    chColors.forEach((col, ci) => {
      const slab = new THREE.Mesh(
        new THREE.BoxGeometry(1.8, 1.8, 0.14),
        new THREE.MeshStandardMaterial({ color: col, transparent: true, opacity: 0.55, roughness: 0.25 })
      );
      slab.position.set(-4.3 + ci * 0.25, 1.8, -0.8 + ci * 0.8);
      scene.add(slab);
      mgr.addLabel(`${chNames[ci]} 채널`, new THREE.Vector3(-4.3 + ci * 0.25, 2.9, -0.8 + ci * 0.8));
    });
    mgr.addLabel('3차원 컬러 텐서 (높이, 너비, 3)', new THREE.Vector3(-4.0, 0.5, 0.8), 'accent-amber');

    // 2. 4x4 Input Grid at x = -0.7, y = 2.6..0.8
    const stepR = Math.floor(this.convStep / 3);
    const stepC = this.convStep % 3;

    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const val = CONV_IN[r][c];
        const inWin = r >= stepR && r < stepR + 2 && c >= stepC && c < stepC + 2;
        const cell = new THREE.Mesh(
          new THREE.BoxGeometry(0.58, 0.58, 0.18 + val * 0.08),
          new THREE.MeshStandardMaterial({
            color: inWin ? 0xfbbf24 : 0x334155,
            emissive: inWin ? 0xb45309 : 0x000000,
            emissiveIntensity: 0.4,
          })
        );
        cell.position.set(-1.3 + c * 0.65, 2.8 - r * 0.65, 0);
        scene.add(cell);
      }
    }
    mgr.addLabel('입력 (4×4) & 2×2 필터', new THREE.Vector3(-0.3, 3.45, 0));

    // 3. 3x3 Feature Map Output at x = 3.2
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const idx = r * 3 + c;
        const done = idx <= this.convStep;
        const isCurr = idx === this.convStep;
        const fVal =
          CONV_IN[r][c] * CONV_K[0][0] +
          CONV_IN[r][c + 1] * CONV_K[0][1] +
          CONV_IN[r + 1][c] * CONV_K[1][0] +
          CONV_IN[r + 1][c + 1] * CONV_K[1][1];

        const outCell = new THREE.Mesh(
          new THREE.BoxGeometry(0.58, 0.58, done ? 0.2 + fVal * 0.08 : 0.08),
          new THREE.MeshStandardMaterial({
            color: isCurr ? 0x34d399 : done ? 0x38bdf8 : 0x1e293b,
            emissive: isCurr ? 0x059669 : 0x000000,
            emissiveIntensity: 0.5,
          })
        );
        outCell.position.set(2.4 + c * 0.65, 2.5 - r * 0.65, 0);
        scene.add(outCell);
      }
    }
    mgr.addLabel('특징 맵 (3×3)', new THREE.Vector3(3.05, 3.15, 0), 'accent-emerald');
  }

  _buildTasksScene(scene, mgr) {
    // Central 3D welded pipe with defects
    const pipe = createPipeSegment(0.75, 4.6, 0x475569);
    pipe.position.set(-1.5, 1.1, 0);
    scene.add(pipe);

    // 2 pore defects on the weld bead
    const pore1 = createGlowingSphere(0.14, 0xfb7185, 0.7);
    pore1.position.set(-1.5, 1.85, 0.25);
    const pore2 = createGlowingSphere(0.12, 0xfb7185, 0.7);
    pore2.position.set(-1.5, 1.72, -0.42);
    scene.add(pore1, pore2);

    if (this.visionTask === 'classification') {
      mgr.addLabel('이미지 분류 (ResNet): 불량(기공) 95%', new THREE.Vector3(-1.5, 2.55, 0), 'accent-coral');
    } else if (this.visionTask === 'detection') {
      // Ground truth vs shifted predicted box for IoU demo
      const gtBox = new THREE.Mesh(
        new THREE.BoxGeometry(0.6, 0.6, 0.6),
        new THREE.MeshBasicMaterial({ color: 0x34d399, wireframe: true })
      );
      gtBox.position.copy(pore1.position);
      const predBox = new THREE.Mesh(
        new THREE.BoxGeometry(0.6, 0.6, 0.6),
        new THREE.MeshBasicMaterial({ color: 0xfbbf24, wireframe: true })
      );
      predBox.position.copy(pore1.position).add(new THREE.Vector3(this.boxShift * 0.15, 0, 0));
      scene.add(gtBox, predBox);
      const iouVal = this.boxShift === 0 ? 1.0 : this.boxShift === 1 ? 0.6 : 0.33;
      mgr.addLabel(`YOLO 객체 탐지 · IoU = ${iouVal.toFixed(2)} (${iouVal >= 0.5 ? 'TP' : 'FP'})`, new THREE.Vector3(-1.5, 2.55, 0), iouVal >= 0.5 ? 'accent-emerald' : 'accent-coral');
    } else if (this.visionTask === 'segmentation') {
      const mask = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 16, 16),
        new THREE.MeshBasicMaterial({ color: 0xfb7185, transparent: true, opacity: 0.55 })
      );
      mask.position.copy(pore1.position);
      scene.add(mask);
      mgr.addLabel('이미지 분할 (SAM 3 / Mask R-CNN): 픽셀 마스크 면적 계산', new THREE.Vector3(-1.5, 2.55, 0), 'accent-coral');
    } else if (this.visionTask === 'keypoint') {
      // Simple 3D worker arm skeleton
      const pts = [new THREE.Vector3(-2.6, 2.6, 1.2), new THREE.Vector3(-2.0, 2.0, 1.0), new THREE.Vector3(-1.5, 1.9, 0.4)];
      pts.forEach((p) => {
        const j = createGlowingSphere(0.11, 0x38bdf8, 0.8);
        j.position.copy(p);
        scene.add(j);
      });
      scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xfbbf24 })));
      mgr.addLabel('키포인트 검출 (MediaPipe 33관절): 팔꿈치 각도 113°', new THREE.Vector3(-2.0, 2.9, 1.0), 'accent-amber');
    } else if (this.visionTask === 'anomaly') {
      const heat = new THREE.Mesh(
        new THREE.SphereGeometry(0.38, 16, 16),
        new THREE.MeshBasicMaterial({ color: 0xfb923c, transparent: true, opacity: 0.5 })
      );
      heat.position.copy(pore1.position);
      scene.add(heat);
      mgr.addLabel('이상 탐지 (EfficientAD): 정상만 학습 → 이상 점수 0.87', new THREE.Vector3(-1.5, 2.55, 0), 'accent-amber');
    } else if (this.visionTask === 'ocr') {
      const plate = new THREE.Mesh(
        new THREE.BoxGeometry(1.3, 0.55, 0.08),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.7, roughness: 0.2 })
      );
      plate.position.set(-2.6, 1.1, 0.82);
      scene.add(plate);
      mgr.addLabel('OCR (PaddleOCR): W-1024 · SUS304 Ø50.8', new THREE.Vector3(-2.6, 1.75, 0.9), 'accent-emerald');
    } else {
      const traj = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.5, 2.2, 0.8),
        new THREE.Vector3(-1.5, 1.95, 0.0),
        new THREE.Vector3(-1.5, 2.1, -0.8),
      ]);
      scene.add(new THREE.Mesh(new THREE.TubeGeometry(traj, 24, 0.04, 8, false), new THREE.MeshBasicMaterial({ color: 0xa78bfa })));
      mgr.addLabel('VLA (RT-2/OpenVLA): "맞대기 이음부 따라 용접해" → 동작 궤적', new THREE.Vector3(-1.5, 2.65, 0), 'accent-violet');
    }
  }

  _calcCM(th) {
    // Centered around textbook example (200 welds: 20 defect, 180 normal) at th=0.5 -> TP=16, FN=4, FP=9, TN=171
    const shift = Math.round((0.5 - th) * 10);
    const tp = THREE.MathUtils.clamp(16 + Math.round(shift * 0.8), 4, 20);
    const fn = 20 - tp;
    const fp = THREE.MathUtils.clamp(9 + shift * 5, 1, 60);
    const tn = 180 - fp;
    return { tp, fp, fn, tn };
  }

  getSidebarConfig(refresh) {
    const r = Math.floor(this.convStep / 3);
    const c = this.convStep % 3;
    const calcVal =
      CONV_IN[r][c] * CONV_K[0][0] +
      CONV_IN[r][c + 1] * CONV_K[0][1] +
      CONV_IN[r + 1][c] * CONV_K[1][0] +
      CONV_IN[r + 1][c + 1] * CONV_K[1][1];

    const { tp, fp, fn, tn } = this._calcCM(this.threshold);
    const acc = ((tp + tn) / 200) * 100;
    const prec = (tp / (tp + fp)) * 100;
    const rec = (tp / (tp + fn)) * 100;
    const spec = (tn / (tn + fp)) * 100;

    return {
      unitTag: 'UNIT Ⅵ · 비전 AI 이해하기',
      title: '비전 AI 이해하기',
      subtitle: 'RGB 텐서, CNN 합성곱·풀링, 비전 AI 7대 과업, 혼동행렬·ROC·IoU',
      labs: [
        { id: 'cnn', label: 'RGB 텐서 · CNN 합성곱' },
        { id: 'tasks', label: '7대 과업 · 임곗값 · IoU' },
      ],
      activeLab: this.lab,
      onLabChange: (id) => { this.lab = id; this.buildScene(); refresh(); },
      html: this.lab === 'cnn' ? `
        <div class="card">
          <div class="card-title">합성곱 슬라이딩 단계 (${this.convStep + 1} / 9)</div>
          <div class="control-row" style="margin-bottom:8px">
            <label>필터 위치 이동 <span class="val">(${r}, ${c})</span></label>
            <input type="range" min="0" max="8" step="1" value="${this.convStep}" id="rng-conv" />
          </div>
          <div class="formula-box">
            계산: (${CONV_IN[r][c]}×1) + (${CONV_IN[r][c + 1]}×0) + (${CONV_IN[r + 1][c]}×0) + (${CONV_IN[r + 1][c + 1]}×1) = ${calcVal}<br/>
            출력 크기 = (입력 - 필터 + 2×패딩) ÷ 스트라이드 + 1
          </div>
        </div>
        <div class="card">
          <div class="card-title">풀링(Pooling) & 전이 학습</div>
          <p><strong>2×2 최대 풀링(스트라이드 2):</strong> 특징 맵 크기를 절반으로 축소(26×26 → 13×13)하며 위치 변화에 강인해집니다.</p>
          <p style="margin-top:6px"><strong>전이 학습:</strong> 수백만 장으로 사전 학습된 ResNet·YOLO를 불러와 현장 불량 사진으로 추가 학습합니다.</p>
        </div>
        <details class="card">
          <summary class="card-title" style="cursor:pointer">텐서(Tensor) 0~3차원 & mAP · FPS 기준</summary>
          <ul>
            <li><strong>0D 스칼라:</strong> 배관 압력 350 / <strong>1D 벡터:</strong> [전류, 전압, 속도]</li>
            <li><strong>2D 행렬:</strong> 흑백 이미지(높이×너비) / <strong>3D 텐서:</strong> 컬러(높이×너비×3)</li>
            <li><strong>mAP / FPS:</strong> 기공(0.80)·균열(0.70)·언더컷(0.60) 평균 mAP=0.70 / 초당 4개 통과 라인은 최소 4 FPS 이상 필요.</li>
          </ul>
        </details>
      ` : `
        <div class="card">
          <div class="card-title">비전 AI 7대 과업 전환</div>
          <div class="btn-grid">
            <button class="ctrl-btn ${this.visionTask === 'classification' ? 'active' : ''}" data-vt="classification">1. 이미지 분류</button>
            <button class="ctrl-btn ${this.visionTask === 'detection' ? 'active' : ''}" data-vt="detection">2. 객체 탐지 (YOLO)</button>
            <button class="ctrl-btn ${this.visionTask === 'segmentation' ? 'active' : ''}" data-vt="segmentation">3. 분할 (SAM 3)</button>
            <button class="ctrl-btn ${this.visionTask === 'keypoint' ? 'active' : ''}" data-vt="keypoint">4. 키포인트</button>
            <button class="ctrl-btn ${this.visionTask === 'anomaly' ? 'active' : ''}" data-vt="anomaly">5. 이상 탐지</button>
            <button class="ctrl-btn ${this.visionTask === 'ocr' ? 'active' : ''}" data-vt="ocr">6. 문자 인식 (OCR)</button>
            <button class="ctrl-btn ${this.visionTask === 'vla' ? 'active' : ''}" data-vt="vla">7. VLA 로봇 제어</button>
          </div>
        </div>
        ${this.visionTask === 'detection' ? `
          <div class="card">
            <div class="card-title">IoU 예측 박스 어긋남 조절 (교재 11쪽)</div>
            <div class="btn-grid cols-3">
              <button class="ctrl-btn ${this.boxShift === 0 ? 'active' : ''}" data-iou="0">완전 일치 (1.0)</button>
              <button class="ctrl-btn ${this.boxShift === 1 ? 'active' : ''}" data-iou="1">1칸 어긋남 (0.6)</button>
              <button class="ctrl-btn ${this.boxShift === 2 ? 'active' : ''}" data-iou="2">2칸 어긋남 (0.33)</button>
            </div>
          </div>
        ` : ''}
        <div class="card">
          <div class="card-title">임곗값(Threshold) 트레이드오프 (200개 배관)</div>
          <div class="control-row" style="margin-bottom:8px">
            <label>판정 임곗값 <span class="val">${this.threshold.toFixed(2)}</span></label>
            <input type="range" min="0.1" max="0.9" step="0.1" value="${this.threshold}" id="rng-th" />
          </div>
          <div class="metric-grid" style="margin-bottom:8px">
            <div class="metric-box"><div class="m-label">정확도</div><div class="m-val">${acc.toFixed(1)}%</div></div>
            <div class="metric-box emerald"><div class="m-label">재현율 (민감도)</div><div class="m-val">${rec.toFixed(1)}%</div></div>
            <div class="metric-box amber"><div class="m-label">정밀도</div><div class="m-val">${prec.toFixed(1)}%</div></div>
            <div class="metric-box"><div class="m-label">특이도</div><div class="m-val">${spec.toFixed(1)}%</div></div>
          </div>
          <table class="mini-table">
            <thead>
              <tr><th>실제 \\ 예측</th><th>불량(양성)</th><th>정상(음성)</th></tr>
            </thead>
            <tbody>
              <tr><th>실제 불량</th><td class="badge-ok">TP = ${tp}</td><td class="badge-bad">FN = ${fn} (놓침)</td></tr>
              <tr><th>실제 정상</th><td style="color:#b45309;font-weight:600">FP = ${fp} (오탐)</td><td style="color:#0066cc;font-weight:600">TN = ${tn}</td></tr>
            </tbody>
          </table>
        </div>
      `,
      bind: (container) => {
        const rc = container.querySelector('#rng-conv');
        if (rc) rc.addEventListener('input', (e) => { this.convStep = Number(e.target.value); this.buildScene(); refresh(); });
        container.querySelectorAll('[data-vt]').forEach((b) => b.addEventListener('click', () => { this.visionTask = b.dataset.vt; this.buildScene(); refresh(); }));
        container.querySelectorAll('[data-iou]').forEach((b) => b.addEventListener('click', () => { this.boxShift = Number(b.dataset.iou); this.buildScene(); refresh(); }));
        const rth = container.querySelector('#rng-th');
        if (rth) rth.addEventListener('input', (e) => { this.threshold = Number(e.target.value); this.buildScene(); refresh(); });
      },
    };
  }
}
