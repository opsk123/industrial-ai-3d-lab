import * as THREE from 'three';
import { addStudioFloor, createGlowingSphere } from '../engine/ThreeHelpers.js';

const TIMELINE = [
  { year: 1950, y: 0.8, label: '1950 튜링 테스트', phase: '태동', desc: '앨런 튜링이 "기계는 생각할 수 있는가?" 질문과 튜링 테스트 제안' },
  { year: 1956, y: 2.3, label: '1956 다트머스 · AI 명명', phase: '1차 봄', desc: '존 매카시가 인공지능(AI) 용어 공식 사용, 1958 로젠블랫 퍼셉트론' },
  { year: 1969, y: 0.4, label: '1969 XOR 한계 (1차 겨울)', phase: '1차 겨울', desc: '민스키·페퍼트가 단층 퍼셉트론의 XOR 비선형 문제 한계 지적' },
  { year: 1982, y: 2.6, label: '1980s 전문가 시스템 · 역전파', phase: '2차 봄', desc: '규칙 기반 전문가 시스템과 1986 루멜하트·힌튼 오류 역전파' },
  { year: 1990, y: 0.5, label: '1987~93 규칙 한계 (2차 겨울)', phase: '2차 겨울', desc: '수작업 규칙 유지비·예외 상황 표현 한계 및 하드웨어 제약' },
  { year: 2012, y: 3.4, label: '2012 AlexNet (딥러닝)', phase: '3차 봄', desc: '빅데이터+GPU로 ImageNet 우승, 딥러닝 시대 개막' },
  { year: 2016, y: 4.1, label: '2016 AlphaGo', phase: '3차 봄', desc: '이세돌 9단 상대 승리로 복잡한 판단 능력 입증' },
  { year: 2024, y: 5.0, label: '2017~ 생성형 AI (Transformer)', phase: '3차 봄', desc: 'Transformer 기반 ChatGPT·Gemini·Claude 및 오픈소스 Llama 확산' },
];

export class Mod01Foundations {
  constructor() {
    this.lab = 'spectrum'; // 'spectrum' | 'timeline'
    this.aiLevel = 'weak';
    this.selectedCase = 0;
    this.selectedYearIdx = 2;
    this.statusText = 'Ⅰ. 산업 인공지능 기초 3D 랩';
    this.animNodes = [];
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
    this.animNodes = [];

    if (this.lab === 'spectrum') {
      mgr.show3D(this.statusText);
      addStudioFloor(scene, 24, 24);
      mgr.setCameraPreset([0, 5.5, 11.5], [0, 1.5, 0], false);
      this._buildSpectrumScene(scene, mgr);
    } else {
      this._renderTimeline2D(mgr);
    }
  }

