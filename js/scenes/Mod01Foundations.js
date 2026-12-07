const TIMELINE = [
  { year: 1950, y: 0.8, label: '1950 튜링 테스트', phase: '태동', desc: '앨런 튜링이 "기계는 생각할 수 있는가?" 질문과 튜링 테스트(지능의 조작적 정의) 제안' },
  { year: 1956, y: 2.3, label: '1956 다트머스 · AI 명명', phase: '1차 봄', desc: '존 매카시가 인공지능(AI) 용어 공식 사용, 1958 로젠블랫 퍼셉트론, 1959 아서 새뮤얼 머신러닝' },
  { year: 1969, y: 0.4, label: '1969 XOR 한계 (1차 겨울)', phase: '1차 겨울', desc: '민스키·페퍼트가 단층 퍼셉트론의 XOR 비선형 문제 한계 지적, 1973 라이트힐 보고서' },
  { year: 1982, y: 2.6, label: '1980s 전문가 시스템 · 역전파', phase: '2차 봄', desc: '규칙 기반 전문가 시스템과 1986 루멜하트·힌튼·윌리엄스 오류 역전파(원형 1974 폴 워보스)' },
  { year: 1990, y: 0.5, label: '1987~93 규칙 한계 (2차 겨울)', phase: '2차 겨울', desc: '수작업 규칙 유지비·예외 상황 표현 한계 및 당시 하드웨어·저장장치 제약' },
  { year: 2012, y: 3.4, label: '2012 AlexNet (딥러닝)', phase: '3차 봄', desc: '2006 힌튼 DBN 이후 빅데이터+GPU로 2012 ImageNet 우승, 딥러닝 시대 개막' },
  { year: 2016, y: 4.1, label: '2016 AlphaGo', phase: '3차 봄', desc: '구글 딥마인드 알파고가 이세돌 9단 상대 승리로 복잡한 판단 능력 입증' },
  { year: 2024, y: 5.0, label: '2017~ 생성형 AI (Transformer)', phase: '3차 봄', desc: 'Transformer 기반 ChatGPT·Gemini·Claude·Grok 및 오픈소스 가중치(Llama) 확산' },
];

export class Mod01Foundations {
  constructor() {
    this.lab = 'spectrum'; // 'spectrum' | 'timeline'
    this.aiLevel = 'weak';
    this.selectedCase = 0;
    this.selectedYearIdx = 2;
    this.statusText = 'Ⅰ. 산업 인공지능 기초';
  }

  init(mgr) {
    this.mgr = mgr;
    this.buildScene();
  }

  buildScene() {
    if (this.lab === 'spectrum') {
      this._renderSpectrum2D(this.mgr);
    } else {
      this._renderTimeline2D(this.mgr);
    }
  }

  _renderSpectrum2D(mgr) {
    const cases = [
      { title: '1. 장비 이상 조기탐지 (PdM)', company: '고원금속', desc: '무선 진동센서 주파수 대역 분석 → 단조프레스 부품 파손 약 1시간 전 예측' },
      { title: '2. 실시간 품질·공정 제어', company: '(주)켐프', desc: '도금공정 전류·시간·두께 분석 → 최적 생산 조건 도출, 불량률 32% → 5% 감소' },
      { title: '3. 품질 이상 탐지·진단', company: '조선내화(주)', desc: '내화물 X-ray 검사 영상 이미지 변환 → 객체 인식 AI로 불량 검출 정확도 향상·시간 단축' },
      { title: '4. 장비 운영 최적화', company: '대명씨엔에스(주)', desc: '프레스 소리 데이터 주파수 분석 → 금형 수명 예측으로 비가동 감소, 생산성 10% 향상' },
    ];

    const html = `
      <div class="stage-2d-card">
        <div class="stage-2d-title">인공지능 · 머신러닝 · 딥러닝 포함 관계 & 제조업 4대 활용 분야</div>
        <div class="stage-2d-sub">AI ⊃ ML ⊃ DL 포함 구조를 확인하고, 아래 제조업 4대 활용 카드를 클릭해 현장 사례를 살펴보세요.</div>
        <svg viewBox="0 0 680 210" class="svg-2d" style="margin-bottom:14px">
          <rect x="20" y="12" width="640" height="186" rx="18" fill="rgba(0,102,204,0.06)" stroke="#0066cc" stroke-width="2" />
          <text x="42" y="42" fill="#0066cc" font-size="14" font-weight="700">인공지능 (AI, Artificial Intelligence)</text>
          <text x="42" y="62" fill="#333333" font-size="11.5">사람의 의사결정·문제해결·학습 등 지능 활동을 컴퓨터로 자동화</text>

          <rect x="220" y="76" width="420" height="108" rx="14" fill="rgba(26,143,92,0.08)" stroke="#1a8f5c" stroke-width="2" />
          <text x="240" y="102" fill="#1a8f5c" font-size="13.5" font-weight="700">머신러닝 (ML, 기계학습)</text>
          <text x="240" y="122" fill="#333333" font-size="11">코드로 명시하지 않은 동작을 데이터로부터 학습 (지도·비지도·강화학습)</text>

          <rect x="420" y="132" width="204" height="40" rx="10" fill="rgba(217,45,75,0.1)" stroke="#d92d4b" stroke-width="2" />
          <text x="522" y="156" text-anchor="middle" fill="#d92d4b" font-size="12.5" font-weight="700">딥러닝 (DL, 심층신경망)</text>
        </svg>

        <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px">
          ${cases.map((c, i) => `
            <div class="case-box" data-c="${i}" style="cursor:pointer;padding:12px;border-radius:12px;border:1.5px solid ${this.selectedCase === i ? '#0066cc' : '#e0e0e0'};background:${this.selectedCase === i ? 'rgba(0,102,204,0.05)' : '#fafafc'}">
              <div style="font-size:12.5px;font-weight:700;color:#1d1d1f">${c.title}</div>
              <div style="font-size:11.5px;font-weight:600;color:#0066cc;margin:2px 0">${c.company}</div>
              <div style="font-size:11.5px;color:#333333;line-height:1.45">${c.desc}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
    const el = mgr.show2D(html, 'Ⅰ. AI 개념 및 제조 4대 분야');
    el.querySelectorAll('.case-box').forEach((b) => {
      b.addEventListener('click', () => {
        this.selectedCase = Number(b.dataset.c);
        this.buildScene();
        this.onRefreshUI?.();
      });
    });
  }

