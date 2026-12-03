import * as THREE from 'three';
import { addStudioFloor, createGlowingSphere } from '../engine/ThreeHelpers.js';

export class Mod02DataPipeline {
  constructor() {
    this.lab = 'pipeline'; // 'pipeline' | 'quality'
    this.processMode = 'realtime'; // 'batch' | 'realtime'
    this.collectTech = 'ETL';
    this.quality = {
      diversity: 85,
      sufficiency: 80,
      realism: 90,
      uniformity: 80,
      reliability: 90,
      fairness: 85,
    };
    this.packets = [];
    this.radarMesh = null;
    this.statusText = 'Ⅱ. AI 데이터 이해와 수집 3D 랩';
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
    this.packets = [];
    this.radarMesh = null;

    if (this.lab === 'pipeline') {
      mgr.show3D(this.statusText);
      addStudioFloor(scene, 24, 24);
      mgr.setCameraPreset([0, 6.2, 12.2], [0, 1.0, 0], false);
      this._buildPipelineScene(scene, mgr);
    } else {
      this._renderQuality2D(mgr);
    }
  }

  _buildPipelineScene(scene, mgr) {
    // Main conveyor belt: x = -6 to +2
    const belt = new THREE.Mesh(
      new THREE.BoxGeometry(9.2, 0.24, 2.0),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.5, roughness: 0.45 })
    );
    belt.position.set(-1.6, 0.25, 0);
    scene.add(belt);

    // 2 Processing Gates: 정제 게이트 & 레이블링 게이트
    const gates = [
      { x: -3.2, title: '정제·전처리 게이트', sub: '이상치·오류 제거', color: 0x38bdf8 },
      { x: 0.2, title: '레이블링·어노테이션', sub: '정답·참값 부착', color: 0x34d399 },
    ];
    gates.forEach((g) => {
      const arch = new THREE.Mesh(
        new THREE.BoxGeometry(0.45, 1.9, 2.3),
        new THREE.MeshStandardMaterial({ color: g.color, transparent: true, opacity: 0.28, roughness: 0.2 })
      );
      arch.position.set(g.x, 1.2, 0);
      scene.add(arch);
      mgr.addLabel(g.title, new THREE.Vector3(g.x, 2.45, 0), g.color === 0x34d399 ? 'accent-emerald' : '');
    });

    mgr.addLabel('① 원시 데이터 (Raw)', new THREE.Vector3(-5.2, 1.5, 0), 'accent-coral');
    mgr.addLabel('② 원천 데이터 (Source)', new THREE.Vector3(-1.5, 1.5, 0));
    mgr.addLabel('③ 레이블링 데이터', new THREE.Vector3(1.9, 1.5, 0), 'accent-emerald');

    // 3 Storage Towers at x = 4.6
    const storages = [
      { z: -2.5, title: '관계형 DB (RDB)', desc: '정형 데이터 (행·열)', color: 0x38bdf8 },
      { z: 0.0, title: 'NoSQL DB', desc: '반정형 (JSON·로그)', color: 0xfbbf24 },
      { z: 2.5, title: '객체 스토리지', desc: '비정형 (이미지·영상)', color: 0xa78bfa },
    ];
    storages.forEach((s) => {
      const tower = new THREE.Mesh(
        new THREE.CylinderGeometry(0.65, 0.72, 2.0, 20),
        new THREE.MeshStandardMaterial({ color: s.color, roughness: 0.3, metalness: 0.4, transparent: true, opacity: 0.85 })
      );
      tower.position.set(4.8, 1.0, s.z);
      scene.add(tower);
      mgr.addLabel(s.title, new THREE.Vector3(4.8, 2.35, s.z));
    });

    // Animated Data Packets (0=Structured, 1=Semi, 2=Unstructured)
    const shapes = [
      new THREE.BoxGeometry(0.36, 0.36, 0.36),
      new THREE.OctahedronGeometry(0.24),
      new THREE.SphereGeometry(0.24, 16, 16),
    ];
    const colors = [0x38bdf8, 0xfbbf24, 0xa78bfa];
    for (let i = 0; i < 9; i++) {
      const type = i % 3;
      const m = new THREE.Mesh(
        shapes[type],
        new THREE.MeshStandardMaterial({ color: colors[type], emissive: colors[type], emissiveIntensity: 0.35 })
      );
      scene.add(m);
      this.packets.push({ mesh: m, type, offset: i / 9 });
    }
  }

  _renderQuality2D(mgr) {
    const keys = ['diversity', 'sufficiency', 'realism', 'uniformity', 'reliability', 'fairness'];
    const labels = ['1. 다양성', '2. 충분성', '3. 사실성', '4. 균일성', '5. 신뢰성', '6. 공평성'];
    const cx = 240;
    const cy = 175;
    const R = 120;

    const polyPts = keys.map((k, i) => {
      const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
      const r = (this.quality[k] / 100) * R;
      return `${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`;
    }).join(' ');

    const rings = [0.25, 0.5, 0.75, 1.0].map((ratio) => {
      const pts = keys.map((_, i) => {
        const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
        return `${(cx + Math.cos(a) * R * ratio).toFixed(1)},${(cy + Math.sin(a) * R * ratio).toFixed(1)}`;
      }).join(' ');
      return `<polygon points="${pts}" fill="none" stroke="#e0e0e0" stroke-width="1" />`;
    }).join('');

    const avg = Math.round(keys.reduce((s, k) => s + this.quality[k], 0) / 6);
    const html = `
      <div class="stage-2d-card">
        <div class="stage-2d-title">데이터 품질 특성 6대 기준 (NCS) & 무결성 레이더</div>
        <div class="stage-2d-sub">우측 슬라이더를 움직여 6대 기준 충족 수준과 종합 무결성 지수를 확인하세요.</div>
        <svg viewBox="0 0 480 350" class="svg-2d" style="max-width:500px;margin:0 auto">
          ${rings}
          ${keys.map((k, i) => {
            const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
            const ax = cx + Math.cos(a) * R;
            const ay = cy + Math.sin(a) * R;
            const lx = cx + Math.cos(a) * (R + 34);
            const ly = cy + Math.sin(a) * (R + 24);
            const warn = this.quality[k] < 50;
            return `
              <line x1="${cx}" y1="${cy}" x2="${ax}" y2="${ay}" stroke="#d2d2d7" stroke-width="1" />
              <text x="${lx}" y="${ly}" text-anchor="middle" dominant-baseline="middle" fill="${warn ? '#d92d4b' : '#1d1d1f'}" font-size="12" font-weight="600">${labels[i]} (${this.quality[k]}%)</text>
            `;
          }).join('')}
          <polygon points="${polyPts}" fill="rgba(0, 102, 204, 0.16)" stroke="${avg >= 70 ? '#0066cc' : '#d92d4b'}" stroke-width="2.5" />
          <text x="${cx}" y="${cy}" text-anchor="middle" dominant-baseline="middle" fill="${avg >= 70 ? '#0066cc' : '#d92d4b'}" font-size="16" font-weight="700">무결성 ${avg}%</text>
        </svg>
      </div>
    `;
    mgr.show2D(html, 'Ⅱ. 데이터 품질 6대 기준 2D 레이더');
  }

  update(_dt, elapsed) {
    if (this.lab === 'pipeline') {
      const speed = this.processMode === 'realtime' ? 0.18 : 0.1;
      this.packets.forEach((p) => {
        let prog = (elapsed * speed + p.offset) % 1;
        if (this.processMode === 'batch') {
          prog = Math.floor(prog * 5) / 5 + (prog % 0.2) * 0.25;
        }
        const x = -5.8 + prog * 10.6;
        const targetZ = p.type === 0 ? -2.5 : p.type === 1 ? 0 : 2.5;
        const z = x > 2.0 ? THREE.MathUtils.lerp(0, targetZ, Math.min(1, (x - 2.0) / 2.8)) : 0;
        p.mesh.position.set(x, 0.65 + Math.sin(elapsed * 4 + p.offset * 10) * 0.04, z);
        p.mesh.rotation.y = elapsed * 1.5;
      });
    }
  }

  getSidebarConfig(refresh) {
    const techDesc = {
      ETL: '내부 정형 DB(성적·설비 센서 DB)에서 추출(Extract) → 변환(Transform) → 적재(Load).',
      '크롤링': '웹페이지에서 원하는 정보를 자동 수집 (외부 데이터 수집).',
      'Open API': '공공데이터포털 등 공개 인터페이스로 정해진 요청 방식에 따라 수집.',
      '로그 수집기': '웹서버·공장 설비 온도/진동 로그를 실시간 자동 수집.',
      '크라우드 소싱': '다수의 인력이 사진 라벨링 등 단순 작업을 분담해 대량 구축.',
    };
    const keys = [
      ['diversity', '1. 다양성 (낮/밤/우천·작업자 다양)'],
      ['sufficiency', '2. 충분성 (이미지 5,000+·Q&A 3,000+)'],
      ['realism', '3. 사실성 (실제 현장 환경 반영)'],
      ['uniformity', '4. 균일성 (정상·불량 카테고리 균등)'],
      ['reliability', '5. 신뢰성 (신뢰 기관·출처 기록)'],
      ['fairness', '6. 공평성 (지역·인종 등 편향 배제)'],
    ];

    return {
      unitTag: 'UNIT Ⅱ · AI 데이터 이해와 수집',
      title: 'AI 데이터 이해와 수집',
      subtitle: '원시→원천→레이블링 가공, 데이터 파이프라인, 데이터 품질 6대 기준',
      labs: [
        { id: 'pipeline', label: '3D 데이터 파이프라인' },
        { id: 'quality', label: '품질 6대 기준 시뮬레이터' },
      ],
      activeLab: this.lab,
      onLabChange: (id) => {
        this.lab = id;
        this.buildScene();
        refresh();
      },
      html: this.lab === 'pipeline' ? `
        <div class="card">
          <div class="card-title">수집 기술 선택</div>
          <div class="btn-grid" style="margin-bottom:8px">
            ${Object.keys(techDesc).map((t) => `<button class="ctrl-btn ${this.collectTech === t ? 'active' : ''}" data-tech="${t}">${t}</button>`).join('')}
          </div>
          <p>${techDesc[this.collectTech]}</p>
        </div>
        <div class="card">
          <div class="card-title">처리 방식 비교</div>
          <div class="btn-grid">
            <button class="ctrl-btn ${this.processMode === 'realtime' ? 'active' : ''}" data-mode="realtime">실시간 처리 (즉시)</button>
            <button class="ctrl-btn ${this.processMode === 'batch' ? 'active' : ''}" data-mode="batch">배치 처리 (모아 처리)</button>
          </div>
        </div>
        <div class="card">
          <div class="card-title">데이터 형태별 저장소</div>
          <ul>
            <li><strong style="color:#38bdf8">정형 (큐브):</strong> 행·열 스키마, 엑셀/설비 DB → RDB</li>
            <li><strong style="color:#fbbf24">반정형 (팔면체):</strong> 태그·키 구조, JSON/로그 → NoSQL</li>
            <li><strong style="color:#a78bfa">비정형 (구체):</strong> 스키마 없음, 이미지/영상/음성 → 객체 스토리지</li>
          </ul>
        </div>
      ` : `
        <div class="card">
          <div class="card-title">데이터 품질 특성 6대 기준 (NCS) 조절</div>
          <div class="control-group">
            ${keys.map(([k, lbl]) => `
              <div class="control-row">
                <label>${lbl} <span class="val">${this.quality[k]}%</span></label>
                <input type="range" min="10" max="100" value="${this.quality[k]}" data-q="${k}" />
              </div>
            `).join('')}
          </div>
        </div>
        <div class="callout">
          <strong>데이터 무결성(Data Integrity):</strong> 데이터가 현실과 정확하고 완전하게 일치하는 특성입니다. 무결성이 훼손되면 AI는 잘못된 규칙을 학습합니다.
        </div>
      `,
      bind: (container) => {
        container.querySelectorAll('[data-tech]').forEach((b) => {
          b.addEventListener('click', () => { this.collectTech = b.dataset.tech; refresh(); });
        });
        container.querySelectorAll('[data-mode]').forEach((b) => {
          b.addEventListener('click', () => { this.processMode = b.dataset.mode; refresh(); });
        });
        container.querySelectorAll('[data-q]').forEach((inp) => {
          inp.addEventListener('input', (e) => {
            this.quality[inp.dataset.q] = Number(e.target.value);
            this.buildScene();
            const valSpan = inp.parentElement.querySelector('.val');
            if (valSpan) valSpan.textContent = `${e.target.value}%`;
          });
        });
      },
    };
  }
}
