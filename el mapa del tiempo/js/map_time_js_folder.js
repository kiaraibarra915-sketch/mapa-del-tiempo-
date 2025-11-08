// Archivo: js/game.js
// MAP OF THE TIME - Juego Educativo sobre Bolivia
// ====================================================

/* ==================== VARIABLES GLOBALES ==================== */

// Variables del estado del juego
let mode = '';              // Modo de juego: 'arqueologia' o 'historia'
let level = 1;              // Nivel actual
let done = {};              // Niveles completados
let lives = 3;              // Vidas del jugador
let timer = 0;              // Temporizador
let coins = 0;              // Monedas recolectadas
let interval;               // Intervalo del temporizador
let running = false;        // Estado del juego

// Variables del canvas y elementos del juego
let canvas, ctx;            // Canvas y contexto 2D
let player;                 // Objeto del jugador
let platforms = [];         // Plataformas
let goal;                   // Meta del nivel
let enemies = [];           // Enemigos en plataformas
let groundEnemies = [];     // Enemigos terrestres
let coinObjs = [];          // Monedas en el nivel
let hearts = [];            // Corazones (vidas extra)
let monoliths = [];         // Monolitos decorativos

// Variables de control
let keys = {};              // Teclas presionadas
let touch = {               // Controles táctiles
    left: false,
    right: false,
    jump: false
};

// Variables de cámara
let camera = 0;             // Posición de la cámara
let musicInt;               // Intervalo de la música

/* ==================== SISTEMA DE AUDIO ==================== */

// Inicializar contexto de audio
const audio = new (window.AudioContext || window.webkitAudioContext)();

/**
 * Reproduce un sonido simple
 * @param {number} f - Frecuencia en Hz
 * @param {number} d - Duración en segundos
 */
function sound(f, d) {
    try {
        const o = audio.createOscillator();
        const g = audio.createGain();
        o.connect(g);
        g.connect(audio.destination);
        o.frequency.value = f;
        g.gain.setValueAtTime(0.2, audio.currentTime);
        g.gain.exponentialRampToValueAtTime(0.01, audio.currentTime + d);
        o.start();
        o.stop(audio.currentTime + d);
    } catch (e) {
        console.error('Error al reproducir sonido:', e);
    }
}

/**
 * Reproduce música de fondo en loop
 */
function playMusic() {
    if (musicInt) clearInterval(musicInt);
    const melody = [262, 294, 330, 349, 392, 440, 494, 523];
    let i = 0;
    musicInt = setInterval(() => {
        if (running) sound(melody[i % 8], 0.15);
        i++;
    }, 300);
}

/* ==================== BASE DE DATOS DE PREGUNTAS ==================== */

