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
    this.statusText = 'Ⅱ. AI 데이터 이해와 수집';
  }

  init(mgr) {
    this.mgr = mgr;
    this.buildScene();
  }

  buildScene() {
    if (this.lab === 'pipeline') {
      this._renderPipeline2D(this.mgr);
    } else {
      this._renderQuality2D(this.mgr);
    }
  }

  _renderPipeline2D(mgr) {
    const html = `
      <div class="stage-2d-card">
        <div class="stage-2d-title">AI 데이터 가공 흐름 & 데이터 파이프라인</div>
        <div class="stage-2d-sub">원시 → 원천 → 레이블링 데이터 가공 단계와 수집·처리(${this.processMode === 'realtime' ? '실시간' : '배치'})·저장 구조를 확인하세요.</div>
        <svg viewBox="0 0 700 280" class="svg-2d">
          <!-- Step 1: Raw -->
          <rect x="20" y="24" width="175" height="90" rx="12" fill="#fafafc" stroke="#d92d4b" stroke-width="2" />
          <text x="107" y="50" text-anchor="middle" fill="#d92d4b" font-size="13" font-weight="700">① 원시 데이터 (Raw)</text>
          <text x="107" y="72" text-anchor="middle" fill="#333333" font-size="11">가공 전 날것 데이터</text>
          <text x="107" y="90" text-anchor="middle" fill="#6e6e73" font-size="10.5">(센서 온도, 제품 사진, 문장)</text>

          <line x1="195" y1="69" x2="255" y2="69" stroke="#0066cc" stroke-width="2.5" />
          <text x="225" y="56" text-anchor="middle" fill="#0066cc" font-size="10.5" font-weight="600">정제·전처리</text>

          <!-- Step 2: Source -->
          <rect x="255" y="24" width="180" height="90" rx="12" fill="#fafafc" stroke="#0066cc" stroke-width="2" />
          <text x="345" y="50" text-anchor="middle" fill="#0066cc" font-size="13" font-weight="700">② 원천 데이터 (Source)</text>
          <text x="345" y="72" text-anchor="middle" fill="#333333" font-size="11">오류·이상치 제거 완료</text>
          <text x="345" y="90" text-anchor="middle" fill="#6e6e73" font-size="10.5">(학습 적합 형식으로 다듬음)</text>

          <line x1="435" y1="69" x2="495" y2="69" stroke="#1a8f5c" stroke-width="2.5" />
          <text x="465" y="56" text-anchor="middle" fill="#1a8f5c" font-size="10.5" font-weight="600">레이블링</text>

          <!-- Step 3: Labeled -->
          <rect x="495" y="24" width="185" height="90" rx="12" fill="#fafafc" stroke="#1a8f5c" stroke-width="2" />
          <text x="587" y="50" text-anchor="middle" fill="#1a8f5c" font-size="13" font-weight="700">③ 레이블링 데이터</text>
          <text x="587" y="72" text-anchor="middle" fill="#333333" font-size="11">정답(참값)·어노테이션</text>
          <text x="587" y="90" text-anchor="middle" fill="#6e6e73" font-size="10.5">(정상/불량, 결함 박스)</text>

          <!-- Storage Row -->
          <rect x="20" y="156" width="200" height="96" rx="12" fill="#ffffff" stroke="#0066cc" stroke-width="1.5" />
          <text x="120" y="184" text-anchor="middle" fill="#0066cc" font-size="12.5" font-weight="700">관계형 DB (RDB)</text>
          <text x="120" y="206" text-anchor="middle" fill="#333333" font-size="11">정형 데이터 (행·열·스키마)</text>
          <text x="120" y="226" text-anchor="middle" fill="#6e6e73" font-size="10.5">엑셀, 성적·설비 센서 DB</text>

          <rect x="250" y="156" width="200" height="96" rx="12" fill="#ffffff" stroke="#b45309" stroke-width="1.5" />
          <text x="350" y="184" text-anchor="middle" fill="#b45309" font-size="12.5" font-weight="700">NoSQL DB</text>
          <text x="350" y="206" text-anchor="middle" fill="#333333" font-size="11">반정형 데이터 (태그·키)</text>
          <text x="350" y="226" text-anchor="middle" fill="#6e6e73" font-size="10.5">JSON, HTML, 로그 파일</text>

          <rect x="480" y="156" width="200" height="96" rx="12" fill="#ffffff" stroke="#6e6e73" stroke-width="1.5" />
          <text x="580" y="184" text-anchor="middle" fill="#1d1d1f" font-size="12.5" font-weight="700">객체 스토리지</text>
          <text x="580" y="206" text-anchor="middle" fill="#333333" font-size="11">비정형 데이터 (규칙 없음)</text>
          <text x="580" y="226" text-anchor="middle" fill="#6e6e73" font-size="10.5">이미지, 영상, 음성 파일</text>
        </svg>
      </div>
    `;
    mgr.show2D(html, 'Ⅱ. 데이터 가공·파이프라인 2D');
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

  getSidebarConfig(refresh) {
    const techDesc = {
      ETL: '내부 정형 DB(성적·설비 센서 DB)에서 추출(Extract) → 변환(Transform) → 적재(Load).',
      '크롤링': '웹페이지에서 원하는 정보를 자동 수집 (뉴스·상품 가격 등 외부 데이터 수집).',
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
      subtitle: '데이터 가공·분류, 수집 기술 & 파이프라인, 품질 6대 기준과 무결성',
      labs: [
        { id: 'pipeline', label: '데이터 가공 · 파이프라인' },
        { id: 'quality', label: '품질 6대 기준 시뮬레이터' },
      ],
      activeLab: this.lab,
      onLabChange: (id) => { this.lab = id; this.buildScene(); refresh(); },
      html: this.lab === 'pipeline' ? `
        <div class="card">
          <div class="card-title">수집 기술 선택 (5종)</div>
          <div class="btn-grid" style="margin-bottom:8px">
            ${Object.keys(techDesc).map((t) => `<button class="ctrl-btn ${this.collectTech === t ? 'active' : ''}" data-tech="${t}">${t}</button>`).join('')}
          </div>
          <p>${techDesc[this.collectTech]}</p>
        </div>
        <details class="card" open>
          <summary class="card-title" style="cursor:pointer">통계학적 변수 구분 & 저장 형태</summary>
          <ul>
            <li><strong>범주형 - 명목형:</strong> 순서 없음 (재질, 결함 종류, 부서명)</li>
            <li><strong>범주형 - 순위형:</strong> 순서 있음 (품질 등급, 만족도, 위험 등급)</li>
            <li><strong>수치형 - 연속형:</strong> 연속 값 (온도, 키, 몸무게)</li>
            <li><strong>수치형 - 이산형:</strong> 셀 수 있음 (불량품·기공 개수, 고장 횟수)</li>
            <li><strong>출처별:</strong> 내부(사내 문서·공장 센서) vs 외부(공공데이터·SNS)</li>
          </ul>
        </details>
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
          <strong>원천 데이터 정합성 검증 & 무결성:</strong> 텍스트(문장분리·오탈자·개인정보), 음성(음량·소음), 이미지(흔들림·잘림·해상도), 영상(길이·품질)을 검증해 <strong>데이터 무결성(Data Integrity)</strong>을 보장해야 합니다.
        </div>
      `,
      bind: (container) => {
        container.querySelectorAll('[data-tech]').forEach((b) => {
          b.addEventListener('click', () => { this.collectTech = b.dataset.tech; refresh(); });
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