  _buildSpectrumScene(scene, mgr) {
    // AI > ML > DL concentric shells on the left (-3.2, 2.1, 0)
    const cx = -3.2;
    const cy = 2.1;

    const aiShell = new THREE.Mesh(
      new THREE.SphereGeometry(2.1, 32, 32),
      new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.16, roughness: 0.15, wireframe: false })
    );
    aiShell.position.set(cx, cy, 0);
    scene.add(aiShell);

    const aiWire = new THREE.Mesh(
      new THREE.SphereGeometry(2.12, 18, 14),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0.25 })
    );
    aiWire.position.set(cx, cy, 0);
    scene.add(aiWire);

    const mlShell = new THREE.Mesh(
      new THREE.SphereGeometry(1.38, 28, 28),
      new THREE.MeshStandardMaterial({ color: 0x34d399, transparent: true, opacity: 0.3, roughness: 0.2 })
    );
    mlShell.position.set(cx, cy, 0);
    scene.add(mlShell);

    const dlCore = createGlowingSphere(0.72, 0xfb7185, 0.65);
    dlCore.position.set(cx, cy, 0);
    scene.add(dlCore);

    this.animNodes.push(aiWire, mlShell, dlCore);

    mgr.addLabel('인공지능 (AI)', new THREE.Vector3(cx, cy + 2.25, 0));
    mgr.addLabel('머신러닝 (ML)', new THREE.Vector3(cx - 1.3, cy + 1.0, 0.8), 'accent-emerald');
    mgr.addLabel('딥러닝 (DL)', new THREE.Vector3(cx, cy, 0.85), 'accent-coral');

    // Manufacturing 4 Pillars on the right
    const pillars = [
      { title: '1. 장비 이상 조기탐지 (PdM)', sub: '고원금속 · 1시간 전 예측', pos: [2.2, 0, -1.8], color: 0x38bdf8 },
      { title: '2. 실시간 품질·공정 제어', sub: '(주)켐프 · 불량 32%→5%', pos: [5.0, 0, -1.8], color: 0x34d399 },
      { title: '3. 품질 이상 탐지·진단', sub: '조선내화 · X-ray 객체인식', pos: [2.2, 0, 1.8], color: 0xfbbf24 },
      { title: '4. 장비 운영 최적화', sub: '대명씨엔에스 · 생산성 +10%', pos: [5.0, 0, 1.8], color: 0xa78bfa },
    ];

    pillars.forEach((p, idx) => {
      const g = new THREE.Group();
      g.position.set(...p.pos);
      const isSel = this.selectedCase === idx;

      const ped = new THREE.Mesh(
        new THREE.BoxGeometry(1.8, 0.28, 1.8),
        new THREE.MeshStandardMaterial({ color: isSel ? 0x1e3a5f : 0x1e293b, metalness: 0.5, roughness: 0.4 })
      );
      ped.position.y = 0.14;
      g.add(ped);

      const h = isSel ? 1.55 : 1.1;
      const machine = new THREE.Mesh(
        new THREE.CylinderGeometry(0.45, 0.55, h, 16),
        new THREE.MeshStandardMaterial({
          color: p.color,
          emissive: p.color,
          emissiveIntensity: isSel ? 0.5 : 0.15,
          roughness: 0.3,
        })
      );
      machine.position.y = 0.28 + h / 2;
      g.add(machine);

      scene.add(g);
      mgr.addLabel(p.title, new THREE.Vector3(p.pos[0], 0.4 + h + 0.35, p.pos[2]), isSel ? 'accent-amber' : '');
      mgr.registerClickable(g, () => {
        this.selectedCase = idx;
        this.buildScene();
        this.onRefreshUI?.();
      });
    });
  }

  _renderTimeline2D(mgr) {
    const W = 720;
    const H = 310;
    const pts = TIMELINE.map((m, i) => ({
      x: 55 + (i / (TIMELINE.length - 1)) * (W - 110),
      y: H - 55 - (m.y / 5.4) * (H - 95),
      ...m,
      idx: i,
    }));
    const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');

    const html = `
      <div class="stage-2d-card">
        <div class="stage-2d-title">AI의 봄과 겨울 타임라인 (1950 ~ 현재)</div>
        <div class="stage-2d-sub">각 연도 노드를 클릭하면 해당 시대의 핵심 사건과 한계를 확인할 수 있습니다.</div>
        <svg viewBox="0 0 ${W} ${H}" class="svg-2d">
          <line x1="40" y1="${H - 45}" x2="${W - 30}" y2="${H - 45}" stroke="#e0e0e0" stroke-width="2" />
          <path d="${d}" fill="none" stroke="#0066cc" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />
          ${pts.map((p) => {
            const isSel = p.idx === this.selectedYearIdx;
            const isWinter = p.phase.includes('겨울');
            const fill = isWinter ? '#86868b' : '#0066cc';
            return `
              <g class="tl-node" data-idx="${p.idx}" style="cursor:pointer">
                <circle cx="${p.x}" cy="${p.y}" r="${isSel ? 11 : 7}" fill="${fill}" stroke="${isSel ? '#1d1d1f' : '#ffffff'}" stroke-width="2.5" />
                <text x="${p.x}" y="${H - 22}" text-anchor="middle" fill="${isSel ? '#0066cc' : '#6e6e73'}" font-size="11" font-weight="700">${p.year}</text>
                <text x="${p.x}" y="${p.y - 14}" text-anchor="middle" fill="${isSel ? '#1d1d1f' : '#333333'}" font-size="10.5" font-weight="${isSel ? 700 : 500}">${p.phase}</text>
              </g>
            `;
          }).join('')}
        </svg>
        <div style="margin-top:12px;display:flex;align-items:center;gap:16px;background:#f5f5f7;padding:10px 14px;border-radius:12px;border:1px solid #e0e0e0">
          <svg width="96" height="72" viewBox="0 0 96 72">
            <rect x="2" y="2" width="92" height="68" rx="8" fill="#ffffff" stroke="#d2d2d7"/>
            <circle cx="26" cy="20" r="6" fill="#0066cc"/><circle cx="70" cy="52" r="6" fill="#0066cc"/>
            <circle cx="70" cy="20" r="6" fill="#d92d4b"/><circle cx="26" cy="52" r="6" fill="#d92d4b"/>
            <line x1="14" y1="58" x2="82" y2="14" stroke="#b45309" stroke-width="2" stroke-dasharray="4 3"/>
          </svg>
          <div style="font-size:12px;color:#333333;line-height:1.5">
            <strong style="color:#d92d4b">1969 XOR 한계:</strong> 단층 퍼셉트론은 직선 1개로 대각선 쌍(청/적)을 분리할 수 없으나, <strong>다층 퍼셉트론(MLP) + 역전파</strong>로 해결되었습니다.
          </div>
        </div>
      </div>
    `;
    const container = mgr.show2D(html, 'Ⅰ. AI의 봄·겨울 2D 타임라인');
    container.querySelectorAll('.tl-node').forEach((g) => {
      g.addEventListener('click', () => {
        this.selectedYearIdx = Number(g.dataset.idx);
        this.buildScene();
        this.onRefreshUI?.();
      });
    });
  }

  update(_dt, elapsed) {
    if (this.lab === 'spectrum' && this.animNodes.length >= 3) {
      this.animNodes[0].rotation.y = elapsed * 0.25;
      this.animNodes[1].rotation.y = -elapsed * 0.4;
      this.animNodes[2].scale.setScalar(1 + Math.sin(elapsed * 2.5) * 0.05);
    }
  }

  getSidebarConfig(refresh) {
    this.onRefreshUI = refresh;
    const cases = [
      { name: '고원금속 (단조프레스)', desc: '무선 진동센서 주파수 대역 분석으로 부품 파손 약 1시간 전 예측 (설비 예지보전 PdM).' },
      { name: '(주)켐프 (도금공정)', desc: '전류·시간·두께 등 공정 조건 분석으로 최적 생산 조건 도출, 불량률 32% → 5% 감소.' },
      { name: '조선내화(주) (X-ray 검사)', desc: '내화물 X-ray 검사 영상에 객체 인식 AI를 적용해 미세 결함 검출 정확도 향상·시간 단축.' },
      { name: '대명씨엔에스(주) (프레스 금형)', desc: '프레스 소리 데이터 주파수 분석으로 금형 수명을 예측해 비가동 감소 및 생산성 10% 향상.' },
    ];
    const aiTypes = {
      weak: { title: '약한 인공지능 (ANI, Narrow AI)', text: '정해진 규칙·특정 과업 범위 내에서 작동 (불량품 검사 AI, 지능형 CCTV, 번역).' },
      strong: { title: '강한 인공지능 (AGI, General AI)', text: '인간과 동등한 인지·추론·감정·범용 문제해결 능력 (영화 속 자비스). ※존 설(1980)의 철학적 강한 AI와 범용 AI는 구분됨.' },
      super: { title: '초인공지능 (ASI, Super AI)', text: '사고와 행동 모든 면에서 인간의 능력을 능가하는 단계 (현재 가설 단계).' },
    };
    const m = TIMELINE[this.selectedYearIdx];

    return {
      unitTag: 'UNIT Ⅰ · 산업 인공지능 기초',
      title: '산업 인공지능 기초',
      subtitle: 'AI⊃ML⊃DL 포함관계, 제조업 4대 활용 분야, AI 발전사(봄과 겨울)',
      labs: [
        { id: 'spectrum', label: 'AI 스펙트럼 & 제조 4대 분야' },
        { id: 'timeline', label: 'AI의 봄·겨울 타임라인' },
      ],
      activeLab: this.lab,
      onLabChange: (id) => {
        this.lab = id;
        this.buildScene();
        refresh();
      },
      html: this.lab === 'spectrum' ? `
        <div class="card">
          <div class="card-title">인간 활동 유사성에 따른 분류 (ISO/IEC 22989)</div>
          <div class="btn-grid cols-3" style="margin-bottom:8px">
            <button class="ctrl-btn ${this.aiLevel === 'weak' ? 'active' : ''}" data-lvl="weak">약한 AI</button>
            <button class="ctrl-btn ${this.aiLevel === 'strong' ? 'active' : ''}" data-lvl="strong">강한 AI</button>
            <button class="ctrl-btn ${this.aiLevel === 'super' ? 'active' : ''}" data-lvl="super">초인공지능</button>
          </div>
          <p><strong>${aiTypes[this.aiLevel].title}</strong><br/>${aiTypes[this.aiLevel].text}</p>
        </div>
        <div class="card">
          <div class="card-title">제조업 AI 활용 4대 분야 (3D 기둥 클릭 가능)</div>
          <p><strong>${cases[this.selectedCase].name}</strong></p>
          <p style="margin-top:4px">${cases[this.selectedCase].desc}</p>
        </div>
        <div class="callout">
          <strong>포함 관계:</strong> 인공지능(AI) &gt; 머신러닝(ML) &gt; 딥러닝(DL). 현재 제조 현장의 불량 검출·예지보전은 대부분 <strong>약한(좁은) AI</strong>입니다.
        </div>
      ` : `
        <div class="card">
          <div class="card-title">선택된 시대: ${m.year} (${m.phase})</div>
          <p><strong>${m.label}</strong></p>
          <p style="margin-top:4px">${m.desc}</p>
        </div>
        <div class="card">
          <div class="card-title">AI가 다시 주목받는 3가지 이유</div>
          <ul>
            <li><strong>빅데이터:</strong> SNS·영상·공장 IoT 센서 데이터 폭증</li>
            <li><strong>컴퓨팅 기술:</strong> GPU와 클라우드 대규모 연산</li>
            <li><strong>공유 문화:</strong> 논문·코드·데이터셋·오픈소스(Llama 등)</li>
          </ul>
        </div>
      `,
      bind: (container) => {
        container.querySelectorAll('[data-lvl]').forEach((b) => {
          b.addEventListener('click', () => {
            this.aiLevel = b.dataset.lvl;
            refresh();
          });
        });
      },
    };
  }
}
