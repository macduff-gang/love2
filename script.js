"use strict";

/* Кольори у стилі валентинки: темний фон, рожевий, золотий */
const COLORS = {
    bg: "rgba(26, 10, 32, 0.99)",
    bgTrail: "rgba(26, 10, 32, 0.015)",
    bgReset: "rgba(26, 10, 32, 0.95)",
    rope1: "#e8a0a8",
    rope2: "#d4a574",
    text: "#f8e0e4"
};

let W, H, ctx, ropes, stat, turn, dpr, cvs;

let mouse = { x: null, y: null };
let move = false;

function getCanvasCoords(clientX, clientY) {
    if (!cvs) return { x: clientX, y: clientY };
    const rect = cvs.getBoundingClientRect();
    const scaleX = W / rect.width;
    const scaleY = H / rect.height;
    return {
        x: (clientX - rect.left) * scaleX,
        y: (clientY - rect.top) * scaleY
    };
}

const u = {
    drawC(x, y, r, c) {
        ctx.beginPath();
        ctx.fillStyle = c;
        ctx.arc(x, y, r, 0, 2 * Math.PI);
        ctx.fill();
        ctx.closePath();
    },

    drawL(x0, y0, x, y, r, c) {
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineWidth = r;
        ctx.strokeStyle = c;
        ctx.lineTo(x, y);
        ctx.stroke();
        ctx.closePath();
    },

    pick(max = 1, min = 0) {
        return Math.random() * (max - min) + min;
    },

    ipick(max = 1, min = 0) {
        return Math.round(Math.random() * (max - min) + min);
    },

    writeT(text, x, y) {
        ctx.beginPath();
        ctx.font = "25px serif";
        ctx.fillStyle = COLORS.text;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(text, x, y);
        ctx.closePath();
    }
};

class Rope {
    constructor(x, y, r, c, z) {
        this.ref = { x: x, y: y };
        this.si = Math.min(0.05 * this.ref.x, 0.05 * (W - this.ref.x), 0.05 * this.ref.y, 0.05 * (H - this.ref.y));
        this.d = { x: 1, y: -1.3 };
        this.z = z;
        this.r = r;
        this.c = c;
        this.ar = 0;
        this.f = 1;
        this.n = [];
        this.n.push(new Node(this.ref.x, this.ref.y, this.r, this.c));
        this.createCords();
    }

    createCords() {
        let a, b;
        for (let i = 0; i < 20; i++) {
            a = this.n[0].x + 5 * (i + 1);
            b = this.n[0].y + 5 * (i + 1);
            let color = this.c;
            this.n.push(new Node(a, b, u.pick(), color));
        }
    }

    update(idx) {
        for (let j = 0; j < this.n.length; j++) {
            if (!j) {
                if (mouse.x != null && idx !== turn) continue;
                this.z += 0.01;
                let tx = Math.sin(this.z);
                this.n[j].x = mouse.x != null ? mouse.x : this.ref.x + (this.si * (16 * tx * tx * tx));
                tx = this.z;
                this.n[j].y = mouse.y != null ? mouse.y : this.ref.y - (this.si * (13 * Math.cos(tx) - 5 * Math.cos(2 * tx) - 2 * Math.cos(3 * tx) - Math.cos(4 * tx)));
                if (mouse.x != null) {
                    this.ref.x = mouse.x;
                    if (mouse.y != null) this.ref.y = mouse.y;
                    this.ar = 0;
                    this.z %= 6.3132;
                    turn++;
                    turn %= ropes.length;
                    mouse.x = null;
                    mouse.y = null;
                    this.si = Math.min(0.05 * this.ref.x, 0.05 * (W - this.ref.x), 0.05 * this.ref.y, 0.05 * (H - this.ref.y));
                    ctx.fillStyle = COLORS.bgReset;
                    ctx.fillRect(0, 0, W, H);
                }
            } else {
                this.n[j].x += (this.n[j - 1].x - this.n[j].x) / (j + 1);
                this.n[j].y += (this.n[j - 1].y - this.n[j].y) / (j + 1);
            }
            this.n[j].draw();
        }
    }
}

class Node {
    constructor(x, y, r, c) {
        this.x = x;
        this.y = y;
        this.r = r;
        this.c = c;
    }
    draw() {
        u.drawC(this.x, this.y, this.r, this.c);
    }
}

function createRopes() {
    ropes = [];
    ropes.push(new Rope(W * 0.5, H * 0.25, 1, COLORS.rope1, 0.2));
    ropes.push(new Rope(W * 0.5, H * 0.25, 2, COLORS.rope2, 3.341));
}

function eventsListener() {
    mouse = { x: null, y: null };

    const setMouse = (clientX, clientY) => {
        const co = getCanvasCoords(clientX, clientY);
        mouse.x = co.x;
        mouse.y = co.y;
    };

    const clearMouse = () => {
        mouse.x = null;
        mouse.y = null;
    };

    window.addEventListener("mousemove", function (event) {
        if (move) setMouse(event.clientX, event.clientY);
        else clearMouse();
    });

    window.addEventListener("mousedown", function (event) {
        move = true;
        setMouse(event.clientX, event.clientY);
    });

    window.addEventListener("mouseup", function () {
        move = false;
    });

    window.addEventListener("touchstart", function (event) {
        const t = event.changedTouches[0];
        setMouse(t.clientX, t.clientY);
        move = true;
    }, { passive: true });

    window.addEventListener("touchmove", function (event) {
        if (move && event.cancelable) {
            event.preventDefault();
            const t = event.changedTouches[0];
            setMouse(t.clientX, t.clientY);
        }
    }, { passive: false });

    window.addEventListener("touchend", function () {
        clearMouse();
        move = false;
    });

    window.addEventListener("touchcancel", function () {
        clearMouse();
        move = false;
    });
}

function resizeCanvas() {
    if (!cvs || !ctx) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.floor(cvs.clientWidth || window.innerWidth);
    const h = Math.floor(cvs.clientHeight || window.innerHeight);
    cvs.width = w * dpr;
    cvs.height = h * dpr;
    W = w;
    H = h;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.scale(dpr, dpr);
    ctx.fillStyle = COLORS.bg;
    ctx.fillRect(0, 0, W, H);
    turn = 0;
    createRopes();
}

const animate = () => {
    ctx.fillStyle = COLORS.bgTrail;
    ctx.fillRect(0, 0, W, H);
    ropes.forEach((x, idx) => x.update(idx));
    if (stat) requestAnimationFrame(animate);
};

function init() {
    cvs = document.querySelector("#cvs");
    if (!cvs) return;
    ctx = cvs.getContext("2d");
    stat = true;
    resizeCanvas();
    eventsListener();

    window.addEventListener("resize", function () {
        resizeCanvas();
    });
    window.addEventListener("orientationchange", function () {
        setTimeout(resizeCanvas, 150);
    });

    requestAnimationFrame(animate);
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
} else {
    init();
}
