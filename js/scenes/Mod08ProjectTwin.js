import * as THREE from 'three';
import { addStudioFloor, createPipeSegment, createGlowingSphere } from '../engine/ThreeHelpers.js';

const STAGES_6 = [
  '① 문제 정의 (Ⅷ)',
  '② 데이터 수집 (Ⅱ)',
  '③ 데이터 전처리 (Ⅲ)',
  '④ AI 모델링 (Ⅳ·Ⅴ·Ⅵ)',
  '⑤ 모델 평가 (Ⅳ·Ⅵ)',
  '⑥ 배포 및 활용 (Ⅶ·Ⅷ)',
];

const HW_BOARDS = [
  { name: '아두이노 우노', role: '실시간 제어 (모터·릴레이·경광등)', color: 0x38bdf8 },
  { name: 'ESP32', role: 'Wi-Fi·블루투스 원격 촬영·수집', color: 0x2dd4bf },
  { name: '라즈베리파이 5 + AI HAT+', role: 'YOLO 실시간 비드 촬영·판정', color: 0x34d399 },
  { name: 'NVIDIA 젯슨 오린 나노', role: 'GPU 소형 AI, 다중 카메라·로봇', color: 0xa3e635 },
  { name: 'AI 비전 센서 (허스키렌즈)', role: '노코드 버튼 학습·실습용', color: 0xfbbf24 },
];

export class Mod08ProjectTwin {
  constructor() {
    this.lab = 'twin'; // 'twin' | 'lifecycle'
    this.solveMode = 'hybrid'; // 'sensor' | 'ai' | 'hybrid'
    this.gateAngle = 0;
    this.alarmOn = false;
    this.activeStage = 0;
    this.pipes = [];
    this.gateMesh = null;
    this.alarmMesh = null;
    this.statusText = 'Ⅷ. AI 문제 정의와 프로젝트 설계 3D 랩';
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
    this.pipes = [];
    this.gateMesh = null;
    this.alarmMesh = null;
    addStudioFloor(scene, 24, 24);

    if (this.lab === 'twin') {
      mgr.setCameraPreset([0, 6.2, 11.5], [0, 1.0, 0], false);
      this._buildTwinScene(scene, mgr);
    } else {
      mgr.setCameraPreset([0, 7.2, 12.0], [0, 1.0, 0], false);
      this._buildLifecycleScene(scene, mgr);
    }
  }

