import * as THREE from 'three';
import { addStudioFloor, createPipeSegment, createGlowingSphere } from '../engine/ThreeHelpers.js';

const STATIONS = [
  { id: 'mod01', unit: 'Ⅰ', title: '산업 인공지능 기초', color: 0x38bdf8, desc: 'AI⊃ML⊃DL · 제조 4대 활용 · AI 봄과 겨울' },
  { id: 'mod02', unit: 'Ⅱ', title: 'AI 데이터 이해와 수집', color: 0x2dd4bf, desc: '원시→원천→레이블링 · 파이프라인 · 품질 6대 기준' },
  { id: 'mod03', unit: 'Ⅲ', title: '데이터 분석 및 시각화', color: 0x34d399, desc: 'GIGO · 박스플롯 IQR · 스케일링 · 3D 히트맵' },
  { id: 'mod04', unit: 'Ⅳ', title: '머신러닝 모델 이해하기', color: 0xa3e635, desc: '결정경계 4종 · 회귀 잔차 · 혼동행렬' },
  { id: 'mod05', unit: 'Ⅴ', title: '딥러닝 이해하기', color: 0xfbbf24, desc: 'CO₂ 용접 퍼셉트론 · 역전파 · 경사하강 지형' },
  { id: 'mod06', unit: 'Ⅵ', title: '비전 AI 이해하기', color: 0xfb923c, desc: 'RGB 텐서 · CNN 합성곱 · 7대 과업 · ROC/IoU' },
  { id: 'mod07', unit: 'Ⅶ', title: 'AI 윤리와 책임 있는 활용', color: 0xfb7185, desc: 'No.7 편향 Grad-CAM · 비식별화 · 데이터 드리프트' },
  { id: 'mod08', unit: 'Ⅷ', title: 'AI 문제 정의·프로젝트 설계', color: 0xa78bfa, desc: '6단계 순환 · 센서+SW vs AI · 피지컬 AI 트윈' },
];

export class HubFactoryScene {
  constructor(onNavigate) {
    this.onNavigate = onNavigate;
    this.statusText = '스마트 용접·배관 AI 팩토리 허브 (스테이션 클릭 시 이동)';
    this.floaters = [];
    this.pipes = [];
  }

  init(mgr) {
    this.mgr = mgr;
    const scene = mgr.scene;
    mgr.setCameraPreset([0, 11.5, 16.5], [0, 0.8, 0], true);
    addStudioFloor(scene, 28, 28);

    // Circular AI lifecycle ring
    const ringGeo = new THREE.TorusGeometry(6.8, 0.06, 12, 96);
    const ringMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.6 });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.08;
    scene.add(ring);

    // Central welding pipe conveyor miniature
    const beltGeo = new THREE.BoxGeometry(5.6, 0.25, 1.8);
    const beltMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.5, roughness: 0.5 });
    const belt = new THREE.Mesh(beltGeo, beltMat);
    belt.position.y = 0.35;
    scene.add(belt);

    // Inspection arch
    const archMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.3 });
    const postL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.0, 0.2), archMat);
    postL.position.set(0, 1.35, -0.95);
    const postR = postL.clone();
    postR.position.z = 0.95;
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.2, 2.2), archMat);
    topBar.position.set(0, 2.35, 0);
    scene.add(postL, postR, topBar);

    const scanBeam = new THREE.Mesh(
      new THREE.ConeGeometry(0.75, 1.6, 16, 1, true),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.18, side: THREE.DoubleSide })
    );
    scanBeam.position.set(0, 1.45, 0);
    scene.add(scanBeam);

    for (let i = 0; i < 3; i++) {
      const p = createPipeSegment(0.32, 1.3, i === 1 ? 0x64748b : 0x475569);
      p.position.set(-2 + i * 2, 0.8, 0);
      p.rotation.y = Math.PI / 2;
      scene.add(p);
      this.pipes.push(p);
    }
    mgr.addLabel('중앙 배관 용접 AI 검사 라인', new THREE.Vector3(0, 2.75, 0), 'accent-amber');

    // 8 Unit Stations around the ring
    STATIONS.forEach((st, idx) => {
      const angle = (idx / STATIONS.length) * Math.PI * 2 - Math.PI / 2;
      const x = Math.cos(angle) * 6.8;
      const z = Math.sin(angle) * 6.8;

      const group = new THREE.Group();
      group.position.set(x, 0, z);

      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(0.95, 1.1, 0.32, 24),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6, roughness: 0.35 })
      );
      base.position.y = 0.16;
      base.castShadow = true;
      group.add(base);

      const orb = createGlowingSphere(0.42, st.color, 0.55);
      orb.position.y = 1.15;
      group.add(orb);
      this.floaters.push({ mesh: orb, phase: idx * 0.7 });

      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(0.65, 0.03, 8, 32),
        new THREE.MeshBasicMaterial({ color: st.color, transparent: true, opacity: 0.65 })
      );
      halo.rotation.x = Math.PI / 2;
      halo.position.y = 1.15;
      group.add(halo);

      scene.add(group);
      mgr.addLabel(`${st.unit}. ${st.title}`, new THREE.Vector3(x, 2.05, z));
      mgr.registerClickable(group, () => this.onNavigate(st.id));
    });
  }

  update(_dt, elapsed) {
    this.floaters.forEach((f) => {
      f.mesh.position.y = 1.15 + Math.sin(elapsed * 2 + f.phase) * 0.12;
      f.mesh.rotation.y = elapsed * 0.8 + f.phase;
    });
    this.pipes.forEach((p, idx) => {
      p.position.x = ((elapsed * 0.85 + idx * 1.9) % 5.6) - 2.8;
    });
  }

  getSidebarConfig() {
    return {
      unitTag: '3D FACTORY HUB',
      title: '산업 인공지능 기초 3D 랩',
      subtitle: '용접·배관 스마트 제조 현장을 중심으로 8개 단원의 핵심 원리를 3D로 직접 조작하며 학습합니다.',
      labs: [{ id: 'hub', label: '전체 맵' }],
      activeLab: 'hub',
      html: `
        <div class="card">
          <div class="card-title">탐색 방법</div>
          <p>3D 공간의 각 스테이션(Ⅰ~Ⅷ)을 직접 클릭하거나 상단 단원 메뉴를 눌러 해당 단원의 인터랙티브 3D 실험실로 이동하세요.</p>
        </div>
        <div class="card">
          <div class="card-title">8개 단원 바로가기</div>
          <div class="btn-grid">
            ${STATIONS.map((s) => `<button class="ctrl-btn" data-nav="${s.id}">${s.unit}. ${s.title}</button>`).join('')}
          </div>
        </div>
        <div class="callout">
          <strong>학습 포인트:</strong> 모든 단원은 <strong>배관 용접부 외관·비파괴 검사</strong>와 <strong>설비 예지보전</strong> 사례로 유기적으로 연결되어 있습니다.
        </div>
      `,
      bind: (container) => {
        container.querySelectorAll('[data-nav]').forEach((btn) => {
          btn.addEventListener('click', () => this.onNavigate(btn.dataset.nav));
        });
      },
    };
  }
}
