/* =========================================
   PLANET & SKY ANIMATION
========================================= */

const canvas = document.getElementById("starfield");
const ctx = canvas.getContext("2d");

/* ---------- CANVAS SIZE ---------- */
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

/* ---------- STARS ---------- */
const STAR_COUNT = 350;
let stars = [];

function createStars() {
    stars = [];

    for (let i = 0; i < STAR_COUNT; i++) {
        const biasLeft = Math.random() < 0.7; // 70% stars on left

        stars.push({
            x: biasLeft
                ? Math.random() * canvas.width * 0.45
                : Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            radius: Math.random() * 1.6 + 0.4,
            alpha: Math.random(),
            speed: Math.random() * 0.15 + 0.05
        });
    }
}


/* ---------- FLOATING PLANETS (BACKGROUND) ---------- */
const planets = [
    { r: 18, color: "#c7c7c7", speed: 0.2 },
    { r: 24, color: "#d6b98c", speed: 0.15 },
    { r: 28, color: "#4da6ff", speed: 0.1 },
    { r: 22, color: "#ff6a4a", speed: 0.18 },
    { r: 40, color: "#d2b48c", speed: 0.06 }
];

let floatingPlanets = planets.map(p => ({
    ...p,
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    dx: (Math.random() - 0.5) * p.speed,
    dy: (Math.random() - 0.5) * p.speed
}));

/* ---------- SHOOTING STARS ---------- */
let shootingStars = [];

function createShootingStar() {
    shootingStars.push({
        x: -100,                                  // start off-screen LEFT
        y: Math.random() * canvas.height * 0.5,   // top half
        len: Math.random() * 120 + 100,
        speed: Math.random() * 10 + 12,
        life: 0
    });
}


/* ---------- DRAW FUNCTIONS ---------- */
function drawStars() {
    stars.forEach(s => {
        ctx.globalAlpha = s.alpha;
        ctx.fillStyle = "white";
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fill();

        s.alpha += (Math.random() - 0.5) * 0.05;
        s.alpha = Math.max(0.2, Math.min(1, s.alpha));
    });
}

function drawFloatingPlanets() {
    floatingPlanets.forEach(p => {
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();

        // glow
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 15;

        p.x += p.dx;
        p.y += p.dy;

        if (p.x < -p.r) p.x = canvas.width + p.r;
        if (p.x > canvas.width + p.r) p.x = -p.r;
        if (p.y < -p.r) p.y = canvas.height + p.r;
        if (p.y > canvas.height + p.r) p.y = -p.r;
    });
}

function drawShootingStars() {
    shootingStars.forEach((s, i) => {
        ctx.strokeStyle = "rgba(255,255,255,0.9)";
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x + s.len, s.y + s.len * 0.25);
        ctx.stroke();

        s.x += s.speed;          // ➜ RIGHT
        s.y += s.speed * 0.25;   // slight downward angle
        s.life++;

        if (s.x > canvas.width + 200 || s.life > 40) {
            shootingStars.splice(i, 1);
        }
    });
}

/* ---------- FLOATING EMOJIS ---------- */
const emojis = ["🪐", "🌟", "🚀", "👩‍🚀", "🌕"];
let floatingEmojis = [];

function createEmoji() {
    floatingEmojis.push({
        x: Math.random() * canvas.width,
        y: canvas.height + 20,
        size: Math.random() * 20 + 18,
        speed: Math.random() * 0.6 + 0.4,
        char: emojis[Math.floor(Math.random() * emojis.length)]
    });
}

function drawEmojis() {
    floatingEmojis.forEach((e, i) => {
        ctx.globalAlpha = 0.9;
        ctx.font = `${e.size}px serif`;
        ctx.fillText(e.char, e.x, e.y);
        e.y -= e.speed;

        if (e.y < -30) floatingEmojis.splice(i, 1);
    });
}

/* ---------- MAIN ANIMATION LOOP ---------- */
function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawStars();
    drawFloatingPlanets();
    drawShootingStars();
    drawEmojis();

    requestAnimationFrame(animate);
}

/* ---------- TIMERS ---------- */
setInterval(() => {
    createShootingStar();
}, 6000); // every 6 seconds


setInterval(() => {
    if (floatingEmojis.length < 8) createEmoji();
}, 2500);



/* ---------- START ---------- */
createStars();
animate();