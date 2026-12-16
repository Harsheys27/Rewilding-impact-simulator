import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function ParticleTransition({ image, sequence, enabled }: { image: string; sequence: number; enabled: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = host.current;
    if (!element || !enabled || !sequence || window.matchMedia('(max-width: 900px), (prefers-reduced-motion: reduce)').matches) return;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false }); } catch { return; }
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
    camera.position.z = 2;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(element.clientWidth, element.clientHeight);
    renderer.domElement.style.cssText = 'width:100%;height:100%;display:block';
    element.appendChild(renderer.domElement);
    const geometry = new THREE.BufferGeometry();
    const positions: number[] = [];
    const uv: number[] = [];
    for (let y = 0; y < 65; y++) for (let x = 0; x < 180; x++) {
      const u = x / 179, v = y / 64;
      positions.push(u * 2 - 1, v * 2 - 1, 0); uv.push(u, v);
    }
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('aUv', new THREE.Float32BufferAttribute(uv, 2));
    const texture = new THREE.TextureLoader().load(image);
    texture.colorSpace = THREE.SRGBColorSpace;
    const material = new THREE.ShaderMaterial({ transparent: true, depthWrite: false,
      uniforms: { t: { value: 0 }, photo: { value: texture }, pixel: { value: renderer.getPixelRatio() } },
      vertexShader: `attribute vec2 aUv; varying vec2 vUv; uniform float t; uniform float pixel; void main(){ vUv=aUv; float r=fract(sin(dot(aUv,vec2(127.1,311.7)))*43758.5453); float burst=sin(t*3.14159265); vec3 p=position; p.xy+=vec2(cos(r*40.0),sin(r*40.0))*burst*(0.12+r*0.65); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0); gl_PointSize=(2.0+r*3.0)*pixel; }`,
      fragmentShader: `varying vec2 vUv; uniform sampler2D photo; uniform float t; void main(){ float d=length(gl_PointCoord-0.5); if(d>0.5) discard; vec3 c=texture2D(photo,vUv).rgb; c=mix(c,vec3(0.83,1.0,0.25),0.22); gl_FragColor=vec4(c,(1.0-smoothstep(0.15,0.5,d))*sin(t*3.14159265)); }`
    });
    scene.add(new THREE.Points(geometry, material));
    let frame = 0;
    let disposed = false;
    const start = performance.now();
    const cleanup = () => {
      if (disposed) return;
      disposed = true; cancelAnimationFrame(frame); geometry.dispose(); material.dispose(); texture.dispose(); renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove();
    };
    const tick = (now: number) => {
      if (document.hidden || !element.isConnected) { cleanup(); return; }
      const progress = Math.min(1, (now - start) / 1250);
      material.uniforms.t.value = progress;
      renderer.render(scene, camera);
      if (progress < 1) frame = requestAnimationFrame(tick); else cleanup();
    };
    frame = requestAnimationFrame(tick);
    return cleanup;
  }, [image, sequence, enabled]);
  return <div ref={host} aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden', zIndex: 2 }} />;
}