  _buildTwinScene(scene, mgr) {
    // Conveyor belt
    const belt = new THREE.Mesh(
      new THREE.BoxGeometry(11.0, 0.25, 2.2),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.5, roughness: 0.45 })
    );
    belt.position.set(0, 0.25, 0);
    scene.add(belt);

    // Station A: Laser Displacement Sensor (x = -2.4)
    if (this.solveMode === 'sensor' || this.solveMode === 'hybrid') {
      const laserBox = new THREE.Mesh(
        new THREE.BoxGeometry(0.6, 0.5, 0.6),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8 })
      );
      laserBox.position.set(-2.4, 2.4, 0);
      const laserBeam = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.03, 1.6, 8),
        new THREE.MeshBasicMaterial({ color: 0xfb7185 })
      );
      laserBeam.position.set(-2.4, 1.4, 0);
      scene.add(laserBox, laserBeam);
      mgr.addLabel('감지 A: 레이저 변위 센서', new THREE.Vector3(-2.6, 2.95, 0));
    }

    // Station B: Camera + Raspberry Pi 5 + AI HAT+ (x = 0.4)
    if (this.solveMode === 'ai' || this.solveMode === 'hybrid') {
      const camBox = new THREE.Mesh(
        new THREE.BoxGeometry(0.7, 0.55, 0.7),
        new THREE.MeshStandardMaterial({ color: 0x34d399 })
      );
      camBox.position.set(0.4, 2.4, 0);
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(0.85, 1.5, 16, 1, true),
        new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.18, side: THREE.DoubleSide })
      );
      cone.position.set(0.4, 1.45, 0);
      scene.add(camBox, cone);
      mgr.addLabel('판단 B: 라즈베리파이5 + AI HAT+', new THREE.Vector3(0.4, 3.55, 0), 'accent-emerald');
    }

    // Station C: Arduino Uno + Sorting Gate + Alarm Beacon (x = 3.2)
    this.gateMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.85, 1.8),
      new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.5, roughness: 0.3 })
    );
    this.gateMesh.position.set(3.2, 0.85, 0);
    scene.add(this.gateMesh);

    this.alarmMesh = createGlowingSphere(0.28, 0xfb7185, 0.2);
    this.alarmMesh.position.set(3.2, 2.4, -1.2);
    scene.add(this.alarmMesh);
    mgr.addLabel('행동: 아두이노 게이트·경광등', new THREE.Vector3(3.4, 2.9, -1.2), 'accent-amber');

    // Moving test pipes: 0=Normal, 1=Undercut 0.6mm (dimension defect), 2=Pore (shape defect)
    const pipeTypes = [
      { kind: '정상 배관', color: 0x34d399 },
      { kind: '언더컷 0.6mm (치수)', color: 0x38bdf8 },
      { kind: '기공 결함 (모양)', color: 0xfb7185 },
    ];
    pipeTypes.forEach((pt, idx) => {
      const p = createPipeSegment(0.34, 1.2, pt.color);
      p.rotation.y = Math.PI / 2;
      scene.add(p);
      this.pipes.push({ mesh: p, kind: pt.kind, idx, offset: idx / 3 });
    });
  }

  _buildLifecycleScene(scene, mgr) {
    // 6-stage circular cycle
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(3.8, 0.05, 10, 64),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45 })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.5;
    scene.add(ring);

    STAGES_6.forEach((lbl, i) => {
      const angle = (i / 6) * Math.PI * 2 - Math.PI / 2;
      const x = Math.cos(angle) * 3.8;
      const z = Math.sin(angle) * 3.8;
      const isSel = i === this.activeStage;
      const node = createGlowingSphere(isSel ? 0.42 : 0.28, isSel ? 0xfbbf24 : 0x38bdf8, isSel ? 0.75 : 0.35);
      node.position.set(x, 0.8, z);
      scene.add(node);
      mgr.addLabel(lbl, new THREE.Vector3(x, 1.5, z), isSel ? 'accent-amber' : '');
      mgr.registerClickable(node, () => {
        this.activeStage = i;
        this.buildScene();
        this.onRefreshUI?.();
      });
    });

    // 5 Physical AI Hardware Boards in a row at z = 5.4
    HW_BOARDS.forEach((hw, i) => {
      const bx = -4.2 + i * 2.1;
      const board = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 0.16, 1.0),
        new THREE.MeshStandardMaterial({ color: hw.color, roughness: 0.35 })
      );
      board.position.set(bx, 0.2, 5.4);
      scene.add(board);
      mgr.addLabel(hw.name, new THREE.Vector3(bx, 0.7, 5.4));
    });
  }

  update(_dt, elapsed) {
    if (this.lab === 'twin' && this.pipes.length > 0) {
      let rejectActive = false;
      this.pipes.forEach((p) => {
        const prog = (elapsed * 0.12 + p.offset) % 1;
        const x = -5.0 + prog * 10.0;
        let caught = false;
        if (p.idx === 1 && (this.solveMode === 'sensor' || this.solveMode === 'hybrid')) caught = true;
        if (p.idx === 2 && (this.solveMode === 'ai' || this.solveMode === 'hybrid')) caught = true;

        const z = caught && x > 3.2 ? THREE.MathUtils.lerp(0, 1.7, Math.min(1, (x - 3.2) / 1.5)) : 0;
        p.mesh.position.set(x, 0.75, z);
        if (caught && x > 2.6 && x < 4.2) rejectActive = true;
      });

      if (this.gateMesh) {
        const targetRot = rejectActive ? 0.65 : 0;
        this.gateMesh.rotation.y = THREE.MathUtils.lerp(this.gateMesh.rotation.y, targetRot, 0.15);
      }
      if (this.alarmMesh) {
        this.alarmMesh.material.emissiveIntensity = rejectActive ? 1.2 : 0.1;
      }
    }
  }

  getSidebarConfig(refresh) {
    this.onRefreshUI = refresh;
    const modeDesc = {
      sensor: '관점 A (레이저 센서 + 규칙 SW): 언더컷 깊이 0.6mm > 0.5mm처럼 치수 결함은 정확히 잡지만, 기공·균열(분홍 배관)은 놓칩니다.',
      ai: '관점 B (카메라 + 비전 AI YOLO): 기공(0.91)·균열(0.84)처럼 모양 결함은 잘 찾지만, 정밀 치수(0.6mm) 측정에는 한계가 있습니다.',
      hybrid: '혼합 방식 (최적): 치수는 레이저 센서+SW, 모양 결함은 비전 AI(라즈베리파이5+AI HAT+)로 판정 후 아두이노 게이트로 모두 걸러냅니다.',
    };

    const stageDetails = [
      '현장 문제 도출, AI 적용 필요성·가능성 판단, 해결 방식 선택, OKR·이해관계자·요구사항 정의',
      '필요한 원시 데이터 수집 및 양·분포·품질(6대 기준) 확인',
      '정제(결측/이상치)·라벨링·변환(스케일링/인코딩)·증강 및 학습/검증/시험 분할',
      '문제 출력 형태(회귀/분류/탐지/분할/이상탐지)에 맞는 알고리즘 선택 및 학습',
      '시험 데이터로 핵심 결과(KR: 재현율 95%+, 0.1초 이내) 달성 여부 평가',
      '피지컬 AI 장비(감지-판단-행동) 현장 배포, 윤리 점검, 드리프트 감시·롤백 운영',
    ];

    return {
      unitTag: 'UNIT Ⅷ · AI 문제 정의와 프로젝트 설계',
      title: 'AI 문제 정의와 프로젝트 설계',
      subtitle: 'AI 프로젝트 6단계, 해결 방식(센서·SW·AI), OKR·요구사항, 피지컬 AI',
      labs: [
        { id: 'twin', label: '피지컬 AI 검사 라인 3D 트윈' },
        { id: 'lifecycle', label: '6단계 순환 · 피지컬 AI 장비' },
      ],
      activeLab: this.lab,
      onLabChange: (id) => { this.lab = id; this.buildScene(); refresh(); },
      html: this.lab === 'twin' ? `
        <div class="card">
          <div class="card-title">배관 용접부 검사 해결 방식 전환</div>
          <div class="btn-grid cols-3" style="margin-bottom:8px">
            <button class="ctrl-btn ${this.solveMode === 'sensor' ? 'active' : ''}" data-sm="sensor">센서+SW</button>
            <button class="ctrl-btn ${this.solveMode === 'ai' ? 'active' : ''}" data-sm="ai">비전 AI</button>
            <button class="ctrl-btn ${this.solveMode === 'hybrid' ? 'active' : ''}" data-sm="hybrid">혼합 방식</button>
          </div>
          <p>${modeDesc[this.solveMode]}</p>
        </div>
        <div class="card">
          <div class="card-title">배관 검사 AI의 OKR 예시</div>
          <ul>
            <li><strong>목표(O):</strong> 비전 AI로 배관 용접부의 불량을 놓치지 않고 잡아내자</li>
            <li><strong>KR 1 (성능):</strong> 불량 재현율 95% 이상</li>
            <li><strong>KR 2 (속도):</strong> 사진 1장 0.1초 이내 판정 (10 FPS 이상)</li>
            <li><strong>KR 3 (효율):</strong> 검사 시간 50% 단축</li>
          </ul>
        </div>
        <details class="card">
          <summary class="card-title" style="cursor:pointer">AI 적합 6대 업무 · 이해관계자 · 요구사항</summary>
          <ul>
            <li><strong>AI 적합 업무:</strong> 자원배분 어려움, 대용량 처리, 전문가 부족(RT 판독), 예측 가능(고장시점), 반복 예/아니오, 융복합 데이터.</li>
            <li><strong>이해관계자:</strong> 생산팀장·품질검사원·용접작업자·AI개발자·설비담당·고객사.</li>
            <li><strong>요구사항:</strong> 기능("~을 한다": 결함 탐지·표시·경보) vs 비기능("얼마나 잘": 재현율 95%+, 0.1초, 비식별화).</li>
          </ul>
        </details>
      ` : `
        <div class="card">
          <div class="card-title">${STAGES_6[this.activeStage]} (3D 노드 클릭 가능)</div>
          <p>${stageDetails[this.activeStage]}</p>
        </div>
        <div class="card">
          <div class="card-title">피지컬 AI 대표 장비 (감지-판단-행동)</div>
          <ul>
            ${HW_BOARDS.map((h) => `<li><strong>${h.name}:</strong> ${h.role}</li>`).join('')}
          </ul>
        </div>
      `,
      bind: (container) => {
        container.querySelectorAll('[data-sm]').forEach((b) => b.addEventListener('click', () => { this.solveMode = b.dataset.sm; this.buildScene(); refresh(); }));
      },
    };
  }
}
