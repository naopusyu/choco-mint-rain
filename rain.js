
(() => {
    // 再注入されたときは、描画中の Canvas に粒を追加する
    if (globalThis.addChocoMintParticles) {
        globalThis.addChocoMintParticles();
        return;
    }

    const canvas = document.createElement('canvas');
    canvas.id = 'choco-mint-rain';

    Object.assign(canvas.style, {
        position: 'fixed',
        top: '0',
        left: '0',
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: '2147483647'
    });

    document.documentElement.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    const width = window.innerWidth;
    const height = window.innerHeight;
    const dpr = window.devicePixelRatio || 1;

    canvas.width = width * dpr;
    canvas.height = height * dpr;

    ctx.scale(dpr, dpr);

    const mintColors = [
        '#98d8c8',
        '#6bbfa9',
        '#b5e6d8'
    ];
    const chocolateColors = [
        '#4e342e',
        '#2d201b',
        '#795548'
    ];
    // ミントの粒に重ねるチョコチップの位置と大きさ（粒のサイズに対する比率）
    const chipShapes = [
        { x: -0.29, y: -0.33, width: 0.17, height: 0.12 },
        { x: 0.11, y: -0.37, width: 0.19, height: 0.15 },
        { x: -0.07, y: -0.08, width: 0.14, height: 0.13 }
    ];

    function random(min, max) {
        return Math.random() * (max - min) + min;
    }

    let particles = [];

    function addParticles() {
        for (let index = 0; index < 200; index += 1) {
            const hasChips = Math.random() < 0.7;
            const colors = hasChips ? mintColors : chocolateColors;

            particles.push({
                x: random(0, width),
                y: random(-height, -20),
                size: hasChips ? random(10, 18) : random(6, 12),
                speed: random(3, 8),
                angle: random(0, Math.PI * 2),
                rotation: random(-0.05, 0.05),
                drift: random(-1, 1),
                color: colors[Math.floor(Math.random() * colors.length)],
                hasChips
            });
        }
    }

    function animate() {
        ctx.clearRect(0, 0, width, height);

        for (const particle of particles) {
            particle.y += particle.speed;
            particle.x += particle.drift;
            particle.angle += particle.rotation;

            if (particle.y < -particle.size) {
                continue;
            }

            ctx.save();

            ctx.translate(particle.x, particle.y);
            ctx.rotate(particle.angle);
            ctx.fillStyle = particle.color;

            ctx.beginPath();
            ctx.roundRect(
                -particle.size / 2,
                -particle.size / 2,
                particle.size,
                particle.size * 0.7,
                2
            );
            ctx.fill();

            if (particle.hasChips) {
                const { size } = particle;
                ctx.fillStyle = chocolateColors[0];

                for (const chip of chipShapes) {
                    ctx.fillRect(
                        chip.x * size,
                        chip.y * size,
                        chip.width * size,
                        chip.height * size
                    );
                }
            }

            ctx.restore();
        }

        // 画面外に出た粒を削除
        particles = particles.filter(
            particle => particle.y < height + particle.size
        );

        if (particles.length > 0) {
            requestAnimationFrame(animate);
        } else {
            // アニメーション終了後にCanvasを削除
            canvas.remove();
            delete globalThis.addChocoMintParticles;
        }
    }

    globalThis.addChocoMintParticles = addParticles;
    addParticles();
    animate();
})();

