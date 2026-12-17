import gsap from "gsap";

export function initLogin({
  controls,
  loadingManager,
  startMainExperience
}) {
  const screen = document.getElementById("startScreen");
  const loginBtn = document.getElementById("loginBtn");
  const input = document.getElementById("passwordInput");
  const fill = document.getElementById("loadingBarFill");
  const loadingText = document.getElementById("loadingText");

  const correctPassword = "1234";

  let loginSuccess = false;
  let assetsLoaded = false;

  // loading progress
  loadingManager.onProgress = (url, loaded, total) => {
    const pct = (loaded / total) * 100;
    fill.style.width = pct + "%";
  };

  loadingManager.onError = (url) => console.error("FAILED TO LOAD:", url);

  loadingManager.onLoad = () => {
    assetsLoaded = true;
    fill.style.width = "100%";
    loadingText.textContent = "Ready!";
    tryStart();
  };

 
 function handleLogin() {
  if (input.value === correctPassword) {
    loginSuccess = true;
    loginBtn.textContent = "✓";
    loginBtn.style.background = "#2a6b2a";
    tryStart();
  } else {
    gsap.fromTo(".login-box",
      { x: -10 },
      { x: 10, duration: 0.1, repeat: 5, yoyo: true }
    );
  }
}

loginBtn.addEventListener("click", handleLogin);

input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    handleLogin();
  }
});

  // gate
  function tryStart() {
    if (!loginSuccess || !assetsLoaded) return;

    loadingText.textContent = "Entering...";

    setTimeout(() => {
      screen.classList.add("hidden");
      setTimeout(() => {
        screen.style.display = "none";
        startMainExperience();
      }, 800);
    }, 500);
  }
}