const qs = {
    arqueologia: [
        { q: "¿Cultura más antigua?", a: ["Tiwanaku", "Chiripa", "Wankarani", "Mollo"], c: 0 },
        { q: "¿Dónde Tiwanaku?", a: ["La Paz", "Oruro", "Potosí", "Cochabamba"], c: 0 },
        { q: "¿Sitio famoso?", a: ["Tiwanaku", "Inkallajta", "Samaipata", "Iskanwaya"], c: 0 },
        { q: "¿Civilización Titicaca?", a: ["Urus", "Incas", "Aymaras", "Chipayas"], c: 0 },
        { q: "¿Material Tiwanaku?", a: ["Piedra", "Adobe", "Madera", "Barro"], c: 0 },
        { q: "¿Economía?", a: ["Agricultura", "Minería", "Pesca", "Ganadería"], c: 0 },
        { q: "¿Cultivo?", a: ["Papa", "Maíz", "Quinua", "Todos"], c: 3 },
        { q: "¿Altura?", a: ["3850m", "4000m", "3500m", "4200m"], c: 0 },
        { q: "¿Técnica agrícola?", a: ["Camellones", "Terrazas", "Chinampas", "Andenes"], c: 0 },
        { q: "¿Cultura Chullpas?", a: ["Aimaras", "Quechuas", "Urus", "Guaraníes"], c: 0 },
        { q: "¿Dónde Samaipata?", a: ["Santa Cruz", "Tarija", "Chuquisaca", "Beni"], c: 0 },
        { q: "¿Año Patrimonio?", a: ["2000", "1990", "1985", "1995"], c: 0 },
        { q: "¿Puerta Sol?", a: ["Calendario", "Puerta", "Altar", "Tumba"], c: 0 },
        { q: "¿Pre-Inca?", a: ["Tiwanaku", "Mollo", "Chiripa", "Wankarani"], c: 0 },
        { q: "¿Antigüedad?", a: ["1500años", "2000años", "2500años", "3000años"], c: 0 },
        { q: "¿Pueblo Poopó?", a: ["Urus", "Aymaras", "Quechuas", "Chipayas"], c: 0 },
        { q: "¿Inkallajta?", a: ["Cochabamba", "La Paz", "Santa Cruz", "Chuquisaca"], c: 0 },
        { q: "¿Bennett?", a: ["Gobernante", "Dios", "Guerrero", "Sacerdote"], c: 0 },
        { q: "¿Colapso?", a: ["XII", "X", "XIV", "VIII"], c: 0 },
        { q: "¿Qué significa?", a: ["Piedra", "Ciudad", "Tierra", "Monte"], c: 0 }
    ],
    historia: [
        { q: "¿Independencia?", a: ["1825", "1810", "1821", "1830"], c: 0 },
        { q: "¿Libertador?", a: ["Bolívar", "San Martín", "Sucre", "Santa Cruz"], c: 0 },
        { q: "¿Nombre original?", a: ["Alto Perú", "Charcas", "Collasuyo", "Qullasuyu"], c: 0 },
        { q: "¿La Paz?", a: ["1548", "1538", "1558", "1568"], c: 0 },
        { q: "¿Presidente 1904?", a: ["Montes", "Pando", "Melgarejo", "Pacheco"], c: 0 },
        { q: "¿Guerra Chaco?", a: ["1932-35", "1928-31", "1936-39", "1925-28"], c: 0 },
        { q: "¿Enemigo?", a: ["Paraguay", "Chile", "Perú", "Argentina"], c: 0 },
        { q: "¿Nacionalización?", a: ["1952", "1945", "1960", "1938"], c: 0 },
        { q: "¿Líder 1952?", a: ["Paz", "Siles", "Chávez", "Busch"], c: 0 },
        { q: "¿Independencia?", a: ["Sucre", "La Paz", "Potosí", "Cochabamba"], c: 0 },
        { q: "¿Constituciones?", a: ["17", "15", "20", "12"], c: 0 },
        { q: "¿Héroe 1781?", a: ["Katari", "Amaru", "Sisa", "Tumpa"], c: 0 },
        { q: "¿Ferrocarril?", a: ["1873", "1880", "1865", "1890"], c: 0 },
        { q: "¿Charcas?", a: ["Chuquisaca", "La Paz", "Potosí", "Cochabamba"], c: 0 },
        { q: "¿Tratado?", a: ["1904", "Petrópolis", "Lima", "Buenos Aires"], c: 0 },
        { q: "¿Presidenta?", a: ["Gueiler", "Azurduy", "Zamudio", "Chungara"], c: 0 },
        { q: "¿Constitución?", a: ["2009", "2005", "2010", "2007"], c: 0 },
        { q: "¿Batalla?", a: ["Tumusla", "Ayacucho", "Junín", "Ingavi"], c: 0 },
        { q: "¿Departamentos?", a: ["9", "8", "10", "7"], c: 0 },
        { q: "¿Minero?", a: ["Potosí", "Oruro", "La Paz", "Sucre"], c: 0 }
    ]
};

/* ==================== FUNCIONES DE NAVEGACIÓN ==================== */

/**
 * Muestra una pantalla específica
 * @param {string} s - ID de la pantalla a mostrar
 */
function show(s) {
    document.querySelectorAll('.screen').forEach(e => e.classList.remove('active'));
    document.getElementById(s).classList.add('active');
    
    const mc = document.getElementById('mobileControls');
    if (mc) mc.classList.toggle('active', s === 'game');
    
    sound(400, 0.1);
}

