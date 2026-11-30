document.addEventListener("DOMContentLoaded", () => {
  initMobileNav();
  updateNavBookmarkBadge();

  const proceedButton = document.getElementById("proceedButton");
  const accessGrantedMessage = document.getElementById("accessGrantedMessage");

  proceedButton.addEventListener("click", () => {
    try {
      sessionStorage.setItem("ds_practical_hub_access", "authorized");
    } catch (error) {
      console.error("Could not save site access:", error);
      accessGrantedMessage.textContent = "> ACCESS COULD NOT BE SAVED. PLEASE ENABLE SESSION STORAGE AND TRY AGAIN.";
      accessGrantedMessage.classList.remove("hidden");
      return;
    }

    proceedButton.disabled = true;
    proceedButton.textContent = "ACCESS GRANTED";
    accessGrantedMessage.classList.remove("hidden");

    window.setTimeout(() => {
      window.location.assign("index.html");
    }, 1600);
  });
});
