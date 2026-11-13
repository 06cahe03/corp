const canvas = document.querySelector("#canvas");
const ctx = canvas.getContext("2d");

// resizing
canvas.height = window.innerHeight;
canvas.width = window.innerWidth;

// variables
let painting = false;

function startPosition(e) {
    painting = true;

    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.beginPath();

    draw(e);
}
function finishedPosition() {
    painting = false;
}

function draw(e) {
    if (!painting) return;

    ctx.lineTo(e.clientX, e.clientY);
    ctx.stroke();
}

// events
canvas.addEventListener("pointerdown", startPosition);
canvas.addEventListener("pointerup", finishedPosition);
canvas.addEventListener("pointermove", draw);