/**
 * Selecciona el modo de juego
 * @param {string} m - Modo: 'arqueologia' o 'historia'
 */
function selectMode(m) {
    mode = m;
    level = 1;
    show('story');
    sound(500, 0.2);
}

/**
 * Actualiza la pantalla de selección de niveles
 */
function updateLevels() {
    const g = document.getElementById('levelsGrid');
    g.innerHTML = '';
    
    for (let i = 1; i <= 20; i++) {
        const b = document.createElement('button');
        b.className = 'level-btn';
        const k = `${mode}_${i}`;
        
        if (done[k]) {
            b.classList.add('done');
            b.innerHTML = `${i}<br>✓`;
        } else if (i > level) {
            b.classList.add('locked');
            b.innerHTML = `${i}<br>🔒`;
        } else {
            b.textContent = i;
            b.onclick = () => {
                level = i;
                show('game');
                startGame();
            };
        }
        
        g.appendChild(b);
    }
}

/**
 * Reinicia el juego al menú principal
 */
function resetGame() {
    mode = '';
    level = 1;
    done = {};
    show('menu');
}

/* ==================== FUNCIONES DEL JUEGO ==================== */

/**
 * Inicia el juego en el nivel actual
 */
function startGame() {
    canvas = document.getElementById('canvas');
    ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    lives = 3;
    timer = 0;
    coins = 0;
    running = true;
    camera = 0;
    
    // Actualizar HUD
    document.getElementById('lvl').textContent = level;
    document.getElementById('lives').textContent = lives;
    document.getElementById('coins').textContent = coins;
    
    // Iniciar temporizador
    clearInterval(interval);
    interval = setInterval(() => {
        timer++;
        document.getElementById('time').textContent = timer;
    }, 1000);
    
    initLevel();
    playMusic();
    loop();
}

/**
 * Inicializa los elementos del nivel
 */
function initLevel() {
    const w = 4000 + (level * 500);
    const h = canvas.height;
    
    // Inicializar jugador
    player = { 
        x: 100, 
        y: h - 150, 
        w: 35, 
        h: 50, 
        vx: 0, 
        vy: 0, 
        j: false, 
        d: 1 
    };
    
    // Plataforma base
    platforms = [{ x: 0, y: h - 50, w: w, h: 50 }];
    
    // Resetear arrays
    enemies = [];
    groundEnemies = [];
    coinObjs = [];
    hearts = [];
    monoliths = [];
    
    // Generar plataformas y elementos
    for (let i = 0; i < 20 + level * 2; i++) {
        const x = 200 + i * (w - 400) / (20 + level * 2) + Math.random() * 150;
        const y = Math.random() * (h - 300) + 150;
        const pw = 120 + Math.random() * 80;
        
        platforms.push({ x, y, w: pw, h: 20 });
        
        // Enemigos en plataformas (60% probabilidad)
        if (Math.random() > 0.6) {
            enemies.push({ 
                x: x + Math.random() * (pw - 30), 
                y: y - 40, 
                w: 30, 
                h: 35, 
                vx: 1, 
                d: 1, 
                mn: x, 
                mx: x + pw - 30 
            });
        }
        
        // Monedas (60% probabilidad)
        if (Math.random() > 0.4) {
            coinObjs.push({ 
                x: x + Math.random() * (pw - 25), 
                y: y - 50, 
                w: 25, 
                h: 25, 
                c: false, 
                s: 0 
            });
        }
        
        // Corazones (15% probabilidad)
        if (Math.random() > 0.85) {
            hearts.push({ 
                x: x + Math.random() * (pw - 25), 
                y: y - 50, 
                w: 25, 
                h: 25, 
                c: false, 
                p: 0 
            });
        }
    }
    
    // Enemigos terrestres
    for (let i = 0; i < 10 + level; i++) {
        groundEnemies.push({ 
            x: 400 + i * (w / 10) + Math.random() * 200, 
            y: h - 90, 
            w: 30, 
            h: 35, 
            vx: 0.8, 
            d: 1, 
            mn: 400 + i * (w / 10) - 150, 
            mx: 400 + i * (w / 10) + 150 
        });
    }
    
    // Corazones adicionales en el suelo
    for (let i = 0; i < 8; i++) {
        hearts.push({ 
            x: 500 + i * 600 + Math.random() * 200, 
            y: h - 90, 
            w: 25, 
            h: 25, 
            c: false, 
            p: 0 
        });
    }
    
    // Monolitos decorativos
    for (let i = 0; i < 12; i++) {
        const mh = 80 + Math.random() * 60;
        monoliths.push({ 
            x: 400 + i * 400 + Math.random() * 300, 
            y: h - 50 - mh, 
            w: 30 + Math.random() * 20, 
            h: mh, 
            t: Math.floor(Math.random() * 3) 
        });
    }
    
    // Meta del nivel
    goal = { x: w - 150, y: h - 150, w: 60, h: 60 };
}

