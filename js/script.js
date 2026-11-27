// bootstrap tooltips, stolen from docs
let tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
let tooltipList = tooltipTriggerList.map(function (tooltipTriggerEl) {
    return new bootstrap.Tooltip(tooltipTriggerEl);
});

// canvas elems
const canvas = document.querySelector("#canvas");
const render = document.querySelector("#render");
const stats = document.querySelector("#statsChart");
const ctx = canvas.getContext("2d");
const rctx = render.getContext("2d");

// buttons and tool container
const tools = document.querySelector("#tools");
const btnBrush = document.querySelector("#btn-brush");
const btnErase = document.querySelector("#btn-erase");
const btnShape = document.querySelector("#btn-shape");
const btnFill = document.querySelector("#btn-fill");

// input elems
const color = document.querySelector("#color");
const size = document.querySelector("#size");

// resizing
canvas.height = window.innerHeight;
canvas.width = window.innerWidth;
render.height = window.innerHeight;
render.width = window.innerWidth;

// fill canvas with white background
rctx.fillStyle = "white";
rctx.fillRect(0, 0, render.width, render.height);

// variables
let painting = false;
let tool = "brush";
let coords = [0, 0];
let shape = "rect";
let shapeStyle = "stroke";

// main drawing func
function draw(e) {
    if (!painting) return;

    if (tool == "shape") {
        // clear overlay
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        let w = e.clientX - coords[0];
        let h = e.clientY - coords[1];

        if (shape == "rect") {
            if (shapeStyle == "stroke") {
                ctx.strokeRect(...coords, w, h);
            } else {
                ctx.fillRect(...coords, w, h);
            }
        } else if (shape == "line") {
            // line is always stroke
            ctx.beginPath();
            ctx.moveTo(...coords);
            ctx.lineTo(e.clientX, e.clientY);
            ctx.stroke();
        } else {
            if (shape == "roundrect") {
                ctx.beginPath();
                ctx.roundRect(...coords, w, h, 10);
            } else if (shape == "triangle") {
                ctx.beginPath();
                ctx.moveTo(coords[0] + w/2, coords[1]);
                ctx.lineTo(coords[0] + w, coords[1] + h);
                ctx.lineTo(coords[0], coords[1] + h);
                ctx.closePath();
            } else if (shape == "circle") {
                ctx.beginPath();
                ctx.ellipse(coords[0] + w/2, coords[1] + h/2, Math.abs(w/2), Math.abs(h/2), 0, 0, 2 * Math.PI);
            }

            if (shapeStyle == "stroke") {
                ctx.stroke();
            } else {
                ctx.fill();
            }
        }
    } else {
        // draw directly on render canvas
        rctx.lineTo(e.clientX, e.clientY);
        rctx.stroke();
    }
}

// canvas events (on overlay canvas)
canvas.addEventListener("pointerdown", e => {
    painting = true;

    if (tool == "shape") {
        ctx.strokeStyle = color.value;
        ctx.fillStyle = color.value;
        ctx.lineWidth = size.value;
        ctx.lineCap = "round";
        coords = [e.clientX, e.clientY];
    } else if (tool == "fill") {
        painting = false;
        // TODO
    } else {
        if (tool == "brush") {
            rctx.strokeStyle = color.value;
        } else if (tool == "erase") {
            rctx.strokeStyle = "white";
        }

        rctx.lineWidth = size.value;
        rctx.lineCap = "round";
        rctx.beginPath();
    }

    draw(e);
});

canvas.addEventListener("pointerup", () => {
    painting = false;

    // copy from overlay to render canvas
    if (tool == "shape") {
        rctx.drawImage(canvas, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
});

canvas.addEventListener("pointermove", draw);

// tool selector
function changeTool(what, target) {
    tool = what;
    // remove active from all buttons
    for (let i = 0; i < tools.children.length; i++) {
        tools.children[i].classList.remove("active");
    }
    // add active to target button
    target.parentElement.classList.add("active");
}
btnBrush.addEventListener("click", () => changeTool("brush", btnBrush));
btnErase.addEventListener("click", () => changeTool("erase", btnErase));
btnShape.addEventListener("click", () => changeTool("shape", btnShape));
btnFill.addEventListener("click", () => changeTool("fill", btnFill));

// shape selector
document.querySelector("#btn-rect").addEventListener("click", () => shape = "rect");
document.querySelector("#btn-roundrect").addEventListener("click", () => shape = "roundrect");
document.querySelector("#btn-triangle").addEventListener("click", () => shape = "triangle");
document.querySelector("#btn-circle").addEventListener("click", () => shape = "circle");
document.querySelector("#btn-line").addEventListener("click", () => shape = "line");

// style selector
document.querySelector("#style-stroke").addEventListener("click", () => shapeStyle = "stroke");
document.querySelector("#style-fill").addEventListener("click", () => shapeStyle = "fill");

// save button handler
document.querySelector("#btn-save").addEventListener("click", () => {
    render.toBlob(blob => {
        const link = document.createElement("a");
        link.download = `canvas-${Date.now()}.png`;
        link.href = URL.createObjectURL(blob);
        link.click();
    });
});

// color stats chart
const chart = new Chart(stats, {
    type: "pie",
    data: {
        labels: [],
        datasets: [{
            label: "Pixels",
            data: [],
            backgroundColor: [],
            hoverOffset: 4
        }]
    }
});

// when stats modal opened
document.querySelector("#statsModal").addEventListener("show.bs.modal", () => {
    // grab pixel data and create arrays
    const data = rctx.getImageData(0, 0, render.width, render.height).data;
    const labels = [];
    const cdata = [];

    for (let i = 0; i < data.length; i += 4) {
        // convert RGB to hex
        const c = `#${data[i].toString(16).padStart(2, "0")}${data[i + 1].toString(16).padStart(2, "0")}${data[i + 2].toString(16).padStart(2, "0")}`;
        // label already exist?
        const j = labels.indexOf(c);
        if (j >= 0) {
            // increment counter
            cdata[j] += 1;
        } else {
            // create new counter
            labels.push(c);
            cdata.push(1);
        }
    }

    // update actual chart data
    chart.data.labels = labels;
    chart.data.datasets[0].data = cdata;
    chart.data.datasets[0].backgroundColor = labels;
    chart.update();
});
