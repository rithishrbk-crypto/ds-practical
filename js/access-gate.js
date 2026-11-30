const ACCESS_SESSION_KEY = "ds_practical_hub_access";
const currentPage = window.location.pathname.split("/").pop().toLowerCase();

if (currentPage !== "classified.html") {
  try {
    if (sessionStorage.getItem(ACCESS_SESSION_KEY) !== "authorized") {
      window.location.replace("classified.html");
    }
  } catch (error) {
    console.error("Could not verify site access:", error);
    window.location.replace("classified.html");
  }
}