/* ==================== FUNCIONES DE DIBUJO ==================== */

/**
 * Dibuja un monolito decorativo
 * @param {Object} m - Objeto monolito
 */
function drawMono(m) {
    const x = m.x - camera;
    
    // Cuerpo del monolito
    ctx.fillStyle = '#8B7D6B';
    ctx.fillRect(x, m.y, m.w, m.h);
    
    // Sombra lateral
    ctx.fillStyle = '#6B5D4F';
    ctx.fillRect(x, m.y, 3, m.h);
    
    // Decoraciones según tipo
    if (m.t === 0) {
        // Cara tipo Tiwanaku
        ctx.fillStyle = '#D4AF37';
        ctx.fillRect(x + m.w / 2 - 8, m.y + 10, 16, 16);
        ctx.fillStyle = '#000';
        ctx.fillRect(x + m.w / 2 - 4, m.y + 14, 3, 3);
        ctx.fillRect(x + m.w / 2 + 2, m.y + 14, 3, 3);
    } else if (m.t === 1) {
        // Líneas horizontales
        ctx.fillStyle = '#B8860B';
        for (let i = 0; i < 3; i++) {
            ctx.fillRect(x + 5, m.y + 15 + i * 15, m.w - 10, 3);
        }
    } else {
        // Cruz andina
        ctx.fillStyle = '#CD853F';
        ctx.fillRect(x + m.w / 2 - 3, m.y + 20, 6, 15);
    }
}

/**
 * Dibuja al jugador (Choc)
 */
function drawPlayer() {
    ctx.save();
    const x = player.x - camera;
    
    // Voltear el sprite según la dirección
    if (player.d < 0) {
        ctx.translate(x + player.w, player.y);
        ctx.scale(-1, 1);
    } else {
        ctx.translate(x, player.y);
    }
    
    // Sombrero
    ctx.fillStyle = '#2C2C2C';
    ctx.beginPath();
    ctx.arc(17.5, 6, 8, 0, 7);
    ctx.fill();
    
    // Cabeza
    ctx.fillStyle = '#FDBCB4';
    ctx.beginPath();
    ctx.arc(17.5, 14, 11, 0, 7);
    ctx.fill();
    
    // Ojos
    ctx.fillStyle = '#000';
    ctx.fillRect(12, 12, 3, 3);
    ctx.fillRect(20, 12, 3, 3);
    
    // Bigote
    ctx.fillStyle = '#2C2C2C';
    ctx.beginPath();
    ctx.arc(12, 21, 4, 0, 7);
    ctx.arc(17.5, 23, 5, 0, 7);
    ctx.arc(23, 21, 4, 0, 7);
    ctx.fill();
    
    // Cuerpo (camisa azul)
    ctx.fillStyle = '#4A90E2';
    ctx.fillRect(7.5, 25, 20, 18);
    
    // Botones
    ctx.fillStyle = '#FFF';
    ctx.beginPath();
    ctx.arc(17.5, 30, 2, 0, 7);
    ctx.arc(17.5, 37, 2, 0, 7);
    ctx.fill();
    
    // Brazos
    ctx.fillStyle = '#FDBCB4';
    ctx.fillRect(1.5, 27, 6, 14);
    ctx.fillRect(27.5, 27, 6, 14);
    
    // Piernas
    ctx.fillStyle = '#5D4E37';
    ctx.fillRect(9.5, 43, 6, 7);
    ctx.fillRect(19.5, 43, 6, 7);
    
    ctx.restore();
}

