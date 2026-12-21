const game = document.getElementById('game');
const items = [...document.querySelectorAll('.items button')];
const info = document.getElementById('info');
const page = document.querySelectorAll('header, main, footer, #backToMenu');
let selected = 0;

// Show one screen: "loading", "title" or "menu"
function show(name) {
    game.classList.remove('closed');
    game.dataset.screen = name;
    page.forEach(el => el.inert = true);   // page behind can't be used
    if (name === 'menu') select(selected);
    if (name === 'title') document.getElementById('startButton').focus();
}

function select(index) {
    selected = (index + items.length) % items.length;   // wraps around
    items.forEach((item, i) => item.classList.toggle('active', i === selected));
    info.textContent = items[selected].dataset.info;
    setTimeout(() => items[selected].focus({ preventScroll: true }), 50);
}

// Menu items with data-go open that part of your existing page
function confirmChoice() {
    const target = items[selected].dataset.go;
    if (!target) return;
    game.classList.add('closed');
    page.forEach(el => el.inert = false);
    document.getElementById(target).scrollIntoView({ behavior: 'instant' });
}

items.forEach((item, i) => {
    item.addEventListener('mouseenter', () => select(i));
    item.addEventListener('click', () => { select(i); confirmChoice(); });
});
document.getElementById('startButton').addEventListener('click', () => show('menu'));
document.getElementById('backToMenu').addEventListener('click', () => show('menu'));

document.addEventListener('keydown', event => {
    if (event.target.matches('input, textarea')) return;
    const closed = game.classList.contains('closed');
    const screen = game.dataset.screen;

    if (event.key === 'Escape') {
        show(closed ? 'menu' : 'title');
    } else if (!closed && screen === 'title' && event.key === 'Enter') {
        event.preventDefault();
        show('menu');
    } else if (!closed && screen === 'menu') {
        const moves = { ArrowUp: -1, ArrowDown: 1 };
        if (event.key in moves) { event.preventDefault(); select(selected + moves[event.key]); }
        if (event.key === 'Enter') { event.preventDefault(); confirmChoice(); }
    }
});

// Loading counter
let percent = 0;
show('loading');
const timer = setInterval(() => {
    percent += 4;
    document.getElementById('percent').textContent = percent + '%';
    document.getElementById('fill').style.width = percent + '%';
    if (percent >= 100) { clearInterval(timer); show('title'); }
}, 60);

// Floating embers
const canvas = document.getElementById('embers');
const ctx = canvas.getContext('2d');
const dots = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), s: Math.random() * 2 + 0.5 }));

function drawEmbers() {
    canvas.width = innerWidth;
    canvas.height = innerHeight;
    ctx.fillStyle = 'rgba(232, 170, 100, 0.7)';
    dots.forEach(d => {
        d.y = d.y < 0 ? 1 : d.y - d.s / 2000;
        ctx.fillRect(d.x * canvas.width, d.y * canvas.height, d.s, d.s);
    });
    requestAnimationFrame(drawEmbers);
}
drawEmbers();
