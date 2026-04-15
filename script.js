/**
 * Photo Portfolio Slider
 * A purely browser-based implementation that uses the Folder Picker API.
 * No local server or Node.js required.
 */

const track = document.querySelector("#image-track");

/**
 * Loads images using actual File objects selected by the user.
 * Creates temporary URLs that the browser can access directly.
 */
const loadImages = (files) => {
  // Clear any previous images
  track.innerHTML = "";

  files.forEach((file, index) => {
    const img = document.createElement("img");

    // Create a temporary "blob" URL for the file
    img.src = URL.createObjectURL(file);

    img.alt = `Portfolio photograph ${index + 1}`;
    img.classList.add("image");
    img.draggable = false;
    img.loading = "lazy";
    img.decoding = "async";

    // Clean up memory when the image is removed or page is closed
    img.onload = () => URL.revokeObjectURL(img.src);

    // Animation delay
    img.style.animationDelay = `${index * 50}ms`;
    track.appendChild(img);
  });
};

// State variables for animation
let currentPercentage = 0;
let targetPercentage = 0;
let prevPercentage = 0;
let pointerDownAt = 0;
let isAnimating = false;

/**
 * Main animation loop
 */
const updateSlider = () => {
  const easing = 0.08;
  const diff = targetPercentage - currentPercentage;
  currentPercentage += diff * easing;

  if (Math.abs(diff) < 0.001) {
    currentPercentage = targetPercentage;
    isAnimating = false;
  }

  track.style.transform = `translate(${currentPercentage}%, -50%)`;
  track.style.setProperty("--percentage", currentPercentage);

  if (isAnimating) {
    requestAnimationFrame(updateSlider);
  }
};

const startAnimation = () => {
  if (!isAnimating) {
    isAnimating = true;
    requestAnimationFrame(updateSlider);
  }
};

/* -- Input Handlers -- */

const handlePointerDown = (e) => (pointerDownAt = e.clientX);
const handlePointerUp = () => {
  pointerDownAt = 0;
  prevPercentage = targetPercentage;
};

const handlePointerMove = (e) => {
  if (pointerDownAt === 0) return;
  const mouseDelta = pointerDownAt - e.clientX;
  const maxDelta = window.innerWidth;
  const movePercentage = (mouseDelta / maxDelta) * -100;
  const nextPercentage = Math.max(
    Math.min(prevPercentage + movePercentage, 0),
    -100,
  );
  targetPercentage = nextPercentage;
  startAnimation();
};

const handleWheel = (e) => {
  e.preventDefault();
  const delta = (e.deltaY || e.deltaX) / 10;
  const nextPercentage = Math.max(Math.min(targetPercentage - delta, 0), -100);
  targetPercentage = nextPercentage;
  prevPercentage = targetPercentage;
  startAnimation();
};

const handleKeyDown = (e) => {
  let delta = 0;
  if (e.key === "ArrowLeft") delta = -5;
  if (e.key === "ArrowRight") delta = 5;
  if (e.key === "Home") {
    targetPercentage = 0;
    startAnimation();
    return;
  }
  if (e.key === "End") {
    targetPercentage = -100;
    startAnimation();
    return;
  }
  if (delta !== 0) {
    targetPercentage = Math.max(Math.min(targetPercentage + delta, 0), -100);
    prevPercentage = targetPercentage;
    startAnimation();
  }
};

/* -- Controls & Initialization -- */

const setupControls = () => {
  const controls = document.createElement("div");
  controls.style.cssText =
    "position: fixed; bottom: 30px; left: 50%; transform: translateX(-50%); z-index: 1000; display: flex; flex-direction: column; align-items: center; gap: 15px;";
  document.body.appendChild(controls);

  const folderInput = document.createElement("input");
  folderInput.type = "file";
  folderInput.webkitdirectory = true;
  folderInput.accept = "image/*";
  folderInput.style.display = "none";
  document.body.appendChild(folderInput);

  const syncBtn = document.createElement("button");
  syncBtn.innerText = "📁 Open Images Folder";
  syncBtn.style.cssText =
    "padding: 15px 30px; border-radius: 30px; border: 2px solid white; background: rgba(255,255,255,0.1); color: white; cursor: pointer; backdrop-filter: blur(10px); font-family: sans-serif; font-size: 1.1rem; font-weight: bold; transition: all 0.3s; box-shadow: 0 10px 30px rgba(0,0,0,0.5);";

  syncBtn.onmouseover = () => {
    syncBtn.style.background = "rgba(255,255,255,0.3)";
    syncBtn.style.transform = "scale(1.05)";
  };
  syncBtn.onmouseout = () => {
    syncBtn.style.background = "rgba(255,255,255,0.1)";
    syncBtn.style.transform = "scale(1)";
  };

  syncBtn.onclick = () => folderInput.click();
  controls.appendChild(syncBtn);

  const hint = document.createElement("div");
  hint.id = "gallery-hint";
  hint.innerText = "Select your images folder to start the gallery";
  hint.style.cssText =
    "color: white; font-family: sans-serif; opacity: 0.7; font-size: 0.9rem; text-transform: uppercase; letter-spacing: 2px;";
  controls.appendChild(hint);

  folderInput.onchange = (e) => {
    const files = Array.from(e.target.files);
    const validFiles = files
      .filter((file) => {
        return (
          file.type.startsWith("image/") ||
          /\.(jpg|jpeg|png|webp|gif|avif)$/i.test(file.name)
        );
      })
      .sort((a, b) =>
        a.name.localeCompare(b.name, undefined, {
          numeric: true,
          sensitivity: "base",
        }),
      );

    if (validFiles.length > 0) {
      loadImages(validFiles);
      hint.innerText = `${validFiles.length} images loaded`;
      syncBtn.innerText = "📁 Change Folder";
      // Reset position
      targetPercentage = 0;
      currentPercentage = 0;
      prevPercentage = 0;
      startAnimation();
    }
  };
};

setupControls();

// Event Listeners
window.addEventListener("pointerdown", handlePointerDown);
window.addEventListener("pointerup", handlePointerUp);
window.addEventListener("pointermove", handlePointerMove);
window.addEventListener("wheel", handleWheel, { passive: false });
window.addEventListener("keydown", handleKeyDown);