/**
 * Dibuja un enemigo
 * @param {Object} e - Objeto enemigo
 */
function drawEnemy(e) {
    const x = e.x - camera;
    
    // Cuerpo del enemigo
    ctx.fillStyle = '#8B0000';
    ctx.fillRect(x, e.y, e.w, e.h);
    
    // Ojos rojos brillantes
    ctx.fillStyle = '#FF0000';
    ctx.fillRect(x + 5, e.y + 8, 6, 6);
    ctx.fillRect(x + e.w - 11, e.y + 8, 6, 6);
}

/* ==================== LOOP PRINCIPAL DEL JUEGO ==================== */

/**
 * Loop principal del juego
 */
function loop() {
    if (!running) return;
    
    // Actualizar cámara
    camera = Math.max(0, player.x - canvas.width / 3);
    
    // Dibujar fondo con degradado
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#87CEEB');
    gradient.addColorStop(0.7, '#E0F6FF');
    gradient.addColorStop(1, '#98D8C8');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Dibujar monolitos (fondo)
    monoliths.forEach(m => {
        if (m.x + m.w > camera && m.x < camera + canvas.width) {
            drawMono(m);
        }
    });
    
    // Dibujar plataformas
    platforms.forEach(p => {
        if (p.x + p.w > camera && p.x < camera + canvas.width) {
            // Plataforma
            ctx.fillStyle = '#8B4513';
            ctx.fillRect(p.x - camera, p.y, p.w, p.h);
            // Césped
            ctx.fillStyle = '#4CAF50';
            ctx.fillRect(p.x - camera, p.y - 5, p.w, 5);
        }
    });
    
    // Dibujar y animar monedas
    coinObjs.forEach(c => {
        if (!c.c && c.x + c.w > camera && c.x < camera + canvas.width) {
            c.s += 0.1;
            ctx.save();
            ctx.translate(c.x + 12.5 - camera, c.y + 12.5);
            ctx.rotate(c.s);
            ctx.fillStyle = '#FFD700';
            ctx.beginPath();
            ctx.arc(0, 0, 12, 0, 7);
            ctx.fill();
            ctx.restore();
        }
    });
    
    // Dibujar y animar corazones
    hearts.forEach(h => {
        if (!h.c && h.x + h.w > camera && h.x < camera + canvas.width) {
            h.p += 0.1;
            ctx.save();
            ctx.translate(h.x + 12.5 - camera, h.y + 12.5);
            ctx.scale(1 + Math.sin(h.p) * 0.2, 1 + Math.sin(h.p) * 0.2);
            ctx.font = '20px Arial';
            ctx.fillText('❤️', -10, 5);
            ctx.restore();
        }
    });
    
    // Actualizar y dibujar enemigos en plataformas
    enemies.forEach(e => {
        e.x += e.vx * e.d;
        if (e.x <= e.mn || e.x >= e.mx) e.d *= -1;
        if (e.x + e.w > camera && e.x < camera + canvas.width) {
            drawEnemy(e);
        }
    });
    
    // Actualizar y dibujar enemigos terrestres
    groundEnemies.forEach(e => {
        e.x += e.vx * e.d;
        if (e.x <= e.mn || e.x >= e.mx) e.d *= -1;
        if (e.x + e.w > camera && e.x < camera + canvas.width) {
            drawEnemy(e);
        }
    });
    
    // Dibujar meta
    if (goal.x + goal.w > camera && goal.x < camera + canvas.width) {
        ctx.fillStyle = '#FFD700';
        ctx.fillRect(goal.x - camera, goal.y, goal.w, goal.h);
        ctx.font = '35px Arial';
        ctx.fillText('🏁', goal.x - camera + 12, goal.y + 42);
    }
    
    /* ==================== CONTROL DEL JUGADOR ==================== */
    
    // Movimiento horizontal
    if (keys.ArrowLeft || keys.a || touch.left) {
        player.vx = -5;
        player.d = -1;
    } else if (keys.ArrowRight || keys.d || touch.right) {
        player.vx = 5;
        player.d = 1;
    } else {
        player.vx *= 0.8;
    }
    
    // Salto
    if ((keys.ArrowUp || keys.w || keys[' '] || touch.jump) && !player.j) {
        player.vy = -13;
        player.j = true;
        sound(400, 0.1);
        touch.jump = false;
    }
    
    // Aplicar gravedad
    player.vy += 0.5;
    
    // Actualizar posición
    player.x += player.vx;
    player.y += player.vy;
    player.j = true;
    
    /* ==================== COLISIONES ==================== */
    
    // Colisión con plataformas
    platforms.forEach(p => {
        if (player.x < p.x + p.w && player.x + player.w > p.x && 
            player.y + player.h > p.y && player.y + player.h < p.y + 20 && player.vy >= 0) {
            player.y = p.y - player.h;
            player.vy = 0;
            player.j = false;
        }
    });
    
    // Límite izquierdo
    if (player.x < 0) player.x = 0;
    
    // Caída al vacío
    if (player.y > canvas.height) {
        lives--;
        document.getElementById('lives').textContent = lives;
        sound(200, 0.3);
        
        if (lives <= 0) {
            running = false;
            clearInterval(musicInt);
            alert('Game Over - ¡Inténtalo de nuevo!');
            show('menu');
        } else {
            initLevel();
        }
    }
    
    // Colisión con enemigos
    [...enemies, ...groundEnemies].forEach(e => {
        if (player.x < e.x + e.w && player.x + player.w > e.x && 
            player.y < e.y + e.h && player.y + player.h > e.y) {
            lives--;
            document.getElementById('lives').textContent = lives;
            sound(200, 0.3);
            
            if (lives <= 0) {
                running = false;
                clearInterval(musicInt);
                alert('Game Over - ¡Inténtalo de nuevo!');
                show('menu');
            } else {
                initLevel();
            }
        }
    });
    
    // Recolectar monedas
    coinObjs.forEach(c => {
        if (!c.c && player.x < c.x + c.w && player.x + player.w > c.x && 
            player.y < c.y + c.h && player.y + player.h > c.y) {
            c.c = true;
            coins++;
            document.getElementById('coins').textContent = coins;
            sound(800, 0.1);
        }
    });
    
    // Recolectar corazones
    hearts.forEach(h => {
        if (!h.c && player.x < h.x + h.w && player.x + player.w > h.x && 
            player.y < h.y + h.h && player.y + player.h > h.y) {
            h.c = true;
            lives++;
            document.getElementById('lives').textContent = lives;
            sound(600, 0.2);
        }
    });
    
    // Dibujar jugador
    drawPlayer();
    
    // Verificar si llegó a la meta
    if (player.x < goal.x + goal.w && player.x + player.w > goal.x && 
        player.y < goal.y + goal.h && player.y + player.h > goal.y) {
        running = false;
        clearInterval(interval);
        clearInterval(musicInt);
        
        // Melodía de victoria
        sound(523, 0.2);
        setTimeout(() => sound(659, 0.2), 100);
        setTimeout(() => sound(784, 0.3), 200);
        
        showQuestion();
    }
    
    requestAnimationFrame(loop);
}

