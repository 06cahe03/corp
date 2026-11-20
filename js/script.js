// bootstrap tooltips
let tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
let tooltipList = tooltipTriggerList.map(function (tooltipTriggerEl) {
    return new bootstrap.Tooltip(tooltipTriggerEl);
});

// elems
const canvas = document.querySelector("#canvas");
const render = document.querySelector("#render");
const ctx = canvas.getContext("2d");
const rctx = render.getContext("2d");

const tools = document.querySelector("#tools");
const btnBrush = document.querySelector("#btn-brush");
const btnErase = document.querySelector("#btn-erase");
const btnShape = document.querySelector("#btn-shape");
const btnFill = document.querySelector("#btn-fill");

const scolor = document.querySelector("#scolor");
const fcolor = document.querySelector("#fcolor");
const size = document.querySelector("#size");

// resizing
canvas.height = window.innerHeight;
canvas.width = window.innerWidth;
render.height = window.innerHeight;
render.width = window.innerWidth;

rctx.fillStyle = "white";
rctx.fillRect(0, 0, render.width, render.height);

// variables
let painting = false;
let tool = "brush";
let coords = [0, 0];
let shape = "rect";

function startPosition(e) {
    painting = true;

    if (tool == "shape") {
        ctx.strokeStyle = scolor.value;
        ctx.lineWidth = size.value;
        ctx.lineCap = "round";
        coords = [e.clientX, e.clientY];
    } else if (tool == "fill") {
        painting = false;
        // TODO
    } else {
        if (tool == "brush") {
            rctx.strokeStyle = scolor.value;
        } else if (tool == "erase") {
            rctx.strokeStyle = "white";
        }

        rctx.lineWidth = size.value;
        rctx.lineCap = "round";
        rctx.beginPath();
    }

    draw(e);
}
function finishedPosition() {
    painting = false;

    // copy from overlay to render canvas
    if (tool == "shape") {
        rctx.drawImage(canvas, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
}

function draw(e) {
    if (!painting) return;

    if (tool == "shape") {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        let w = e.clientX - coords[0];
        let h = e.clientY - coords[1];

        if (shape == "rect") {
            ctx.strokeRect(...coords, w, h);
        } else if (shape == "roundrect") {
            ctx.beginPath();
            ctx.roundRect(...coords, w, h, 10);
            ctx.stroke();
        } else if (shape == "triangle") {
            ctx.beginPath();
            ctx.moveTo(coords[0] + w/2, coords[1]);
            ctx.lineTo(coords[0] + w, coords[1] + h);
            ctx.lineTo(coords[0], coords[1] + h);
            ctx.closePath();
            ctx.stroke();
        } else if (shape == "circle") {
            ctx.beginPath();
            ctx.ellipse(coords[0] + w/2, coords[1] + h/2, Math.abs(w/2), Math.abs(h/2), 0, 0, 2 * Math.PI);
            ctx.stroke();
        } else if (shape == "line") {
            ctx.beginPath();
            ctx.moveTo(...coords);
            ctx.lineTo(e.clientX, e.clientY);
            ctx.stroke();
        }
    } else {
        rctx.lineTo(e.clientX, e.clientY);
        rctx.stroke();
    }
}

function changeTool(what) {
    tool = what;
    for (let i = 0; i < tools.children.length; i++) {
        tools.children[i].classList.remove("active");
    }
}

// events
canvas.addEventListener("pointerdown", startPosition);
canvas.addEventListener("pointerup", finishedPosition);
canvas.addEventListener("pointermove", draw);

btnBrush.addEventListener("click", () => {
    changeTool("brush");
    btnBrush.parentElement.classList.add("active");
});
btnErase.addEventListener("click", () => {
    changeTool("erase");
    btnErase.parentElement.classList.add("active");
});
btnShape.addEventListener("click", () => {
    changeTool("shape");
    btnShape.parentElement.classList.add("active");
});
btnFill.addEventListener("click", () => {
    changeTool("fill");
    btnFill.parentElement.classList.add("active");
});

document.querySelector("#btn-rect").addEventListener("click", () => {
    shape = "rect";
});
document.querySelector("#btn-roundrect").addEventListener("click", () => {
    shape = "roundrect";
});
document.querySelector("#btn-triangle").addEventListener("click", () => {
    shape = "triangle";
});
document.querySelector("#btn-circle").addEventListener("click", () => {
    shape = "circle";
});
document.querySelector("#btn-line").addEventListener("click", () => {
    shape = "line";
});

document.querySelector("#btn-save").addEventListener("click", () => {
    render.toBlob(blob => {
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.download = `canvas-${Date.now()}.png`;
        link.href = url;
        link.click();
    });
});
