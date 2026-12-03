import * as THREE from 'three';
import { OrbitControls } from 'three/addons/OrbitControls.js';

/**
 * Manages a single shared WebGLRenderer, PerspectiveCamera, OrbitControls,
 * 3D-to-2D HTML pin labels, raycasting, and scene lifecycle.
 */
export class SceneManager {
  constructor(canvas, labelContainer, statusEl) {
    this.canvas = canvas;
    this.labelContainer = labelContainer;
    this.statusEl = statusEl;
    this.view2dEl = document.getElementById('view-2d');
    this.camControlsEl = document.getElementById('cam-controls');
    this.hintEl = document.getElementById('viewport-hint');
    this.is2DMode = false;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(45, 1, 0.1, 300);
    this.camera.position.set(8, 6, 10);

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.maxDistance = 80;
    this.controls.minDistance = 2;

    this.clock = new THREE.Clock();
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();

    this.labels = [];
    this.clickables = [];
    this.activeModule = null;
    this.defaultCam = { pos: new THREE.Vector3(8, 6, 10), target: new THREE.Vector3(0, 0, 0) };
    this.camTween = null;

    this._bindEvents();
    this._resize();
    this._animate();
  }

  _bindEvents() {
    this._ro = new ResizeObserver(() => this._resize());
    this._ro.observe(this.canvas.parentElement);

    let downPos = { x: 0, y: 0 };
    this.canvas.addEventListener('pointerdown', (e) => {
      downPos = { x: e.clientX, y: e.clientY };
    });

    this.canvas.addEventListener('pointerup', (e) => {
      const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
      if (dist > 6 || this.clickables.length === 0) return;

      const rect = this.canvas.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointer, this.camera);

      const hits = this.raycaster.intersectObjects(this.clickables, true);
      if (hits.length > 0) {
        let obj = hits[0].object;
        while (obj && !obj.userData.onClick) {
          obj = obj.parent;
        }
        if (obj && obj.userData.onClick) {
          obj.userData.onClick(hits[0]);
        }
      }
    });
  }

  _resize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const w = Math.max(1, parent.clientWidth);
    const h = Math.max(1, parent.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  setCameraPreset(posArr, targetArr = [0, 0, 0], instant = false) {
    const pos = new THREE.Vector3(...posArr);
    const target = new THREE.Vector3(...targetArr);
    this.defaultCam = { pos: pos.clone(), target: target.clone() };

    if (instant) {
      this.camera.position.copy(pos);
      this.controls.target.copy(target);
      this.controls.update();
      this.camTween = null;
      return;
    }

    this.camTween = {
      startPos: this.camera.position.clone(),
      endPos: pos,
      startTarget: this.controls.target.clone(),
      endTarget: target,
      t: 0,
      duration: 0.65,
    };
  }

  resetCamera() {
    this.setCameraPreset(
      this.defaultCam.pos.toArray(),
      this.defaultCam.target.toArray(),
      false
    );
  }

  toggleAutoRotate() {
    this.controls.autoRotate = !this.controls.autoRotate;
    this.controls.autoRotateSpeed = 1.2;
    return this.controls.autoRotate;
  }

  addLabel(text, position, accent = '') {
    const el = document.createElement('div');
    el.className = `pin-3d ${accent}`.trim();
    el.textContent = text;
    this.labelContainer.appendChild(el);
    const item = { el, position: position.clone ? position.clone() : new THREE.Vector3(...position) };
    this.labels.push(item);
    return item;
  }

  clearLabels() {
    this.labels = [];
    this.labelContainer.innerHTML = '';
  }

  registerClickable(obj, onClick) {
    obj.userData.onClick = onClick;
    this.clickables.push(obj);
  }

  show2D(html, statusText = '2D 인터랙티브 차트') {
    this.is2DMode = true;
    this.clearLabels();
    if (this.view2dEl) {
      this.view2dEl.innerHTML = html;
      this.view2dEl.classList.remove('hidden');
    }
    if (this.camControlsEl) this.camControlsEl.classList.add('hidden');
    if (this.hintEl) this.hintEl.textContent = '2D 인터랙티브 시각화 · 요소 클릭 및 우측 컨트롤로 값을 탐색하세요';
    if (this.statusEl) this.statusEl.textContent = statusText;
    return this.view2dEl;
  }

  show3D(statusText) {
    this.is2DMode = false;
    if (this.view2dEl) {
      this.view2dEl.classList.add('hidden');
      this.view2dEl.innerHTML = '';
    }
    if (this.camControlsEl) this.camControlsEl.classList.remove('hidden');
    if (this.hintEl) this.hintEl.textContent = '마우스 드래그: 회전 · 휠: 확대/축소 · 우클릭 드래그: 이동 · 오브젝트 클릭: 상세 탐색';
    if (this.statusEl && statusText) this.statusEl.textContent = statusText;
  }

  mount(moduleInstance) {
    this.unmount();
    this.show3D(moduleInstance.statusText || '3D 랩 실행 중');
    this.scene = new THREE.Scene();
    this._addDefaultLights(this.scene);
    this.activeModule = moduleInstance;
    this.clock.getDelta();
    moduleInstance.init(this);
  }

  unmount() {
    if (this.activeModule && typeof this.activeModule.dispose === 'function') {
      this.activeModule.dispose();
    }
    this.activeModule = null;
    this.clickables = [];
    this.clearLabels();

    if (this.scene) {
      this.scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          for (const m of mats) {
            if (m.map) m.map.dispose();
            m.dispose();
          }
        }
      });
    }
  }

  _addDefaultLights(scene) {
    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x0f172a, 0.9);
    scene.add(hemi);

    const dir = new THREE.DirectionalLight(0xffffff, 1.35);
    dir.position.set(10, 16, 10);
    dir.castShadow = true;
    dir.shadow.mapSize.set(1024, 1024);
    scene.add(dir);

    const rim = new THREE.DirectionalLight(0x38bdf8, 0.55);
    rim.position.set(-10, 6, -10);
    scene.add(rim);
  }

  _updateLabels() {
    if (this.labels.length === 0) return;
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    const v = new THREE.Vector3();

    for (const item of this.labels) {
      v.copy(item.position).project(this.camera);
      if (v.z > 1 || v.z < -1) {
        item.el.style.opacity = '0';
        continue;
      }
      const x = (v.x * 0.5 + 0.5) * w;
      const y = (-v.y * 0.5 + 0.5) * h;
      item.el.style.left = `${x}px`;
      item.el.style.top = `${y}px`;
      item.el.style.opacity = '1';
    }
  }

  _animate() {
    requestAnimationFrame(() => this._animate());
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.elapsedTime;

    if (this.camTween) {
      this.camTween.t += dt;
      const p = Math.min(1, this.camTween.t / this.camTween.duration);
      const ease = 1 - Math.pow(1 - p, 3);
      this.camera.position.lerpVectors(this.camTween.startPos, this.camTween.endPos, ease);
      this.controls.target.lerpVectors(this.camTween.startTarget, this.camTween.endTarget, ease);
      if (p >= 1) this.camTween = null;
    }

    if (!this.is2DMode) {
      if (this.activeModule && typeof this.activeModule.update === 'function') {
        this.activeModule.update(dt, elapsed);
      }
      this.controls.update();
      this.renderer.render(this.scene, this.camera);
      this._updateLabels();
    }
  }
}
