// Genel deneme sahnesi: güneş, gökyüzü, kum zemin, dönen kamera. Konsoldan: bak({uz:4,y:1,yaw:0.5}); don(30) → 30 kare ilerlet ve çiz
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(+(Q.get('fov') || 40), 1, 0.05, 2000);
Gorsel.kur(document.getElementById('sahne')); Doku.gurultuKur(); Gorsel.gunesKur(scene); Gok.kur(scene);
scene.environment = Gok.ayarla(Q.get('saat') || 'ikindi');
if (Q.get('zemin') !== '0') { const yer = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), Doku.mat('kum', {})); const u = yer.geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 80, u.getY(i) * 80); yer.rotation.x = -Math.PI / 2; yer.receiveShadow = true; scene.add(yer); }
const k = yorungeKamera(cam, document.getElementById('sahne'), { uz: 5, y: 1, pitch: 0.1, yaw: 0.4 });
const bak = o => Object.assign(k, o), heKare = [];      // heKare: her karede çağrılacak f(dt)
function kareCiz(dt) { cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); k.uygula(); heKare.forEach(f => f(dt)); Gorsel.ciz(scene, cam, dt); }
function don(n = 1, dt = 1 / 60) { for (let i = 0; i < n; i++) kareCiz(dt); return Gorsel.olcum; }
let sonK = performance.now(); (function dongu(t) { requestAnimationFrame(dongu); const s = performance.now(), dt = Math.min(0.05, (s - sonK) / 1000); sonK = s; if (!window.elle) kareCiz(dt); })();
document.title = 'hazir';
