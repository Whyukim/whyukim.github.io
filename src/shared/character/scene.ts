// 3D 캐릭터(임시 모양). three.js는 이 파일에서만 부르고, 이 파일은 필요할 때만 불러온다.
import {
  CapsuleGeometry,
  CylinderGeometry,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshToonMaterial,
  PerspectiveCamera,
  Scene,
  SphereGeometry,
  TorusGeometry,
  WebGLRenderer,
  type BufferGeometry,
} from 'three';

function build(dark: boolean) {
  const COLORS = { skin: '#FFD7BF', hair: '#2A1E1A', shirt: '#FF7A24', black: '#1A1A1A', pants: dark ? '#CFCFCF' : '#2E2E2E' };
  const body = new Group();
  const part = (parent: Group, shape: BufferGeometry, color: string, x: number, y: number, z = 0) => {
    const mesh = new Mesh(shape, new MeshToonMaterial({ color }));
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  };
  const joint = (x: number, y: number) => {
    const g = new Group();
    g.position.set(x, y, 0);
    body.add(g);
    return g;
  };
  for (const x of [-0.17, 0.17]) part(joint(x, 0.62), new CapsuleGeometry(0.15, 0.42, 8, 16), COLORS.pants, 0, -0.28);
  part(body, new CapsuleGeometry(0.36, 0.42, 8, 16), COLORS.shirt, 0, 1.12);
  const [armL, armR] = [-0.46, 0.46].map((x) => {
    const arm = joint(x, 1.42);
    part(arm, new CapsuleGeometry(0.11, 0.5, 8, 16), COLORS.shirt, 0, -0.3);
    return arm;
  });
  const head = joint(0, 1.55);
  part(head, new SphereGeometry(0.42, 32, 32), COLORS.skin, 0, 0.4);
  part(head, new SphereGeometry(0.45, 32, 32, 0, Math.PI * 2, 0, Math.PI / 2), COLORS.hair, 0, 0.46, -0.03).scale.set(1, 0.9, 1);
  for (const x of [-0.15, 0.15]) part(head, new SphereGeometry(0.05, 16, 16), COLORS.black, x, 0.43, 0.39);
  part(head, new TorusGeometry(0.46, 0.05, 8, 32, Math.PI), COLORS.black, 0, 0.42);
  for (const x of [-0.45, 0.45])
    part(head, new CylinderGeometry(0.14, 0.14, 0.12, 24), COLORS.black, x, 0.4).rotation.z = Math.PI / 2;
  return { body, head, armL, armR };
}

/** 캐릭터를 box 안에 그린다. 돌려준 함수를 부르면 모두 치운다 */
export function mountCharacter(box: HTMLElement, mode: 'follow' | 'lost', moving: boolean) {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
  box.append(canvas);

  const scene = new Scene();
  scene.add(new HemisphereLight(0xffffff, 0xfff1e6, 2.2));
  const sun = new DirectionalLight(0xffffff, 0.9);
  sun.position.set(3, 6, 6);
  scene.add(sun);
  const camera = new PerspectiveCamera(36, 1, 0.1, 100);
  camera.position.set(0, 1.25, 9.5);
  const { body, head, armL, armR } = build(document.documentElement.classList.contains('dark'));
  body.position.y = -0.2;
  armL.rotation.z = -0.15;
  armR.rotation.z = 0.15;
  scene.add(body);

  const mouse = { x: 0, y: 0 };
  const eased = { x: 0, y: 0 };
  let trick = 0; // 404에서 누를 때마다 1 → 2 → 3
  let trickAt = 0;
  let gone = false;

  const follow = (t: number) => {
    eased.x += (mouse.x - eased.x) * 0.08;
    eased.y += (mouse.y - eased.y) * 0.08;
    // 내린 만큼 돈다(빨려 들어가기 움직임과 같이)
    const p = moving ? Math.min(1, window.scrollY / window.innerHeight) : 0;
    head.rotation.set(eased.y * 0.35 * (1 - p), eased.x * 0.8 * (1 - p), 0);
    body.rotation.y = eased.x * 0.35 * (1 - p) + p * Math.PI * 4;
    body.position.y = -0.2 + (moving && p < 0.01 ? Math.sin(t / 500) * 0.04 : 0);
  };
  const lost = (t: number) => {
    const p = Math.min(1, (t - trickAt) / 1100);
    const live = trick > 0 && p < 1 && moving;
    const up = Math.sin(p * Math.PI);
    head.rotation.set(0, moving ? Math.sin(t / 700) * 0.75 : 0.4, 0);
    body.rotation.y = 0;
    body.position.y = -0.2;
    armL.rotation.z = -0.15;
    armR.rotation.z = 0.15;
    if (live && trick === 1) {
      head.rotation.y = 0;
      body.position.y += Math.abs(Math.sin(p * Math.PI * 2)) * 0.28;
      armL.rotation.z -= 2.2 * up;
      armR.rotation.z += 2.2 * up;
    }
    if (live && trick === 2) body.rotation.y = (1 - Math.cos(p * Math.PI)) * Math.PI;
    if (trick === 3) {
      head.rotation.set(0.25, 0, 0);
      armR.rotation.z = live ? 2.3 + Math.sin(p * Math.PI * 6) * 0.35 : 2.3;
    }
  };
  const draw = (t: number) => {
    (mode === 'lost' ? lost : follow)(t);
    renderer.render(scene, camera);
  };

  // 보일 때만 그린다. 움직임을 줄이면 바뀔 때 한 장만 그린다
  let visible = false;
  let ready = false;
  const loop = () => renderer.setAnimationLoop(ready && moving && visible && !document.hidden ? draw : null);
  const resize = () => {
    const { offsetWidth: w, offsetHeight: h } = box;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = mode === 'lost' ? 23 : window.innerWidth < 900 ? 46 : 36;
    camera.lookAt(0, mode === 'lost' ? 1.3 : 1.5, 0);
    camera.updateProjectionMatrix();
    if (ready) draw(performance.now());
  };
  const seen = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    loop();
  });
  const sized = new ResizeObserver(resize);
  const onPointer = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return; // 터치 화면에서는 정면을 본다
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
  };
  const onTrick = () => {
    trick = (trick % 3) + 1;
    trickAt = performance.now();
    draw(trickAt);
  };
  resize();
  // 셰이더를 뒤에서 준비한 다음 그린다. 바로 그리면 준비하는 동안 화면이 멈춘다
  void renderer.compileAsync(scene, camera).then(() => {
    if (gone) return;
    ready = true;
    draw(performance.now());
    box.dataset.ready = '';
    loop();
  });
  seen.observe(box);
  sized.observe(box);
  document.addEventListener('visibilitychange', loop);
  if (moving && mode === 'follow') window.addEventListener('pointermove', onPointer, { passive: true });
  const button = box.closest('button');
  button?.addEventListener('click', onTrick);

  return () => {
    gone = true;
    renderer.setAnimationLoop(null);
    seen.disconnect();
    sized.disconnect();
    document.removeEventListener('visibilitychange', loop);
    window.removeEventListener('pointermove', onPointer);
    button?.removeEventListener('click', onTrick);
    scene.traverse((o) => {
      if (!(o instanceof Mesh)) return;
      o.geometry.dispose();
      o.material.dispose();
    });
    renderer.dispose();
    renderer.forceContextLoss(); // 화면을 오갈 때 WebGL 자리가 쌓이지 않게 바로 돌려준다
    canvas.remove();
  };
}
