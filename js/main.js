import { SceneManager } from './engine/SceneManager.js';
import { APPS_SCRIPT_URL } from './config.js';
import { HubFactoryScene } from './scenes/HubFactoryScene.js';
import { Mod01Foundations } from './scenes/Mod01Foundations.js?v=2';
import { Mod02DataPipeline } from './scenes/Mod02DataPipeline.js';
import { Mod03EdaPreprocess } from './scenes/Mod03EdaPreprocess.js';
import { Mod04MachineLearn } from './scenes/Mod04MachineLearn.js';
import { Mod05DeepLearning } from './scenes/Mod05DeepLearning.js';
import { Mod06VisionAI } from './scenes/Mod06VisionAI.js';
import { Mod07EthicsXai } from './scenes/Mod07EthicsXai.js';
import { Mod08ProjectTwin } from './scenes/Mod08ProjectTwin.js';

const MASCOTS = {
  hub: './assets/characters/01_wave_hello.png',
  mod01: './assets/characters/07_study_glasses_books.png',
  mod02: './assets/characters/12_snack_bag.png',
  mod03: './assets/characters/10_glasses_salute.png',
  mod04: './assets/characters/14_waving_small.png',
  mod05: './assets/characters/20_magical_wand.png',
  mod06: './assets/characters/21_sofa_phone.png',
  mod07: './assets/characters/15_heart_hold.png',
  mod08: './assets/characters/23_shark_costume.png',
};

const ROUTES = [
  { id: 'hub', label: '허브 맵', factory: (nav) => new HubFactoryScene(nav) },
  { id: 'mod01', label: 'Ⅰ. AI 기초', factory: () => new Mod01Foundations() },
  { id: 'mod02', label: 'Ⅱ. 데이터·수집', factory: () => new Mod02DataPipeline() },
  { id: 'mod03', label: 'Ⅲ. 분석·시각화', factory: () => new Mod03EdaPreprocess() },
  { id: 'mod04', label: 'Ⅳ. 머신러닝', factory: () => new Mod04MachineLearn() },
  { id: 'mod05', label: 'Ⅴ. 딥러닝', factory: () => new Mod05DeepLearning() },
  { id: 'mod06', label: 'Ⅵ. 비전 AI', factory: () => new Mod06VisionAI() },
  { id: 'mod07', label: 'Ⅶ. AI 윤리', factory: () => new Mod07EthicsXai() },
  { id: 'mod08', label: 'Ⅷ. 프로젝트 설계', factory: () => new Mod08ProjectTwin() },
];

const canvas = document.getElementById('three-canvas');
const labelOverlay = document.getElementById('label-overlay');
const statusEl = document.getElementById('scene-status');
const unitNav = document.getElementById('unit-nav');
const labTabs = document.getElementById('lab-tabs');
const sideHeader = document.getElementById('side-header');
const sideContent = document.getElementById('side-content');

const mgr = new SceneManager(canvas, labelOverlay, statusEl);
let currentRouteId = 'hub';
let currentModule = null;

function renderNav() {
  unitNav.innerHTML = ROUTES.map(
    (r) => `<button class="nav-pill ${r.id === currentRouteId ? 'active' : ''}" data-route="${r.id}">${r.label}</button>`
  ).join('');

  unitNav.querySelectorAll('[data-route]').forEach((btn) => {
    btn.addEventListener('click', () => navigate(btn.dataset.route));
  });
}

function renderSidebar() {
  if (!currentModule) return;
  const cfg = currentModule.getSidebarConfig(renderSidebar);
  const mascotSrc = MASCOTS[currentRouteId] || MASCOTS.hub;

  sideHeader.innerHTML = `
    <div class="side-header-text">
      <span class="unit-tag">${cfg.unitTag}</span>
      <h1>${cfg.title}</h1>
      <p>${cfg.subtitle}</p>
    </div>
    <img class="mascot-sticker" src="${mascotSrc}" alt="학습 가이드 캐릭터" />
  `;

  labTabs.innerHTML = (cfg.labs || [])
    .map((l) => `<button class="hud-btn ${l.id === cfg.activeLab ? 'active' : ''}" data-lab="${l.id}">${l.label}</button>`)
    .join('');

  labTabs.querySelectorAll('[data-lab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (cfg.onLabChange) cfg.onLabChange(btn.dataset.lab);
    });
  });

  sideContent.innerHTML = cfg.html;
  if (typeof cfg.bind === 'function') {
    cfg.bind(sideContent);
  }
}

function navigate(routeId) {
  const route = ROUTES.find((r) => r.id === routeId) || ROUTES[0];
  currentRouteId = route.id;
  currentModule = route.factory(navigate);
  mgr.mount(currentModule);
  renderNav();
  renderSidebar();
}

document.getElementById('btn-home').addEventListener('click', () => navigate('hub'));
document.getElementById('btn-reset-cam').addEventListener('click', () => mgr.resetCamera());
document.getElementById('btn-autorotate').addEventListener('click', (e) => {
  const active = mgr.toggleAutoRotate();
  e.currentTarget.classList.toggle('active', active);
});

document.getElementById('btn-apps-script').addEventListener('click', () => {
  const saved = localStorage.getItem('gas_webapp_url') || '';
  const targetUrl = (APPS_SCRIPT_URL || saved).trim();
  if (targetUrl) {
    window.open(targetUrl, '_blank', 'noopener');
    return;
  }

  const backdrop = document.createElement('div');
  backdrop.className = 'gas-modal-backdrop';
  backdrop.innerHTML = `
    <div class="gas-modal">
      <h2>단원별 자동채점 (Google Apps Script) 연결</h2>
      <p><code>apps_script/Code.gs</code>와 <code>GradingPage.html</code>을 Google Apps Script에서 웹 앱으로 배포한 뒤, 발급된 URL을 아래에 입력하면 바로 연결됩니다.</p>
      <input id="gas-url-input" type="url" placeholder="https://script.google.com/macros/s/.../exec" value="${saved}" />
      <div class="btn-grid">
        <button class="ctrl-btn" id="gas-cancel">닫기</button>
        <button class="ctrl-btn primary" id="gas-save">저장 및 열기</button>
      </div>
    </div>
  `;
  document.body.appendChild(backdrop);

  backdrop.querySelector('#gas-cancel').addEventListener('click', () => backdrop.remove());
  backdrop.querySelector('#gas-save').addEventListener('click', () => {
    const val = backdrop.querySelector('#gas-url-input').value.trim();
    if (!val) return;
    localStorage.setItem('gas_webapp_url', val);
    backdrop.remove();
    window.open(val, '_blank', 'noopener');
  });
});

// Initialize at Hub
navigate('hub');
