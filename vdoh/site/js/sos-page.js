(() => {
  // pages/sos-page.js
  var plan = document.querySelector("[data-myplan]");
  try {
    const saved = JSON.parse(localStorage.getItem("vdoh-plan-hard"));
    if (plan && saved && typeof saved === "object" && !Array.isArray(saved)) plan.hidden = false;
  } catch (err) {
  }
})();
