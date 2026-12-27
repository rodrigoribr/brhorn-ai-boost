// "A peça que faltava" em 3D: a rolagem conta a montagem; depois do encaixe, as
// integrações rodam sozinhas, no relógio. Carregado à parte (lazy), só quando a página pede.
import { useEffect, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { BLOCOS, forma, PECA, X, Y, type Sistema } from "./formas";
import { estadoEm, FATOS, horas, PERGUNTA, TELAS, type Acontecimento } from "./telas";

const ALTO = 0.56; // espessura das peças
const LIGA = 2.95; // a partir daqui o aplicativo está ligado: um caso roda sozinho e os outros esperam a escolha

export type Fase = "andando" | "pergunta" | "pronto";
export interface Situacao { fato: number; fase: Fase; caixas: number }
export interface Controle { tocar: (fato: number) => void; decidir: (caixas: number) => void }
const SISTEMAS: Sistema[] = ["erp", "planilha", "whatsapp", "email"];
const NOMES: Record<Sistema, string> = { erp: "ERP", planilha: "Planilha", whatsapp: "WhatsApp", email: "E-mail" };

// posição solta: deslocamento (x, y, z) e giro (x, y, z)
const SOLTO: Record<Sistema, number[]> = {
  erp: [-0.35, 0.45, 1.3, 0.28, -0.34, 0.16],
  planilha: [-0.25, -0.55, 0.5, -0.3, -0.24, -0.13],
  whatsapp: [0.4, 0.4, 0.7, 0.22, 0.38, -0.17],
  email: [0.3, -0.45, 1.5, -0.26, 0.3, 0.14],
};
const PORTAS: Record<Sistema, [number, number, number]> = { erp: [372, 460, 286], planilha: [372, 460, 476], whatsapp: [828, 740, 286], email: [828, 740, 476] };
const MEIO: Record<Sistema, [number, number]> = { erp: [272, 233], planilha: [272, 527], whatsapp: [928, 233], email: [928, 527] };

const t = (s: number, a: number, b: number) => {
  const x = Math.max(0, Math.min(1, (s - a) / (b - a)));
  return x * x * (3 - 2 * x);
};
const mix = (a: number, b: number, x: number) => a + (b - a) * x;
const quica = (x: number) => (x < 0.62 ? (x / 0.62) ** 2 : 1 - 0.09 * Math.sin(((x - 0.62) / 0.38) * Math.PI) * (1 - x) * 2.6);

const lona = (w: number, h: number, escala: number) => {
  const canvas = document.createElement("canvas");
  canvas.width = w * escala;
  canvas.height = h * escala;
  const c = canvas.getContext("2d");
  c.scale(escala, escala);
  const mapa = new THREE.CanvasTexture(canvas);
  mapa.colorSpace = THREE.SRGBColorSpace;
  mapa.anisotropy = 8;
  return { c, mapa };
};

const montar = (alvo: HTMLDivElement, lerS: () => number, perto: boolean, avisar: (x: Situacao | null) => void, controle: MutableRefObject<Controle | null>) => {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, perto ? 2 : 1.75));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.localClippingEnabled = true;
  renderer.domElement.style.cssText = "display:block;width:100%;height:100%";
  alvo.appendChild(renderer.domElement);

  const cena = new THREE.Scene();
  const sala = new RoomEnvironment();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const ambiente = pmrem.fromScene(sala, 0.04);
  cena.environment = ambiente.texture;
  cena.environmentIntensity = 0.55;
  sala.dispose();
  pmrem.dispose();
  const camera = new THREE.PerspectiveCamera(26, 1, 1, 80);

  const sol = new THREE.DirectionalLight("#fff3df", 2.3);
  sol.position.set(-3.6, 5.2, 13);
  sol.castShadow = true;
  sol.shadow.mapSize.setScalar(1024);
  Object.assign(sol.shadow.camera, { left: -8, right: 8, top: 7, bottom: -7, near: 1, far: 30 });
  sol.shadow.radius = 5;
  sol.shadow.bias = -0.0006;
  sol.shadow.normalBias = 0.02;
  const contra = new THREE.DirectionalLight("#9cc4ff", 0.9);
  contra.position.set(7, -3, 5);
  cena.add(sol, contra);

  const mesa = new THREE.Group();
  cena.add(mesa);
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), new THREE.ShadowMaterial({ color: "#161a3a", opacity: 0.17 }));
  chao.receiveShadow = true;
  mesa.add(chao);

  const extruda = (f: THREE.Shape) => new THREE.ExtrudeGeometry(f, {
    depth: ALTO - 0.1, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.036, bevelOffset: -0.04, bevelSegments: 4, curveSegments: 10,
  }).translate(0, 0, 0.05);

  // telas: folha com cantos arredondados, um pouco acima da face
  const folha = (w: number, h: number, r: number) => {
    const f = new THREE.Shape();
    f.moveTo(-w / 2 + r, -h / 2).lineTo(w / 2 - r, -h / 2).quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r).lineTo(w / 2, h / 2 - r)
      .quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2).lineTo(-w / 2 + r, h / 2).quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r).lineTo(-w / 2, -h / 2 + r).quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
    const g = new THREE.ShapeGeometry(f, 6);
    const pos = g.attributes.position;
    const uv = g.attributes.uv;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / w + 0.5, pos.getY(i) / h + 0.5);
    return g;
  };
  const corte = new THREE.Plane(new THREE.Vector3(0, -1, 0), 99);
  const pintar: Record<string, (e: ReturnType<typeof estadoEm>) => void> = {};
  const tela = (nome: Sistema | "peca", pai: THREE.Object3D, cx: number, cy: number) => {
    const d = TELAS[nome];
    const { c, mapa } = lona(d.w, d.h, 2.2);

    const mat = new THREE.MeshBasicMaterial({ map: mapa, toneMapped: false, clippingPlanes: nome === "peca" ? [corte] : null });
    const placa = new THREE.Mesh(folha(d.w / 100, d.h / 100, 0.11), mat);
    placa.position.set(X(d.x + d.w / 2) - cx, Y(d.y + d.h / 2) - cy, ALTO + 0.012);
    const moldura = new THREE.Mesh(folha(d.w / 100 + 0.07, d.h / 100 + 0.07, 0.14), new THREE.MeshBasicMaterial({ color: nome === "peca" ? "#0f47ab" : "#c9c4b6", clippingPlanes: mat.clippingPlanes }));
    moldura.position.copy(placa.position).setZ(ALTO + 0.005);
    pai.add(moldura, placa);
    let antes = "";
    pintar[nome] = (e) => {
      const chave = JSON.stringify(d.chave(e));
      if (chave === antes) return;
      antes = chave;
      c.save();
      c.fillStyle = "#fffefb";
      c.fillRect(0, 0, d.w, d.h);
      d.pinta(c, e);
      c.restore();
      mapa.needsUpdate = true;
    };
  };
  const etiqueta = (s: string, cor: string, px: number, w: number, h: number, peso = 600) => {
    const { c, mapa } = lona(w, h, 3);
    const escreve = () => {
      c.clearRect(0, 0, w, h);
      c.font = `${peso} ${px}px 'IBM Plex Sans', sans-serif`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillStyle = cor;
      c.fillText(s, w / 2, h / 2);
      mapa.needsUpdate = true;
    };
    escreve();
    void document.fonts.load(`${peso} ${px}px 'IBM Plex Sans'`).then(escreve);
    return new THREE.Mesh(new THREE.PlaneGeometry(w / 100, h / 100), new THREE.MeshBasicMaterial({ map: mapa, transparent: true, toneMapped: false }));
  };

  const blocos = SISTEMAS.map((nome) => {
    const [mx, my] = MEIO[nome];
    const g = new THREE.Group();
    const mat = new THREE.MeshPhysicalMaterial({ color: "#f4f1ea", roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.35, emissive: "#1a5fd6", emissiveIntensity: 0 });
    const corpo = new THREE.Mesh(extruda(forma(BLOCOS[nome], X(mx), Y(my))), mat);
    corpo.castShadow = corpo.receiveShadow = true;
    g.add(corpo);
    tela(nome, g, X(mx), Y(my));
    const nomePlaca = etiqueta(NOMES[nome], "#161a3a", 33, 190, 60);
    nomePlaca.position.set(X(mx < 600 ? 486 : 714) - X(mx), Y(my < 380 ? 146 : 616) - Y(my), ALTO + 0.008);
    g.add(nomePlaca);
    mesa.add(g);
    return { nome, g, mat, x: X(mx), y: Y(my), brilho: 0 };
  });
  const bloco = (n: Sistema) => blocos.find((b) => b.nome === n);

  // a peça: primeiro só o contorno e um vulto; depois ela é impressa de baixo para cima
  const peca = new THREE.Group();
  mesa.add(peca);
  const formaPeca = forma(PECA);
  const geoPeca = extruda(formaPeca);
  const matPeca = new THREE.MeshPhysicalMaterial({ color: "#1a5fd6", roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.18, emissive: "#1a5fd6", emissiveIntensity: 0.12, clippingPlanes: [corte], clipShadows: true, side: THREE.DoubleSide });
  const corpoPeca = new THREE.Mesh(geoPeca, matPeca);
  corpoPeca.castShadow = corpoPeca.receiveShadow = true;
  const vulto = new THREE.Mesh(geoPeca, new THREE.MeshBasicMaterial({ color: "#1a5fd6", transparent: true, opacity: 0, depthWrite: false }));
  const contorno = formaPeca.getSpacedPoints(260);
  const fios = [0.03, ALTO].map((z) => {
    const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(contorno.map((p) => new THREE.Vector3(p.x, p.y, z))), new THREE.LineBasicMaterial({ color: "#1a5fd6", transparent: true }));
    peca.add(l);
    return l;
  });
  peca.add(corpoPeca, vulto);
  tela("peca", peca, 0, 0);
  const rotulo = etiqueta("App sob medida", "#ffffff", 25, 280, 40);
  rotulo.position.set(0, Y(223), ALTO + 0.012);
  (rotulo.material as THREE.Material).clippingPlanes = [corte];
  peca.add(rotulo);
  const laser = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.035, ALTO + 0.25), new THREE.MeshBasicMaterial({ color: "#6ea8ff", transparent: true, opacity: 0.75 }));
  laser.position.z = ALTO / 2;
  peca.add(laser);

  // faíscas da impressão: nascem na linha de luz e caem
  const FAISCAS = 70;
  const sorte = Array.from({ length: FAISCAS }, (_, i) => [Math.sin(i * 91.7), Math.sin(i * 47.3), Math.sin(i * 17.9)].map((v) => (v * 43758.5) % 1));
  const geoF = new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(new Float32Array(FAISCAS * 3), 3));
  const faiscas = new THREE.Points(geoF, new THREE.PointsMaterial({ color: "#3f8bff", size: perto ? 0.05 : 0.06, transparent: true, opacity: 0.9, depthWrite: false }));
  faiscas.frustumCulled = false;
  mesa.add(faiscas);

  // luz que corre pelos encaixes
  const rastro = lona(128, 16, 1);
  const grad = rastro.c.createLinearGradient(0, 0, 128, 0);
  grad.addColorStop(0, "rgba(255,255,255,0)"); grad.addColorStop(0.75, "rgba(120,180,255,1)"); grad.addColorStop(0.9, "rgba(255,255,255,1)"); grad.addColorStop(1, "rgba(255,255,255,0)");
  rastro.c.fillStyle = grad;
  rastro.c.fillRect(0, 0, 128, 16);
  const canais = {} as Record<Sistema, { luz: THREE.Mesh; mapa: THREE.Texture; base: THREE.Mesh }>;
  SISTEMAS.forEach((nome) => {
    const [a, b, y] = PORTAS[nome];
    const comp = Math.abs(b - a) / 100;
    const base = new THREE.Mesh(new THREE.PlaneGeometry(comp, 0.11), new THREE.MeshBasicMaterial({ color: "#0d3f9e", transparent: true, opacity: 0 }));
    const mapa = rastro.mapa.clone();
    mapa.wrapS = THREE.RepeatWrapping;
    mapa.needsUpdate = true;
    const luz = new THREE.Mesh(new THREE.PlaneGeometry(comp, 0.11), new THREE.MeshBasicMaterial({ map: mapa, transparent: true, opacity: 0, toneMapped: false }));
    base.position.set(X((a + b) / 2), Y(y), ALTO + 0.02);
    luz.position.copy(base.position).setZ(ALTO + 0.026);
    mesa.add(base, luz);
    canais[nome] = { luz, mapa, base };
  });

  // papéis que voam de um sistema para o outro
  const papelTextura = (cor: string) => {
    const { c, mapa } = lona(60, 76, 3);
    c.fillStyle = "#fff"; c.fillRect(0, 0, 60, 76);
    c.fillStyle = cor; c.fillRect(0, 0, 60, 14);
    [26, 40, 54].forEach((y, i) => { c.globalAlpha = 0.6; c.beginPath(); c.roundRect(10, y, i === 2 ? 22 : 40, 6, 3); c.fill(); });
    return mapa;
  };
  const texAzul = papelTextura("#1a5fd6");
  const texVerde = papelTextura("#14804f");
  const texLaranja = papelTextura("#c25a0a");
  const geoPapel = new THREE.BoxGeometry(0.6, 0.76, 0.05);
  const papel = (mapa: THREE.Texture) => {
    const lado = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.6 });
    const frente = new THREE.MeshBasicMaterial({ map: mapa, toneMapped: false });
    const m = new THREE.Mesh(geoPapel, [lado, lado, lado, lado, frente, lado]);
    m.castShadow = true;
    m.visible = false;
    mesa.add(m);
    return { m, frente };
  };
  const voos = [0, 1, 2].map(() => papel(texAzul));
  const pilha = [0, 1, 2].map(() => papel(texLaranja));
  const aviso = etiqueta("digitar de novo", "#c25a0a", 34, 300, 60, 500);
  aviso.position.set(0, -0.72, 0.01);
  mesa.add(aviso);

  const onda = new THREE.Mesh(new THREE.RingGeometry(0.94, 1, 72), new THREE.MeshBasicMaterial({ color: "#6ea8ff", transparent: true, opacity: 0 }));
  onda.position.z = ALTO + 0.03;
  mesa.add(onda);

  /** Voo em arco de um sistema até a ferramenta, ou o contrário. */
  const voar = (i: number, nome: Sistema, vem: boolean, x: number, verde = false) => {
    const { m, frente } = voos[i];
    m.visible = x > 0 && x < 1;
    if (!m.visible) return;
    frente.map = verde ? texVerde : texAzul;
    const [bx, by] = MEIO[nome];
    const e = t(x, 0, 1);
    const k = vem ? e : 1 - e;
    const curva = Math.sin(x * Math.PI);
    m.position.set(mix(X(bx), 0, k), mix(Y(by), Y(390), k) + 0.25 * curva, ALTO + 0.12 + 1.25 * curva);
    m.rotation.set(-0.5 * curva, (vem === bx < 600 ? 1 : -1) * 0.45 * curva, 0.25 * Math.sin(x * 6.28));
    m.scale.setScalar(Math.min(1, x * 6, (1 - x) * 6));
  };

  let W = 0;
  let H = 0;
  const medir = () => {
    W = alvo.clientWidth;
    H = alvo.clientHeight;
    if (!W || !H) return;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
  };
  medir();
  const obsTam = new ResizeObserver(medir);
  obsTam.observe(alvo);

  const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  const mover = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
  };
  window.addEventListener("pointermove", mover, { passive: true });

  // clicar num bloco faz chegar algo por ele
  const raio = new THREE.Raycaster();
  const POR_BLOCO: Partial<Record<Sistema, number>> = { whatsapp: 0, email: 1, erp: 2 };
  const blocoEm = (ev: MouseEvent) => {
    if (lerS() < LIGA) return undefined;
    const q = renderer.domElement.getBoundingClientRect();
    raio.setFromCamera(new THREE.Vector2(((ev.clientX - q.left) / q.width) * 2 - 1, 1 - ((ev.clientY - q.top) / q.height) * 2), camera);
    const o = raio.intersectObjects([peca, ...blocos.map((b) => b.g)], true)[0]?.object;
    return o && POR_BLOCO[blocos.find((b) => o.parent === b.g)?.nome];
  };
  const clicar = (ev: MouseEvent) => { const k = blocoEm(ev); if (k !== undefined) tocar(k); };
  const apontar = (ev: PointerEvent) => { if (ev.pointerType === "mouse") renderer.domElement.style.cursor = blocoEm(ev) === undefined ? "" : "pointer"; };
  renderer.domElement.addEventListener("click", clicar);
  renderer.domElement.addEventListener("pointermove", apontar);

  let lista: Acontecimento[] = []; // o que já chegou; o último é o que está em cena
  let tau = -1; // segundos desde que o último chegou
  let dito = "";
  const tocar = (fato: number) => {
    if (!lista.length) return;
    lista = [...lista, { fato }];
    tau = 0;
  };
  const decidir = (caixas: number) => {
    const u = lista[lista.length - 1];
    if (!u || !FATOS[u.fato].duvida || u.decidiu !== undefined || tau < PERGUNTA) return;
    lista = [...lista.slice(0, -1), { ...u, decidiu: caixas }];
  };
  controle.current = { tocar, decidir };
  let antes = 0;
  let duvida = 0;
  let par = false;
  const AZUL = new THREE.Color("#1a5fd6");
  const LARANJA = new THREE.Color("#d9600a");
  const foco = new THREE.Vector3();
  let largura = 11.4;

  const quadro = (ms: number) => {
    if (!W || !H) return;
    const agora = ms / 1000;
    const dt = Math.min(0.05, agora - antes);
    antes = agora;
    const s = lerS();
    const junta = t(s, 0.12, 0.85);
    const solto = 1 - junta;

    if (s < LIGA) {
      lista = [];
      tau = -1;
    } else if (!lista.length) {
      lista = [{ fato: 0 }];
      tau = 0;
    } else tau += dt;
    const u = lista[lista.length - 1] ?? { fato: 0 };
    const f = FATOS[u.fato];
    const h = horas(f);
    const espera = !!f.duvida && u.decidiu === undefined;
    if (espera) tau = Math.min(tau, PERGUNTA);
    const e = estadoEm(lista, tau);
    // telas a 30 quadros por segundo: o reenvio para a placa de vídeo é a parte cara
    if ((par = !par)) Object.values(pintar).forEach((f) => f(e));
    const fase: Fase = espera && tau >= PERGUNTA ? "pergunta" : tau > h.fim + 0.3 || (!f.volta && tau > h.pousa + 0.5) ? "pronto" : "andando";
    const novo = tau < 0 ? "" : `${lista.length} ${fase}`;
    if (novo !== dito) {
      dito = novo;
      avisar(novo ? { fato: u.fato, fase, caixas: u.decidiu ?? f.caixas } : null);
    }

    // mesa: vista de cima e de lado, que gira enquanto a história anda
    mouse.sx += (mouse.x - mouse.sx) * 0.05;
    mouse.sy += (mouse.y - mouse.sy) * 0.05;
    const obra = t(s, 1.3, 1.8) * (1 - t(s, 2.45, 2.95));
    mesa.rotation.set(
      mix(-0.42, -0.5, junta) - 0.16 * obra + 0.05 * mouse.sy + 0.012 * Math.sin(agora * 0.7),
      mix(-0.2, -0.13, junta) + 0.36 * obra + 0.09 * mouse.sx + 0.015 * Math.sin(agora * 0.5),
      mix(0.05, 0.035, junta) - 0.05 * obra,
    );

    const batida = Math.sin(Math.PI * t(s, 2.72, 2.95));
    blocos.forEach((b, i) => {
      const [dx, dy, dz, rx, ry, rz] = SOLTO[b.nome];
      const k = 1 - t(s, 0.12 + i * 0.05, 0.7 + i * 0.05); // cada um assenta no seu tempo
      const boia = Math.sin(agora * 0.9 + i * 1.7) * k;
      b.g.position.set(b.x + dx * k + Math.sign(b.x) * 0.1 * batida, b.y + dy * k + Math.sign(b.y) * 0.07 * batida, dz * k + 0.1 * boia + 0.02 * k);
      b.g.rotation.set(rx * k + 0.04 * boia, ry * k + 0.05 * Math.cos(agora * 0.8 + i) * k, rz * k);
      // acende quando recebe ou manda alguma coisa
      const ativo = tau >= 0 && ((f.origem === b.nome && tau < h.sai) || (f.destinos.includes(b.nome) && tau > h.pousa && tau < h.pousa + 0.7) || (f.volta === b.nome && tau > h.fim && tau < h.fim + 0.6));
      b.brilho += ((ativo ? 0.3 : 0) + 0.35 * batida - b.brilho) * Math.min(1, dt * 9);
      b.mat.emissiveIntensity = b.brilho;
      if (ativo) b.g.position.z += 0.09 * b.brilho * 3;
    });

    // construção e encaixe da peça
    const traco = t(s, 1.4, 1.75);
    const impressa = t(s, 1.65, 2.35);
    const cai = Math.max(0, Math.min(1, (s - 2.42) / 0.5));
    const alturaPeca = 1.55 * (1 - quica(cai));
    peca.position.set(0, 0, alturaPeca + 0.05 * Math.sin(agora * 1.3) * (1 - t(cai, 0, 0.3)));
    peca.rotation.set(0.1 * obra * (1 - cai), 0, 0.02 * Math.sin(agora) * (1 - t(cai, 0, 0.3)));
    const convite = solto * (0.1 + 0.04 * Math.sin(agora * 1.8)); // na abertura, só o vulto do que falta
    (vulto.material as THREE.MeshBasicMaterial).opacity = Math.max(convite, 0.12 * traco * (1 - impressa));
    vulto.visible = impressa < 1 && (convite > 0.01 || traco > 0);
    fios.forEach((l) => {
      const abertura = solto > 0.02 && traco === 0;
      l.visible = impressa < 1 && (abertura || traco > 0);
      l.geometry.setDrawRange(0, abertura ? 261 : Math.ceil(261 * traco));
      (l.material as THREE.LineBasicMaterial).opacity = abertura ? 0.55 * solto : 1;
    });
    corpoPeca.visible = impressa > 0;
    peca.children.forEach((o) => { if (o !== vulto && o !== laser && !fios.includes(o as (typeof fios)[number])) o.visible = impressa > 0; });
    const nivel = mix(-1.85, 1.85, impressa);
    laser.visible = impressa > 0 && impressa < 1;
    laser.position.y = nivel;
    faiscas.visible = laser.visible;
    if (faiscas.visible) {
      const pos = geoF.attributes.position;
      sorte.forEach(([a, b, c], i) => {
        const vida = (agora * (0.9 + 0.5 * Math.abs(c)) + Math.abs(b)) % 1;
        pos.setXYZ(i, a * 1.9 + 0.35 * b * vida, nivel + 0.5 * c * vida, peca.position.z + ALTO + 0.9 * vida - 1.9 * vida * vida);
      });
      pos.needsUpdate = true;
    }
    const estranha = espera && tau > h.confere[2] ? 1 : 0;
    duvida += (estranha - duvida) * Math.min(1, dt * 7);
    matPeca.color.copy(AZUL).lerp(LARANJA, duvida);
    matPeca.emissive.copy(matPeca.color);
    contra.intensity = 0.9 * (1 - duvida); // a luz azul deixaria o laranja rosado
    if (estranha) peca.position.x += 0.045 * Math.sin(agora * 42) * Math.max(0, 1 - (tau - h.confere[2]) * 2.6); // o susto
    matPeca.emissiveIntensity = 0.12 + 0.5 * batida + (tau > h.entra && tau < h.parte ? 0.08 + 0.06 * Math.sin(agora * 9) : 0);
    mesa.updateMatrixWorld();
    corte.normal.set(0, -1, 0);
    corte.constant = impressa >= 1 ? 99 : nivel;
    corte.applyMatrix4(peca.matrixWorld);

    const o = t(s, 2.74, 3.02);
    onda.scale.setScalar(1.6 + 4 * o);
    (onda.material as THREE.MeshBasicMaterial).opacity = o > 0 && o < 1 ? 0.8 * (1 - o) : 0;

    // antes da peça: pedidos caem no vão e se acumulam
    const limpa = 1 - t(s, 1.35, 1.55);
    pilha.forEach(({ m }, i) => {
      const x = Math.max(0, Math.min(1, (s - 0.72 - i * 0.14) / 0.3));
      m.visible = x > 0 && limpa > 0.02;
      const arco = Math.sin(Math.min(1, x * 1.15) * Math.PI);
      m.position.set(mix(2.9, [0.55, -0.45, 0.1][i], t(x, 0, 1)), mix(1.2, [0.55, 0.75, 0.15][i], t(x, 0, 1)), mix(ALTO + 0.1, 0.05 + i * 0.06, x * x) + 1.1 * arco);
      m.rotation.set(0.8 * arco, -1.4 * arco, [0.25, -0.3, 0.12][i] * x);
      m.scale.setScalar(limpa * 1.15);
    });
    (aviso.material as THREE.MeshBasicMaterial).opacity = t(s, 0.95, 1.1) * limpa;

    // a operação: entra, confere, sai para os sistemas e responde
    const trecho = (a: number, b: number) => (tau < 0 ? 0 : Math.max(0, Math.min(1, (tau - a) / (b - a))));
    voos.forEach(({ m }) => { m.visible = false; });
    const luzes: Partial<Record<Sistema, number>> = {};
    const ida = trecho(h.sai, h.entra);
    if (ida > 0 && ida < 1) { voar(0, f.origem, true, ida); luzes[f.origem] = 1; }
    const saida = trecho(h.parte, h.pousa);
    if (saida > 0 && saida < 1) f.destinos.forEach((d, i) => { voar(i, d, false, saida, true); luzes[d] = -1; });
    const volta = trecho(h.volta, h.fim);
    if (f.volta && volta > 0 && volta < 1) { voar(2, f.volta, false, volta, true); luzes[f.volta] = -1; }
    SISTEMAS.forEach((nome) => {
      const c = canais[nome];
      const dir = luzes[nome];
      const mb = c.base.material as THREE.MeshBasicMaterial;
      const ml = c.luz.material as THREE.MeshBasicMaterial;
      mb.opacity = t(s, 2.9, 3) * 0.9;
      ml.opacity += ((dir ? 1 : 0) - ml.opacity) * Math.min(1, dt * 10);
      // textura aponta para +x; à direita e na volta, inverte
      const praDireita = (PORTAS[nome][1] > PORTAS[nome][0]) === (dir !== -1);
      c.mapa.repeat.x = praDireita ? 1 : -1;
      c.mapa.offset.x = -agora * 1.9 * (praDireita ? 1 : -1);
      c.base.position.z = ALTO + 0.02 + (blocos.find((b) => b.nome === nome).g.position.z || 0);
      c.luz.position.z = c.base.position.z + 0.006;
      c.base.visible = c.luz.visible = s > 2.9;
    });

    // câmera: no computador vê tudo; no celular chega perto de quem está agindo
    let fx = 0;
    let fy = perto ? 0.4 * (1 - junta) : 0; // espalhados, os blocos sobem no quadro
    // aproxima para ver a peça nascer e abre de novo no encaixe
    let lar = mix(12.2, 11, junta) - 0.25 * obra;
    if (perto && tau >= 0 && tau < h.fim + 0.8) {
      const alvoF: Sistema = tau < h.entra - 0.4 ? f.origem : tau > h.pousa - 0.5 && tau < h.volta + 0.3 ? f.destinos[0] : f.volta && tau >= h.volta + 0.3 ? f.volta : null;
      if (alvoF) { fx = X(MEIO[alvoF][0]) * 0.52; fy = camera.aspect > 1.2 ? 0 : Y(MEIO[alvoF][1]) * 0.5; }
      lar = 6.6;
    }
    const segue = 1 - Math.exp(-dt * 3.2);
    foco.x += (fx - foco.x) * segue;
    foco.y += (fy - foco.y) * segue;
    largura += (lar - largura) * (perto && s >= LIGA ? segue : Math.min(1, dt * 8));
    const alt = Math.max(perto ? mix(8.9, 6.4, junta) : 6.4, (largura * 6.9) / 10.2); // em tela baixa, a altura manda: nada é cortado embaixo
    const meia = Math.tan((camera.fov * Math.PI) / 360) * 2;
    const dist = Math.max(alt / meia, largura / meia / camera.aspect);
    camera.position.set(foco.x, foco.y, dist);
    camera.lookAt(foco.x, foco.y, 0);
    renderer.render(cena, camera);
  };

  // só trabalha enquanto aparece na tela
  const obsVer = new IntersectionObserver(([v]) => renderer.setAnimationLoop(v.isIntersecting ? quadro : null));
  obsVer.observe(alvo);

  return () => {
    obsVer.disconnect();
    controle.current = null;
    obsTam.disconnect();
    window.removeEventListener("pointermove", mover);
    renderer.setAnimationLoop(null);
    cena.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
      [m.material].flat().forEach((x) => { (x as THREE.MeshBasicMaterial)?.map?.dispose(); x?.dispose(); });
    });
    [rastro.mapa, texAzul, texVerde, texLaranja, ambiente].forEach((x) => x.dispose());
    renderer.dispose();
    renderer.domElement.remove();
  };
};

const Cena3D = ({ s, perto, aoMudar, controle }: { s: number; perto: boolean; aoMudar: (x: Situacao | null) => void; controle: MutableRefObject<Controle | null> }) => {
  const alvo = useRef<HTMLDivElement>(null);
  const atual = useRef(s);
  atual.current = s;
  useEffect(() => montar(alvo.current, () => atual.current, perto, aoMudar, controle), [perto, aoMudar, controle]);
  return (
    <div ref={alvo} className="h-full w-full animate-in fade-in duration-700" role="img"
      aria-label="Cena em 3D: ERP, planilha, WhatsApp e e-mail com um vão no meio. Uma peça feita na medida do vão encaixa entre eles. Ela é um aplicativo. Pedidos que chegam pelo WhatsApp e pelo e-mail passam por ele, são conferidos e aparecem no ERP e na planilha, e o cliente recebe a confirmação. Quando uma quantidade foge do normal, uma pessoa decide." />
  );
};

export default Cena3D;
