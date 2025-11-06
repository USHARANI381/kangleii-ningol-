const canvas = document.getElementById("wheel");
const ctx = canvas.getContext("2d");
const spinBtn = document.getElementById("spinBtn");
const participantsBox = document.getElementById("participantsBox");
const winnerText = document.getElementById("winnerText");
const winnerListBoard = document.getElementById("winnerBoard");
const jumpingName = document.getElementById("jumpingName");

let slices = JSON.parse(localStorage.getItem("participants")) || ["No participants"];
let startAngle = 0;
let spinning = false;
let jumpInterval;

const sliceCount = () => slices.length;
const arcSize = () => (sliceCount() > 0 ? (2 * Math.PI) / sliceCount() : 0);

function renderParticipants() {
  participantsBox.innerHTML = "";
  slices.forEach((p, i) => {
    const div = document.createElement("div");
    div.textContent = (i + 1) + ". " + p;
    participantsBox.appendChild(div);
  });
}

function drawWheel() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (slices.length === 0) return;

  const outsideRadius = 200;
  const textRadius = 160;
  const insideRadius = 30;
  const arc = arcSize();

  for (let i = 0; i < sliceCount(); i++) {
    const angle = startAngle + i * arc;

    ctx.beginPath();
    ctx.moveTo(200, 200);
    ctx.arc(200, 200, outsideRadius, angle, angle + arc, false);
    ctx.arc(200, 200, insideRadius, angle + arc, angle, true);
    ctx.fillStyle = i % 2 === 0 ? "#ffffff" : "#eeeeee";
    ctx.fill();

    ctx.save();
    ctx.fillStyle = "black";
    ctx.translate(
      200 + Math.cos(angle + arc / 2) * textRadius,
      200 + Math.sin(angle + arc / 2) * textRadius
    );
    ctx.rotate(angle + arc / 2 + Math.PI);
    ctx.textAlign = "center";
    ctx.fillText(slices[i], 0, 0);
    ctx.restore();
  }

  ctx.fillStyle = "red";
  ctx.beginPath();
  ctx.moveTo(200 - 12, 20);
  ctx.lineTo(200 + 12, 20);
  ctx.lineTo(200, 50);
  ctx.closePath();
  ctx.fill();
}

function startJumpingNames() {
  if (jumpInterval) clearInterval(jumpInterval);
  let i = 0;
  jumpInterval = setInterval(() => {
    jumpingName.textContent = slices[i % slices.length];
    i++;
  }, 100);
}

function stopJumpingNames(finalName) {
  if (jumpInterval) clearInterval(jumpInterval);
  jumpingName.textContent = finalName;
}

function spinToWinner() {
  if (spinning) return;

  slices = JSON.parse(localStorage.getItem("participants")) || ["No participants"];
  renderParticipants();
  drawWheel();

  const winnerNameRaw = localStorage.getItem("winner");
  if (!winnerNameRaw) {
    alert("No winner selected by admin!");
    return;
  }

  const winnerIndex = slices.findIndex(p => p === winnerNameRaw);
  if (winnerIndex === -1) {
    alert("Winner not found in participants!");
    return;
  }

  spinning = true;
  startJumpingNames();

  const rotations = 13;
  const duration = 20000;
  const arc = (2 * Math.PI) / slices.length;
  let targetAngle = (3 * Math.PI / 2) - (winnerIndex * arc) - (arc / 2);
  targetAngle += 2 * Math.PI * rotations;

  const startAngleAtSpin = startAngle;
  const startTime = performance.now();

  function animate(time) {
    const elapsed = time - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const easeOut = 1 - Math.pow(1 - progress, 3);

    startAngle = startAngleAtSpin + (targetAngle - startAngleAtSpin) * easeOut;
    drawWheel();

    const currentSlice = Math.floor(((2 * Math.PI - (startAngle % (2 * Math.PI))) / arc) % slices.length);
    jumpingName.textContent = slices[currentSlice];

    if (progress < 1) {
      requestAnimationFrame(animate);
    } else {
      spinning = false;
      startAngle = targetAngle % (2 * Math.PI);

      winnerText.textContent = "Winner: " + slices[winnerIndex];
      const li = document.createElement("li");
      li.textContent = slices[winnerIndex];
      winnerListBoard.appendChild(li);

      stopJumpingNames(slices[winnerIndex]);
    }
  }

  requestAnimationFrame(animate);
}

renderParticipants();
drawWheel();
spinBtn.addEventListener("click", spinToWinner);
window.addEventListener("storage", () => {
  slices = JSON.parse(localStorage.getItem("participants")) || ["No participants"];
  renderParticipants();
  drawWheel();
});

