// Initial references
let canvas = document.getElementById("canvas");
let backgroundButton = document.getElementById("color-background");
let colorButton = document.getElementById("color-input");
let clearButton = document.getElementById("button-clear");
let eraseButton = document.getElementById("button-erase");
let penButton = document.getElementById("button-pen");
let penSize = document.getElementById("pen-slider");
let toolType = document.getElementById("tool-type");
let undoButton = document.getElementById("button-undo");
let redoButton = document.getElementById("button-redo");
let saveButton = document.getElementById("button-save");

let erase_bool = false;
let draw_bool = false;
let context = canvas.getContext("2d");

let mouseX = 0;
let mouseY = 0;
let rectLeft = canvas.getBoundingClientRect().left;
let rectTop = canvas.getBoundingClientRect().top;

// History stacks for Undo/Redo
let historyStack = [];
let redoStack = [];

// Initial Features
const init = () => {
  context.strokeStyle = "black";
  context.lineWidth = 4;
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  canvas.width = canvas.offsetWidth;
  canvas.height = canvas.offsetHeight;
  toolType.innerHTML = "Pen";
  canvas.style.backgroundColor = "#ffffff";
  backgroundButton.value = "#ffffff";
  penButton.value = context.strokeStyle;

  // Save initial state of the canvas
  saveState();
};

// Detect touch device
const is_touch_device = () => {
  try {
    document.createEvent("TouchEvent");
    return true;
  } catch (e) {
    return false;
  }
};

// Get exact x and y position of mouse/touch
const getXY = (e) => {
  const rect = canvas.getBoundingClientRect();
  mouseX = (!is_touch_device() ? e.pageX : e.touches?.[0].pageX) - rect.left;
  mouseY = (!is_touch_device() ? e.pageY : e.touches?.[0].pageY) - rect.top;
};

// Save the current canvas state to the history stack
const saveState = () => {
  // Save the current canvas state as a base64 image URL
  historyStack.push(canvas.toDataURL());
  redoStack = []; // Clear the redo stack whenever a new drawing action is performed
};

// Stop drawing
const stopDrawing = () => {
  context.beginPath();
  draw_bool = false;
};

// Start drawing
const startDrawing = (e) => {
  draw_bool = true;
  getXY(e);
  context.beginPath();
  context.moveTo(mouseX, mouseY);
};

// Draw on canvas
const drawOnCanvas = (e) => {
  if (!is_touch_device()) {
    e.preventDefault();
  }
  getXY(e);
  if (draw_bool) {
    context.lineTo(mouseX, mouseY);
    context.stroke();
    context.globalCompositeOperation = erase_bool ? "destination-out" : "source-over";
  }
};

// Undo action
const undo = () => {
  if (historyStack.length > 1) { // Make sure we don't pop the initial state
    redoStack.push(historyStack.pop()); // Move current state to the redo stack
    const lastState = historyStack[historyStack.length - 1];
    const img = new Image();
    img.onload = () => {
      context.clearRect(0, 0, canvas.width, canvas.height); // Clear canvas
      context.drawImage(img, 0, 0); // Draw the last state
    };
    img.src = lastState;
  }
};

// Redo action
const redo = () => {
  if (redoStack.length > 0) {
    const redoState = redoStack.pop();
    const img = new Image();
    img.onload = () => {
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.drawImage(img, 0, 0);
    };
    img.src = redoState;
    historyStack.push(redoState); // Push it back to history stack after redrawing
  }
};



  const saveCanvas = () => {
    // Create a temporary canvas
    const tempCanvas = document.createElement('canvas');
    const tempContext = tempCanvas.getContext('2d');
  
    // Set temp canvas size same as main canvas
    tempCanvas.width = canvas.width;
    tempCanvas.height = canvas.height;
  
    // Fill the background color
    tempContext.fillStyle = backgroundButton.value || "#ffffff"; // use current background
    tempContext.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
  
    // Draw the existing canvas on top
    tempContext.drawImage(canvas, 0, 0);
  
    // Create download link
    const link = document.createElement('a');
    link.href = tempCanvas.toDataURL('image/png');
    link.download = 'drawing.png';
    link.click();
  };
  
  

// Event listeners for drawing actions (mouse and touch)
canvas.addEventListener("mousedown", startDrawing);
canvas.addEventListener("touchstart", startDrawing);
canvas.addEventListener("mousemove", drawOnCanvas);
canvas.addEventListener("touchmove", drawOnCanvas);
canvas.addEventListener("mouseup", stopDrawing);
canvas.addEventListener("touchend", stopDrawing);
canvas.addEventListener("mouseleave", stopDrawing);

// Button for pen mode
penButton.addEventListener("click", () => {
  toolType.innerHTML = "Pen";
  erase_bool = false;
});

// Button for eraser mode
eraseButton.addEventListener("click", () => {
  erase_bool = true;
  toolType.innerHTML = "Eraser";
});

// Adjust pen size
penSize.addEventListener("input", () => {
  context.lineWidth = penSize.value;
});

// Change pen color
colorButton.addEventListener("change", () => {
  context.strokeStyle = colorButton.value;
});

// Change background color
backgroundButton.addEventListener("change", () => {
  canvas.style.backgroundColor = backgroundButton.value;
});

// Clear canvas
clearButton.addEventListener("click", () => {
  context.clearRect(0, 0, canvas.width, canvas.height);
  canvas.style.backgroundColor = "#fff";
  backgroundButton.value = "#fff";
  saveState(); // Save the cleared state
});

// Undo button event listener
undoButton.addEventListener("click", undo);

// Redo button event listener
redoButton.addEventListener("click", redo);

// Save button event listener
saveButton.addEventListener("click", saveCanvas);

// Initialize canvas when the window loads
window.onload = init;
