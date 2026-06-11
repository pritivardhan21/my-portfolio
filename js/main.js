// js/main.js

// Initialize GSAP ScrollTrigger
gsap.registerPlugin(ScrollTrigger);

/**
 * THREE.JS SETUP
 */
const container = document.getElementById('canvas-container');

// Scene
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x030305, 0.04);

// Camera
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 2, 16);

// Renderer
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
container.appendChild(renderer.domElement);

/**
 * CREATE THE GLOBAL NETWORK SPHERE
 */
const sphereGroup = new THREE.Group();
scene.add(sphereGroup);
sphereGroup.position.y = -7;

// 1. Solid Core
const coreGeo = new THREE.IcosahedronGeometry(5.8, 6);
const coreMat = new THREE.MeshStandardMaterial({
    color: 0x050812,
    roughness: 0.8,
    metalness: 0.2,
    flatShading: true
});
const coreMesh = new THREE.Mesh(coreGeo, coreMat);
sphereGroup.add(coreMesh);

// 2. Wireframe Layer
const wireGeo = new THREE.IcosahedronGeometry(6.0, 3);
const wireMat = new THREE.MeshBasicMaterial({
    color: 0x1e3a5f,
    wireframe: true,
    transparent: true,
    opacity: 0.15
});
const wireMesh = new THREE.Mesh(wireGeo, wireMat);
sphereGroup.add(wireMesh);

// 3. Particles Layer
const particleCount = 1500;
const particleGeo = new THREE.BufferGeometry();
const posArray = new Float32Array(particleCount * 3);
const radius = 6.1;

for(let i = 0; i < particleCount; i++) {
    const phi = Math.acos(-1 + (2 * i) / particleCount);
    const theta = Math.sqrt(particleCount * Math.PI) * phi;
    
    const x = radius * Math.cos(theta) * Math.sin(phi);
    const y = radius * Math.sin(theta) * Math.sin(phi);
    const z = radius * Math.cos(phi);
    
    const noise = (Math.random() - 0.5) * 0.2;
    posArray[i * 3] = x + noise;
    posArray[i * 3 + 1] = y + noise;
    posArray[i * 3 + 2] = z + noise;
}

particleGeo.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
const particleMat = new THREE.PointsMaterial({
    size: 0.06,
    color: 0x4da6ff,
    transparent: true,
    opacity: 0.8,
    blending: THREE.AdditiveBlending
});
const particlesMesh = new THREE.Points(particleGeo, particleMat);
sphereGroup.add(particlesMesh);

/**
 * LIGHTING
 */
const ambientLight = new THREE.AmbientLight(0xffffff, 0.1);
scene.add(ambientLight);

const spotLight = new THREE.SpotLight(0x4da6ff, 3);
spotLight.position.set(10, 20, 10);
spotLight.angle = Math.PI / 4;
spotLight.penumbra = 0.5;
scene.add(spotLight);

const rimLight = new THREE.PointLight(0xff0055, 2);
rimLight.position.set(-15, -5, -5);
scene.add(rimLight);

const fillLight = new THREE.DirectionalLight(0x1a2b4c, 1.5);
fillLight.position.set(0, 0, 10);
scene.add(fillLight);

/**
 * ANIMATION LOOP
 */
const clock = new THREE.Clock();
function animate() {
    requestAnimationFrame(animate);
    const elapsedTime = clock.getElapsedTime();
    
    sphereGroup.rotation.y += 0.001;
    particlesMesh.rotation.y -= 0.0003;
    particlesMesh.rotation.x = Math.sin(elapsedTime * 0.1) * 0.05;
    
    rimLight.intensity = 1.5 + Math.sin(elapsedTime * 2) * 0.5;
    
    renderer.render(scene, camera);
}
animate();

/**
 * RESIZE HANDLER
 */
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

/**
 * GSAP SCROLLTRIGGER ANIMATIONS
 */

const tl = gsap.timeline({
    scrollTrigger: {
        trigger: ".content-wrapper",
        start: "top bottom",
        end: "bottom bottom",
        scrub: 1.5
    }
});

tl.to(sphereGroup.rotation, { y: Math.PI * 2, x: Math.PI / 6, ease: "none" }, 0);
tl.to(camera.position, { z: 9, y: 0, ease: "power2.inOut" }, 0);
tl.to(spotLight, { intensity: 5, ease: "none" }, 0);

// Fade out hero title and scroll indicator
gsap.to(['.hero-title', '#scroll-indicator'], {
    scrollTrigger: {
        trigger: "body",
        start: "10px top",
        end: "200px top",
        scrub: true
    },
    opacity: 0,
    y: -30,
    filter: "blur(10px)"
});

// Animate portfolio sections with fade in and blur out effects
gsap.utils.toArray('.portfolio-section').forEach(section => {
    const card = section.querySelector('.glass-card');
    
    // Entry animation (fade in and unblur)
    gsap.fromTo(card, 
        { 
            opacity: 0, 
            y: 100,
            scale: 0.9,
            filter: "blur(20px)"
        },
        {
            opacity: 1,
            y: 0,
            scale: 1,
            filter: "blur(0px)",
            duration: 1,
            scrollTrigger: {
                trigger: section,
                start: "top 85%",
                end: "center center",
                scrub: 1
            }
        }
    );

    // Exit animation (fade out and blur as it scrolls up)
    gsap.to(card, {
        opacity: 0,
        y: -100,
        scale: 0.9,
        filter: "blur(20px)",
        scrollTrigger: {
            trigger: section,
            start: "center top",
            end: "bottom top",
            scrub: 1
        }
    });
});

/**
 * LOCAL TIMEZONE CLOCK
 */
function updateTaiwanTime() {
    const timeElement = document.getElementById('taiwan-time');
    if (timeElement) {
        const formatter = new Intl.DateTimeFormat('en-US', {
            timeZone: 'Asia/Taipei',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        });
        timeElement.textContent = formatter.format(new Date());
    }
}

// Update immediately and then every minute
updateTaiwanTime();
setInterval(updateTaiwanTime, 60000);