/* ==================== SISTEMA DE PREGUNTAS ==================== */

/**
 * Muestra la pregunta del nivel actual
 */
function showQuestion() {
    show('question');
    
    const q = qs[mode][level - 1];
    document.getElementById('qtext').textContent = q.q;
    
    const answersContainer = document.getElementById('answers');
    answersContainer.innerHTML = '';
    
    q.a.forEach((ans, i) => {
        const btn = document.createElement('button');
        btn.className = 'ans-btn';
        btn.textContent = ans;
        
        btn.onclick = () => {
            // Deshabilitar todos los botones
            answersContainer.querySelectorAll('.ans-btn').forEach(b => {
                b.style.pointerEvents = 'none';
            });
            
            if (i === q.c) {
                // Respuesta correcta
                btn.classList.add('correct');
                sound(800, 0.3);
                
                setTimeout(() => {
                    done[`${mode}_${level}`] = true;
                    
                    if (level < 20) {
                        level++;
                        show('game');
                        startGame();
                    } else {
                        // Completó todos los niveles
                        show('victory');
                    }
                }, 1000);
            } else {
                // Respuesta incorrecta
                btn.classList.add('wrong');
                sound(200, 0.3);
                
                setTimeout(() => {
                    show('game');
                    startGame();
                }, 1000);
            }
        };
        
        answersContainer.appendChild(btn);
    });
}

