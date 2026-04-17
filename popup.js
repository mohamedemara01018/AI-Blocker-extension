const startBtn = document.getElementById("start");
const toggleBtn = document.getElementById("toggle");
const input = document.getElementById("minutes");
const timeDisplay = document.getElementById("timeDisplay");

let countdownInterval = null;

function updateCountdown(endTime) {
  if (countdownInterval) clearInterval(countdownInterval);

  countdownInterval = setInterval(() => {
    const now = Date.now();
    const diff = endTime - now;

    if (diff <= 0) {
      timeDisplay.textContent = "remaining: 00:00";
      clearInterval(countdownInterval);
      return;
    }

    const minutes = Math.floor(diff / 1000 / 60);
    const seconds = Math.floor((diff / 1000) % 60);

    timeDisplay.textContent = 
      `remaining: ${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }, 500);
}

// start timer
startBtn.addEventListener("click", () => {
  const minutes = parseInt(input.value);

  if (!minutes || minutes <= 0) {
    alert("enter valid minutes");
    return;
  }

  const endTime = Date.now() + minutes * 60 * 1000;
  chrome.runtime.sendMessage({
    type: "START_TIMER",
    minutes
  });

  updateCountdown(endTime);

  alert("focus started 🔥");
});

// toggle block
toggleBtn.addEventListener("click", () => {
  chrome.storage.local.get("enabled", (data) => {
    const newState = !data.enabled;
    chrome.storage.local.set({ enabled: newState });

    alert(newState ? "blocking ON" : "blocking OFF");
  });
});

// load existing timer if any
chrome.storage.local.get("focusEndTime", (data) => {
  if (data.focusEndTime && data.focusEndTime > Date.now()) {
    updateCountdown(data.focusEndTime);
  }
});