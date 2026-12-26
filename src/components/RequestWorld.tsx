"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export type WorldControl = { progress: number; burst: number; fault: boolean; launched: boolean; light: boolean; layer: number | null; pulse: number };
type Props = { control: React.RefObject<WorldControl>; onLayer: (layer: number | null) => void; onReady: (supported: boolean) => void };

export default function RequestWorld({ control, onLayer, onReady }: Props) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const container = host.current;
    if (!container) return;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" }); }
    catch { onReady(false); return; }
    container.appendChild(renderer.domElement);
    const contextLost = (event: Event) => { event.preventDefault(); onReady(false); };
    renderer.domElement.addEventListener("webglcontextlost", contextLost);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
    renderer.setClearColor(0x000000);
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x000000, .012);
    const camera = new THREE.PerspectiveCamera(55, 1, .1, 350);
    const mint = 0x00d9ff, blue = mint, amber = mint;
    const resources: Array<{ dispose: () => void }> = [];
    const keep = <T extends { dispose: () => void }>(resource: T): T => { resources.push(resource); return resource; };
    const material = (color: number, opacity = 1) => keep(new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, side: THREE.DoubleSide }));
    const lines = (color: number, opacity = 1) => keep(new THREE.LineBasicMaterial({ color, transparent: true, opacity }));
    const boxGeo = keep(new THREE.BoxGeometry(1, 1, 1));
    const edgeGeo = keep(new THREE.EdgesGeometry(boxGeo));
    const baseMat = material(0x061317);
    const edgeMat = lines(mint, .55);
    const world = new THREE.Group(); scene.add(world);
    const stations: THREE.Group[] = [];
    for (let i = 0; i < 6; i++) { const g = new THREE.Group(); g.position.z = -i * 32; world.add(g); stations.push(g); }
    const box = (group: THREE.Group, x: number, y: number, z: number, w: number, h: number, d: number, color = mint) => {
      const mesh = new THREE.Mesh(boxGeo, baseMat); mesh.position.set(x, y, z); mesh.scale.set(w, h, d); group.add(mesh);
      const edge = new THREE.LineSegments(edgeGeo, color === mint ? edgeMat : lines(color, .65)); edge.position.copy(mesh.position); edge.scale.copy(mesh.scale); group.add(edge); return mesh;
    };
    const text = (value: string, color = "#00d9ff", size = 4) => {
      const canvas = document.createElement("canvas"); canvas.width = 2048; canvas.height = 256;
      const ctx = canvas.getContext("2d")!; ctx.font = "700 150px monospace"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = color; ctx.fillText(value, 1024, 128);
      const texture = keep(new THREE.CanvasTexture(canvas));
      const sprite = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false })));
      sprite.scale.set(size * 8, size, 1); return sprite;
    };
    const grid = new THREE.GridHelper(220, 110, 0x12343e, 0x06191f); grid.position.set(0, -2, -65); scene.add(grid);
    keep(grid.geometry); if (Array.isArray(grid.material)) grid.material.forEach(keep); else keep(grid.material);

    // Gateway: a real perspective city, with the name beyond the towers.
    for (let i = 0; i < 52; i++) {
      const x = ((i * 7) % 17 - 8) * 1.65;
      const z = -((i * 11) % 16) * .8;
      const h = 1.2 + ((i * 13) % 11) * .43;
      box(stations[0], x, h / 2 - 2, z, .65, h, .75, i % 4 === 0 ? blue : mint);
    }
    const name = text("SOORAJ HEGDE", "#eafff9", 3); name.position.set(0, 4.4, -13); stations[0].add(name);
    // The current employer is a named node in the city itself.
    box(stations[0], -4, 2, -6, 1.5, 8, 1.5);
    const employer = text("HEALTHEDGE", "#00d9ff", .65); employer.position.set(-4,6.9,-6); stations[0].add(employer);
    const currentNode = text("CURRENT NODE / SDE INTERN", "#d9f7ff", .32); currentNode.position.set(-4,6,-6); stations[0].add(currentNode);
    const logoTexture = keep(new THREE.TextureLoader().load("/healthedge_logo.jpg"));
    const logo = new THREE.Sprite(keep(new THREE.SpriteMaterial({map:logoTexture})));
    logo.position.set(-4,4.6,-5); logo.scale.set(1.2,1.2,1); stations[0].add(logo);
    const tunnel = new THREE.Group(); scene.add(tunnel);
    const ringGeo = keep(new THREE.TorusGeometry(4, .018, 5, 64));
    for (let i = 0; i < 18; i++) { const ring = new THREE.Mesh(ringGeo, material(i % 3 ? mint : blue, .65)); ring.position.set(0, 4, 14 + i * 4); tunnel.add(ring); }

    // Portrait particles sample the supplied photograph, not a synthetic face.
    let portrait: THREE.Points | null = null;
    let portraitMat: THREE.ShaderMaterial | null = null;
    let portraitSurface: THREE.Mesh | null = null;
    const portraitWire = new THREE.LineSegments(keep(new THREE.WireframeGeometry(keep(new THREE.SphereGeometry(3.8,24,16)))), lines(mint,.4));
    portraitWire.position.set(7,5,1); stations[0].add(portraitWire);
    let disposed = false;
    const photo = new Image(); photo.src = "/sooraj-portrait.png";
    photo.onload = () => {
      if (disposed) return;
      const c = document.createElement("canvas"); c.width = 120; c.height = 108;
      const ctx = c.getContext("2d")!; ctx.drawImage(photo, 0, 0, 120, 108);
      const pixels = ctx.getImageData(0, 0, 120, 108).data;
      const position: number[] = [], target: number[] = [], colors: number[] = [];
      for (let y = 0; y < 108; y++) for (let x = 0; x < 120; x++) {
        const k = (y * 120 + x) * 4;
        if (pixels[k] + pixels[k + 1] + pixels[k + 2] < 45) continue;
        target.push((x / 120 - .5) * 7, (.5 - y / 108) * 6.3, 0);
        const n = x * 109 + y * 89;
        position.push(Math.sin(n) * 12, Math.cos(n * .7) * 10, Math.sin(n * .3) * 7);
        colors.push(pixels[k] / 255, pixels[k + 1] / 255, pixels[k + 2] / 255);
      }
      const texture = keep(new THREE.Texture(photo)); texture.needsUpdate=true; texture.colorSpace=THREE.SRGBColorSpace;
      portraitSurface = new THREE.Mesh(keep(new THREE.CircleGeometry(3.5,96)), keep(new THREE.MeshBasicMaterial({map:texture,transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false})));
      portraitSurface.position.set(7,5,1.08); stations[0].add(portraitSurface);
      const geometry = keep(new THREE.BufferGeometry());
      geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
      geometry.setAttribute("target", new THREE.Float32BufferAttribute(target, 3));
      geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
      portraitMat = keep(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexColors: true,
        uniforms: { fade: {value:1}, assemble: { value: 0 }, pixelRatio: { value: renderer.getPixelRatio() } },
        vertexShader: "attribute vec3 target; uniform float assemble; uniform float pixelRatio; varying vec3 vColor; void main(){vColor=color;vec3 p=mix(position,target,assemble);vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(58.*pixelRatio/-mv.z,1.,7.);}",
        fragmentShader: "uniform float fade; varying vec3 vColor; void main(){if(length(gl_PointCoord-.5)>.5)discard;gl_FragColor=vec4(vColor,fade);}" }));
      portrait = new THREE.Points(geometry, portraitMat); portrait.position.set(7, 5, 1); stations[0].add(portrait);
    };

    // Gate and packets: a local token-bucket simulation with visible rejection.
    const gate = new THREE.Group(); stations[1].add(gate);
    box(gate, -3, 2, 0, .25, 7, .3, amber);
    box(gate, 3, 2, 0, .25, 7, .3, amber);
    box(gate, 0, 5.5, 0, 6, .15, .3, amber);
    const gateLabel = text("RATE LIMITER", "#00d9ff", .8); gateLabel.position.set(0, 7, 0); stations[1].add(gateLabel);
    const acceptedLabel = text("200", "#45f39a", .6); acceptedLabel.position.set(6, 5, 0); stations[1].add(acceptedLabel);
    const rejectedLabel = text("429", "#ff5064", .9); rejectedLabel.position.set(-4, 6, 0); stations[1].add(rejectedLabel);
    const packetGeo = keep(new THREE.BoxGeometry(.13, .13, .45));
    const packetGood = material(0x45f39a), packetBad = material(0xff5064);
    const packets = Array.from({ length: 220 }, (_, i) => {
      const mesh = new THREE.Mesh(packetGeo, packetGood); stations[1].add(mesh);
      return { mesh, phase: i / 220, lane: (i % 18) / 18 * 6 - 1, rejected: false };
    });

    // AI graph with a progressive highlighted route.
    const nodeGeo = keep(new THREE.IcosahedronGeometry(.22, 1));
    const graph = new THREE.Group(); stations[2].add(graph);
    const nodes: THREE.Mesh[] = [];
    const graphPositions: THREE.Vector3[] = [];
    for (let i = 0; i < 45; i++) {
      const angle = i * 2.4, radius = 2 + (i % 6) * .8;
      const p = new THREE.Vector3(Math.cos(angle) * radius, Math.sin(angle) * radius * .6 + 3, Math.sin(i * 1.7) * 3);
      graphPositions.push(p); const node = new THREE.Mesh(nodeGeo, material(0x205b72)); node.position.copy(p); graph.add(node); nodes.push(node);
      if (i) { const geo = keep(new THREE.BufferGeometry().setFromPoints([graphPositions[Math.floor((i - 1) / 2)], p])); graph.add(new THREE.Line(geo, lines(blue, .3))); }
    }
    const route = [0, 1, 3, 7, 15, 31];
    const routeLines: THREE.Line[] = [];
    for (let i = 1; i < route.length; i++) { const geo = keep(new THREE.BufferGeometry().setFromPoints([graphPositions[route[i - 1]], graphPositions[route[i]]])); const line = new THREE.Line(geo, lines(mint)); graph.add(line); routeLines.push(line); }

    // Exploded infrastructure layers are raycastable objects.
    const layerColors = [mint, mint, mint, mint];
    const layerMeshes: THREE.Mesh[] = [];
    const layerGroups: THREE.Group[] = [];
    ["INTERFACE", "API", "DATA", "AI"].forEach((label, i) => {
      const g = new THREE.Group(); stations[3].add(g); layerGroups.push(g);
      const mesh = new THREE.Mesh(keep(new THREE.BoxGeometry(8, .22, 4)), material(layerColors[i], .25)); mesh.userData.layer = i; g.add(mesh); layerMeshes.push(mesh);
      const outline = new THREE.LineSegments(keep(new THREE.EdgesGeometry(mesh.geometry)), lines(layerColors[i])); g.add(outline);
      const title = text(label, `#${layerColors[i].toString(16).padStart(6, "0")}`, .5); title.position.set(0, .6, 2.1); g.add(title);
    });

    // The skyline represents practice topics, not fabricated live statistics.
    const skyline = new THREE.Group(); stations[4].add(skyline);
    for (let i = 0; i < 64; i++) { const h = .4 + ((i * 17) % 13) * .36; box(skyline, (i % 8 - 3.5) * .85, h / 2 - 1, (Math.floor(i / 8) - 3.5) * .85, .48, h, .48, i % 3 ? mint : blue); }
    const solved = text("400+ SOLVED", "#eafff9", 1.1); solved.position.set(0, 6, 0); stations[4].add(solved);
    const final = text("200 OK", "#45f39a", 2); final.position.set(0, 7, 0); stations[5].add(final);
    // A continuous backbone keeps all stations in a single spatial system.
    const backbone = keep(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,-1.8,12),new THREE.Vector3(0,-1.8,-170)])); scene.add(new THREE.Line(backbone, lines(mint,.6)));

    // A camera-space request stays in frame as the world moves around it.
    scene.add(camera);
    const request = new THREE.Group(); camera.add(request);
    const requestCore = new THREE.Mesh(keep(new THREE.IcosahedronGeometry(.17,1)),material(mint,.17)); request.add(requestCore);
    const requestEdges = new THREE.LineSegments(keep(new THREE.EdgesGeometry(requestCore.geometry)),lines(mint)); request.add(requestEdges);
    const initials=text("SH","#e6fbff",.11); initials.position.z=.2; request.add(initials);
    const orbit=new THREE.Mesh(keep(new THREE.TorusGeometry(.26,.006,6,64)),material(mint,.7)); request.add(orbit);
    const pulseRing=new THREE.Mesh(keep(new THREE.TorusGeometry(1,.018,6,64)),material(mint,.8)); scene.add(pulseRing);
    const dustCount=180, dustBase=new Float32Array(dustCount*3), dustPositions=new Float32Array(dustCount*3);
    for(let i=0;i<dustCount;i++){dustBase[i*3]=Math.sin(i*13.7)*16;dustBase[i*3+1]=Math.cos(i*9.1)*10;dustBase[i*3+2]=-8-(i%37);}
    const dustGeo=keep(new THREE.BufferGeometry()); dustGeo.setAttribute("position",new THREE.BufferAttribute(dustPositions,3));
    const dust=new THREE.Points(dustGeo,keep(new THREE.PointsMaterial({color:mint,size:.035,transparent:true,opacity:.45})));camera.add(dust);
    const raycaster = new THREE.Raycaster(); const pointer = new THREE.Vector2(9,9);
    let hover: number | null = null, drag = false, previousX = 0;
    const move = (event: PointerEvent) => {
      pointer.set(event.clientX / innerWidth * 2 - 1, -(event.clientY / innerHeight) * 2 + 1);
      if (drag && control.current.progress > 3.6 && control.current.progress < 4.7) skyline.rotation.y += (event.clientX - previousX) * .008;
      previousX = event.clientX;
    };
    const down = (event: PointerEvent) => { if (event.target === renderer.domElement) { drag = true; previousX = event.clientX; renderer.domElement.setPointerCapture(event.pointerId); } };
    const up = () => { drag = false; };
    window.addEventListener("pointermove", move); renderer.domElement.addEventListener("pointerdown", down); window.addEventListener("pointerup", up);
    const resize = () => { renderer.setSize(container.clientWidth, container.clientHeight); camera.aspect = container.clientWidth / container.clientHeight; camera.updateProjectionMatrix(); };
    const observer = new ResizeObserver(resize); observer.observe(container); resize();
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0, last = performance.now(), clock = 0, launchTime = -1;
    const poses = [new THREE.Vector3(16,11,22),new THREE.Vector3(12,7,-19),new THREE.Vector3(9,7,-49),new THREE.Vector3(12,9,-81),new THREE.Vector3(11,8,-114),new THREE.Vector3(40,66,-42)];
    const aims = [new THREE.Vector3(0,3,-2),new THREE.Vector3(0,2,-32),new THREE.Vector3(0,3,-64),new THREE.Vector3(0,3,-96),new THREE.Vector3(0,2,-128),new THREE.Vector3(0,0,-75)];
    const look = new THREE.Vector3(), desired = new THREE.Vector3();
    const render = (now: number) => {
      const dt = Math.min((now-last)/1000,.05); last=now; clock+=reduced.matches?0:dt;
      const state = control.current;
      const p = Math.max(0,Math.min(5,state.progress)); const index=Math.min(4,Math.floor(p)); const fraction=p-index; const travel=THREE.MathUtils.clamp((fraction-.28)/.56,0,1); const eased=travel*travel*travel*(travel*(travel*6-15)+10);
      stations.forEach((station, i) => { station.visible = p > 4.5 || Math.abs(i - p) < 1.7; });
      desired.lerpVectors(poses[index],poses[index+1],eased); look.lerpVectors(aims[index],aims[index+1],eased);
      if (state.launched && launchTime < 0) launchTime=clock;
      const launch = reduced.matches && state.launched ? 1 : launchTime < 0 ? 0 : Math.min(1,(clock-launchTime)/2.5);
      if (!reduced.matches && launch<1) { camera.position.lerpVectors(new THREE.Vector3(0,4,88),desired,launch*launch); camera.lookAt(new THREE.Vector3(0,4,-10).lerp(look,launch)); }
      else { camera.position.lerp(desired,reduced.matches?1:1-Math.exp(-dt*8)); camera.lookAt(look); }
      tunnel.visible=launch<1;
      const reveal=reduced.matches?1:THREE.MathUtils.smoothstep(p, .035, .24);
      if (portraitMat) {portraitMat.uniforms.assemble.value=reduced.matches?1:Math.min(1,Math.max(0,(launch-.35)/.65));portraitMat.uniforms.fade.value=1-reveal;}
      portraitWire.rotation.y=reduced.matches?0:clock*.15;
      (portraitWire.material as THREE.LineBasicMaterial).opacity=.4*(1-reveal);
      if(portraitSurface){(portraitSurface.material as THREE.MeshBasicMaterial).opacity=reveal;portraitSurface.quaternion.copy(camera.quaternion);}
      if(portrait){portrait.quaternion.copy(camera.quaternion);portrait.visible=reveal<.98;}
      const opening=THREE.MathUtils.smoothstep(p,1.28,1.85);
      gate.scale.set(1+opening*2,1-opening*.65,1); gate.rotation.z=opening*Math.PI/2;
      graph.scale.setScalar(.35+.65*THREE.MathUtils.smoothstep(p,1.3,2));
      request.visible=state.launched;
      request.position.set(Math.min(camera.aspect*1.1,1.9),camera.aspect<1?1.05:-.2,-4);
      requestCore.rotation.y=clock*.4;requestEdges.rotation.copy(requestCore.rotation);orbit.rotation.set(clock*.2,clock*.3,0);
      const pulseAge=(now-state.pulse)/1200;
      pulseRing.visible=state.pulse>0&&pulseAge<1;
      pulseRing.position.set(0,2,-p*32-pulseAge*30);pulseRing.scale.setScalar(1+pulseAge*8);
      (pulseRing.material as THREE.MeshBasicMaterial).opacity=Math.max(0,1-pulseAge);
      for(let i=0;i<dustCount;i++){const k=i*3;const x=dustBase[k],y=dustBase[k+1];const dx=x-pointer.x*8,dy=y-pointer.y*5;const force=reduced.matches?0:Math.exp(-(dx*dx+dy*dy)/5);dustPositions[k]=x+dx*force*.5;dustPositions[k+1]=y+dy*force*.5;dustPositions[k+2]=dustBase[k+2];}
      dustGeo.attributes.position.needsUpdate=true;
      graph.rotation.y=reduced.matches?0:Math.sin(clock*.15)*.25;
      route.forEach((n,i)=> { const active=((clock*.8)%7)>i; (nodes[n].material as THREE.MeshBasicMaterial).color.setHex(active?mint:0x205b72); });
      routeLines.forEach((line,i)=>line.visible=((clock*.8)%7)>i+1);
      packets.forEach((packet,i)=> {
        packet.mesh.visible=state.burst>now || i<12;
        const phase=(clock*(state.burst>now?.55:.2)+packet.phase)%1;
        const reject=state.burst>now && i%4!==0;
        packet.mesh.material=reject&&phase>.45?packetBad:packetGood;
        const x=reject&&phase>.5?-(phase-.5)*20:-10+phase*20;
        packet.mesh.position.set(x,packet.lane,Math.sin(i*7)*2);
        packet.mesh.rotation.z=reject&&phase>.5?phase*6:0;
      });
      const explode=Math.max(0,Math.min(1,1-Math.abs(p-3)));
      layerGroups.forEach((g,i)=> { g.position.y=1+i*(.5+explode*1.3); g.rotation.y=reduced.matches?0:Math.sin(clock*.3+i)*.06; });
      if (!drag && !reduced.matches) skyline.rotation.y+=dt*.08;
      raycaster.setFromCamera(pointer,camera);
      const hits=p>2.5&&p<3.6?raycaster.intersectObjects(layerMeshes):[];
      const next=hits.length?hits[0].object.userData.layer as number:null;
      if(next!==hover){hover=next;onLayer(next);}
      layerMeshes.forEach((m,i)=>(m.material as THREE.MeshBasicMaterial).opacity=(hover??state.layer)===i?.65:.25);
      const bg=state.fault?0x150004:state.light?0xeef7fa:0x000000;
      renderer.setClearColor(bg); (scene.fog as THREE.FogExp2).color.setHex(bg);
      edgeMat.color.setHex(state.fault?0xff3156:mint);
      if(state.fault&&!reduced.matches){camera.position.x+=Math.sin(clock*70)*.12;}
      renderer.render(scene,camera); frame=requestAnimationFrame(render);
    };
    onReady(true); frame=requestAnimationFrame(render);
    return () => { disposed=true;cancelAnimationFrame(frame);observer.disconnect();window.removeEventListener("pointermove",move);window.removeEventListener("pointerup",up);renderer.domElement.removeEventListener("pointerdown",down);renderer.domElement.removeEventListener("webglcontextlost",contextLost);resources.forEach(r=>r.dispose());renderer.dispose();renderer.domElement.remove(); };
  }, [control, onLayer, onReady]);
  return <div ref={host} className="world-canvas"/>;
}