  _renderTimeline2D(mgr) {
    const W = 720;
    const H = 310;
    const pts = TIMELINE.map((m, i) => ({
      ...m,
      x: 55 + (i / (TIMELINE.length - 1)) * (W - 110),
      y: H - 55 - (m.y / 5.4) * (H - 95),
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

  getSidebarConfig(refresh) {
    this.onRefreshUI = refresh;
    const aiTypes = {
      weak: { title: '약한 인공지능 (ANI, Narrow AI)', text: '정해진 규칙·특정 과업 범위 내에서 작동 (지능형 CCTV, 번역, 스팸 필터링, 불량품 검사 AI).' },
      strong: { title: '강한 인공지능 (AGI, General AI)', text: '인간과 동등한 인지·추론·감정·범용 문제해결 능력 (영화 속 자비스). ※존 설(1980)의 철학적 강한 AI와 범용 AI는 구분됨.' },
      super: { title: '초인공지능 (ASI, Super AI)', text: '사고와 행동 모든 면에서 인간의 능력을 능가하는 단계 (현재 가설 단계).' },
    };
    const m = TIMELINE[this.selectedYearIdx];

    return {
      unitTag: 'UNIT Ⅰ · 산업 인공지능 기초',
      title: '산업 인공지능 기초',
      subtitle: 'AI 정의·분류, 제조업 4대 활용 및 등대공장, AI 발전사(봄과 겨울)',
      labs: [
        { id: 'spectrum', label: 'AI 스펙트럼 · 제조 4대 분야' },
        { id: 'timeline', label: 'AI의 봄·겨울 타임라인' },
      ],
      activeLab: this.lab,
      onLabChange: (id) => { this.lab = id; this.buildScene(); refresh(); },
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
        <details class="card" open>
          <summary class="card-title" style="cursor:pointer">인공지능의 주요 정의 & WEF 등대공장</summary>
          <ul>
            <li><strong>NCS:</strong> 의사결정·문제해결·학습 등 사람 지능 활동의 컴퓨터 자동화</li>
            <li><strong>존 매카시(1956):</strong> 지능적인 기계를 만드는 과학이자 공학</li>
            <li><strong>러셀과 노빅:</strong> 환경을 지각하고 행동을 수행하는 지능적 에이전트 연구</li>
            <li><strong>WEF 등대공장:</strong> 2020년 18곳(Foton Cummins, GE Healthcare, 인피니언, AGCO, GSK) → 2026년 전 세계 238곳(국내 LS일렉트릭·LG전자 등)</li>
          </ul>
        </details>
      ` : `
        <div class="card">
          <div class="card-title">선택된 시대: ${m.year} (${m.phase})</div>
          <p><strong>${m.label}</strong></p>
          <p style="margin-top:4px">${m.desc}</p>
        </div>
        <div class="card">
          <div class="card-title">AI가 다시 주목받는 3가지 이유</div>
          <ul>
            <li><strong>빅데이터:</strong> SNS·영상·검색기록·공장 센서 데이터 폭증</li>
            <li><strong>컴퓨팅 기술:</strong> GPU와 클라우드 기반 대규모 빠른 연산</li>
            <li><strong>공유 문화:</strong> 논문·코드·데이터셋·오픈소스(Llama 등) 공개</li>
          </ul>
        </div>
      `,
      bind: (container) => {
        container.querySelectorAll('[data-lvl]').forEach((b) => {
          b.addEventListener('click', () => { this.aiLevel = b.dataset.lvl; refresh(); });
        });
      },
    };
  }
}
