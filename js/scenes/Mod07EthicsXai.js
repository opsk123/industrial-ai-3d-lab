import * as THREE from 'three';
import { addStudioFloor, createPipeSegment, createGlowingSphere } from '../engine/ThreeHelpers.js';

export class Mod07EthicsXai {
  constructor() {
    this.lab = 'xai'; // 'xai' | 'drift'
    this.modelType = 'biased'; // 'biased' | 'healthy'
    this.deidentify = false;
    this.driftAmount = 0.0; // 0.0 to 1.0 (wire supplier changed)
    this.rolledBack = false;
    this.statusText = 'Ⅶ. AI 윤리와 책임 있는 활용 3D 랩';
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

    if (this.lab === 'xai') {
      mgr.setCameraPreset([0, 5.2, 9.2], [0, 1.2, 0], false);
      this._buildXaiScene(scene, mgr);
    } else {
      mgr.setCameraPreset([4.5, 5.0, 8.8], [0, 1.3, 0], false);
      this._buildDriftScene(scene, mgr);
    }
  }

  _buildXaiScene(scene, mgr) {
    // Workbench table
    const table = new THREE.Mesh(
      new THREE.BoxGeometry(6.8, 0.25, 3.8),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 })
    );
    table.position.y = 0.25;
    scene.add(table);

    // Welded pipe specimen in center
    const pipe = createPipeSegment(0.6, 3.4, 0x64748b);
    pipe.position.set(-0.4, 1.0, 0);
    scene.add(pipe);

    // Pore defect on bead
    const pore = createGlowingSphere(0.13, 0x0f172a, 0.1);
    pore.position.set(-0.4, 1.62, 0.12);
    scene.add(pore);

    // 'No.7' Tag on the corner of workbench
    const tag = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.15, 0.65),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.4, roughness: 0.4 })
    );
    tag.position.set(2.3, 0.45, 1.2);
    scene.add(tag);
    mgr.addLabel('작업대 번호표 [No.7]', new THREE.Vector3(2.3, 0.85, 1.2));

    // Grad-CAM 3D Heatmap Sphere
    const heatPos = this.modelType === 'biased' ? new THREE.Vector3(2.3, 0.55, 1.2) : new THREE.Vector3(-0.4, 1.62, 0.12);
    const heat = new THREE.Mesh(
      new THREE.SphereGeometry(0.68, 24, 24),
      new THREE.MeshBasicMaterial({ color: 0xfb7185, transparent: true, opacity: 0.48 })
    );
    heat.position.copy(heatPos);
    scene.add(heat);

    mgr.addLabel(
      this.modelType === 'biased'
        ? 'Grad-CAM 경고: 결함이 아닌 No.7 번호표에 집중!'
        : 'Grad-CAM 정상: 실제 용접 기공 결함에 집중!',
      heatPos.clone().add(new THREE.Vector3(0, 0.95, 0)),
      this.modelType === 'biased' ? 'accent-coral' : 'accent-emerald'
    );

    // Worker silhouette / privacy shield at the back
    const workerHead = new THREE.Mesh(
      new THREE.SphereGeometry(0.35, 16, 16),
      new THREE.MeshStandardMaterial({
        color: this.deidentify ? 0x38bdf8 : 0xfdba74,
        transparent: this.deidentify,
        opacity: this.deidentify ? 0.35 : 1.0,
        wireframe: this.deidentify,
      })
    );
    workerHead.position.set(-2.5, 2.2, -1.4);
    scene.add(workerHead);
    mgr.addLabel(
      this.deidentify ? '작업자 얼굴·이름표 비식별화 완료' : '개인정보 노출 (얼굴·사번)',
      new THREE.Vector3(-2.5, 2.8, -1.4),
      this.deidentify ? 'accent-emerald' : 'accent-coral'
    );
  }

  _buildDriftScene(scene, mgr) {
    // Training distribution (blue cloud)
    const trainCenter = new THREE.Vector3(-1.5, 1.4, 0);
    for (let i = 0; i < 18; i++) {
      const angle = i * 1.1;
      const r = 0.4 + (i % 4) * 0.25;
      const s = createGlowingSphere(0.12, 0x38bdf8, 0.4);
      s.position.set(trainCenter.x + Math.cos(angle) * r, trainCenter.y + Math.sin(i) * 0.45, Math.sin(angle) * r);
      scene.add(s);
    }
    mgr.addLabel('학습 당시 데이터 분포', new THREE.Vector3(-1.5, 2.5, 0));

    // Decision boundary wall
    const wallX = this.rolledBack ? -0.1 : 0.0;
    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 3.0, 4.4),
      new THREE.MeshStandardMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.35 })
    );
    wall.position.set(wallX, 1.5, 0);
    scene.add(wall);

    // Live operating data cloud shifting with driftAmount
    const shiftX = this.rolledBack ? 0 : this.driftAmount * 2.2;
    const liveCenter = new THREE.Vector3(-1.2 + shiftX, 1.4, 0.3);
    const isDrifted = shiftX > 0.9;
    for (let i = 0; i < 16; i++) {
      const angle = i * 1.3;
      const r = 0.35 + (i % 3) * 0.28;
      const s = createGlowingSphere(0.13, isDrifted ? 0xfb7185 : 0x34d399, 0.55);
      s.position.set(liveCenter.x + Math.cos(angle) * r, liveCenter.y + Math.cos(i) * 0.4, liveCenter.z + Math.sin(angle) * r);
      scene.add(s);
    }

    mgr.addLabel(
      this.rolledBack
        ? '롤백/재학습 완료: 안전 상태 복구'
        : isDrifted
        ? '데이터 드리프트 발생! (와이어 광택 변화 → 오탐 FP 급증)'
        : '정상 운영 데이터 (분포 일치)',
      new THREE.Vector3(liveCenter.x, 2.6, 0.3),
      this.rolledBack || !isDrifted ? 'accent-emerald' : 'accent-coral'
    );
  }

  getSidebarConfig(refresh) {
    return {
      unitTag: 'UNIT Ⅶ · AI 윤리와 책임 있는 활용',
      title: 'AI 윤리와 책임 있는 활용',
      subtitle: 'XAI(Grad-CAM) 편향 검증, 개인정보 비식별화, 데이터 드리프트와 롤백',
      labs: [
        { id: 'xai', label: "No.7 편향 탐정 · 비식별화" },
        { id: 'drift', label: '데이터 드리프트 · 롤백 콘솔' },
      ],
      activeLab: this.lab,
      onLabChange: (id) => { this.lab = id; this.buildScene(); refresh(); },
      html: this.lab === 'xai' ? `
        <div class="card">
          <div class="card-title">설명 가능한 AI (XAI · Grad-CAM) 비교</div>
          <div class="btn-grid" style="margin-bottom:8px">
            <button class="ctrl-btn ${this.modelType === 'biased' ? 'active' : ''}" data-mt="biased">편향 모델 (No.7 함정)</button>
            <button class="ctrl-btn ${this.modelType === 'healthy' ? 'active' : ''}" data-mt="healthy">신뢰 모델 (기공 탐지)</button>
          </div>
          <p>정확도가 높아도 <strong>'No.7' 번호표</strong> 같은 가짜 단서로 맞혔다면 다른 작업대에서는 오작동합니다. 히트맵으로 판단 근거를 반드시 확인해야 합니다.</p>
        </div>
        <div class="card">
          <div class="card-title">개인정보 보호 & 비식별화</div>
          <button class="ctrl-btn ${this.deidentify ? 'active' : ''}" id="btn-deid" style="width:100%;margin-bottom:8px">
            비식별화(블러/기호 치환) ${this.deidentify ? 'ON' : 'OFF'}
          </button>
          <div class="formula-box">
            ${this.deidentify ? '$@계정$으로 보고서 제출 (안전)' : 'welder01@abc.com으로 보고서 제출 (노출)'}
          </div>
        </div>
        <details class="card">
          <summary class="card-title" style="cursor:pointer">국가 AI 윤리기준(3대 원칙·10대 요건) & 편향 3종</summary>
          <ul>
            <li><strong>3대 기본원칙:</strong> 인간 존엄성, 사회의 공공선, 기술의 합목적성 (최고가치: 인간성).</li>
            <li><strong>데이터 편향 3종:</strong> 표본(대표성) 편향, 측정 편향(카메라 A/B 차이), 레이블 편향(검사원 기준 상이).</li>
            <li><strong>생성형 AI 4원칙:</strong> 환각(Hallucination) 원본 검증, 기밀·도면 입력 금지, 출처 밝히기, 최종 책임은 사람.</li>
          </ul>
        </details>
      ` : `
        <div class="card">
          <div class="card-title">운영 중 환경 변화 (Data Drift)</div>
          <div class="control-row" style="margin-bottom:8px">
            <label>용접 와이어 교체에 따른 광택 변화 <span class="val">${Math.round(this.driftAmount * 100)}%</span></label>
            <input type="range" min="0" max="1" step="0.1" value="${this.driftAmount}" id="rng-drift" />
          </div>
          <button class="ctrl-btn primary" id="btn-rollback" style="width:100%">
            ${this.rolledBack ? '실시간 드리프트 모드로 복귀' : '이전 안전 버전 롤백 / 재학습'}
          </button>
        </div>
        <div class="card">
          <div class="card-title">안전 직결 4원칙 & AI 기본법</div>
          <ul>
            <li>위험한 오류(FN) 기준 평가 및 불확실 확률(0.4~0.6) 사람 최종 확인</li>
            <li>오작동 시 즉시 멈춤/수동 전환 및 판정·형상 이력 기록</li>
            <li><strong>AI 기본법(2026.1 시행):</strong> 고영향·생성형 AI 투명성·안전성 확보 의무</li>
          </ul>
        </div>
      `,
      bind: (container) => {
        container.querySelectorAll('[data-mt]').forEach((b) => b.addEventListener('click', () => { this.modelType = b.dataset.mt; this.buildScene(); refresh(); }));
        const deid = container.querySelector('#btn-deid');
        if (deid) deid.addEventListener('click', () => { this.deidentify = !this.deidentify; this.buildScene(); refresh(); });
        const rd = container.querySelector('#rng-drift');
        if (rd) rd.addEventListener('input', (e) => { this.driftAmount = Number(e.target.value); this.rolledBack = false; this.buildScene(); refresh(); });
        const rb = container.querySelector('#btn-rollback');
        if (rb) rb.addEventListener('click', () => { this.rolledBack = !this.rolledBack; this.buildScene(); refresh(); });
      },
    };
  }
}