/* ==================== EVENT LISTENERS ==================== */

// Controles de teclado
window.addEventListener('keydown', e => {
    keys[e.key] = true;
    
    // Prevenir scroll con espacio y flechas
    if ([' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
    }
});

window.addEventListener('keyup', e => {
    keys[e.key] = false;
});

// Controles táctiles
document.getElementById('btnLeft').addEventListener('touchstart', (e) => {
    e.preventDefault();
    touch.left = true;
});

document.getElementById('btnLeft').addEventListener('touchend', (e) => {
    e.preventDefault();
    touch.left = false;
});

document.getElementById('btnRight').addEventListener('touchstart', (e) => {
    e.preventDefault();
    touch.right = true;
});

document.getElementById('btnRight').addEventListener('touchend', (e) => {
    e.preventDefault();
    touch.right = false;
});

document.getElementById('btnJump').addEventListener('touchstart', (e) => {
    e.preventDefault();
    touch.jump = true;
});

document.getElementById('btnJump').addEventListener('touchend', (e) => {
    e.preventDefault();
    touch.jump = false;
});

// Prevenir zoom en dispositivos móviles
document.addEventListener('gesturestart', function(e) {
    e.preventDefault();
});

// Ajustar canvas al cambiar tamaño de ventana
window.addEventListener('resize', () => {
    if (canvas && running) {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
});

/* ==================== INICIALIZACIÓN DEL JUEGO ==================== */

// Secuencia de inicio
setTimeout(() => {
    sound(500, 0.2);
    show('welcome');
}, 2000);

setTimeout(() => {
    sound(600, 0.2);
    show('menu');
}, 4000);

/* ==================== UTILIDADES ADICIONALES ==================== */

/**
 * Guarda el progreso en localStorage
 */
function saveProgress() {
    try {
        localStorage.setItem('mapOfTime_progress', JSON.stringify(done));
        localStorage.setItem('mapOfTime_level', level);
        localStorage.setItem('mapOfTime_mode', mode);
    } catch (e) {
        console.warn('No se pudo guardar el progreso:', e);
    }
}

/**
 * Carga el progreso desde localStorage
 */
function loadProgress() {
    try {
        const savedDone = localStorage.getItem('mapOfTime_progress');
        const savedLevel = localStorage.getItem('mapOfTime_level');
        const savedMode = localStorage.getItem('mapOfTime_mode');
        
        if (savedDone) done = JSON.parse(savedDone);
        if (savedLevel) level = parseInt(savedLevel);
        if (savedMode) mode = savedMode;
    } catch (e) {
        console.warn('No se pudo cargar el progreso:', e);
    }
}

// Cargar progreso al iniciar
loadProgress();

// Guardar progreso cuando se completa un nivel
const originalShowQuestion = showQuestion;
showQuestion = function() {
    saveProgress();
    originalShowQuestion();
};

/* ==================== CONSOLE INFO ==================== */

console.log('%c🎮 MAP OF THE TIME 🎮', 'color: #FFD700; font-size: 20px; font-weight: bold;');
console.log('%cJuego educativo sobre la historia y arqueología de Bolivia', 'color: #4CAF50; font-size: 14px;');
console.log('%cControles:', 'color: #2196F3; font-size: 14px; font-weight: bold;');
console.log('  ← → : Mover');
console.log('  ↑ / Espacio : Saltar');
console.log('  A, D : Mover alternativo');
console.log('  W : Saltar alternativo');
console.log('%c¡Buena suerte, ayuda a Choc a volver a casa!', 'color: #FF9800; font-size: 14px;');

// ==================== FIN DEL ARCHIVO ====================