document.getElementById("adminBtn").addEventListener("click", function () {
  let pass = prompt("Enter admin password:");
  if (pass === "WILSON321") {
    window.location.href = "admin.html";
  } else {
    alert("❌ Incorrect password!");
  }
});
