const form = document.getElementById("chat-form");
const input = document.getElementById("user-input");
const chatBox = document.getElementById("chat-box");

let conversationHistory = [];

form.addEventListener("submit", async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  appendMessage("user", userMessage);
  input.value = "";

  conversationHistory.push({ role: "user", text: userMessage });

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        conversation: conversationHistory,
      }),
    });

    const data = await response.json();

    if (data.result) {
      appendMessage("bot", data.result);
      conversationHistory.push({ role: "bot", text: data.result });
    } else {
      appendMessage("bot", "Narator kehilangan tintanya.");
    }
  } catch (error) {
    console.error("Error:", error);
    appendMessage("bot", "Koneksi ke dunia fantasi terputus.");
  }
});

function showWelcomeMessage() {
  const welcomeMessage =
    "Selamat datang di ruang cerita, Sang Penjelajah. Tinta takdir telah terisi penuh dan lembaran baru siap ditulis. Ketikkan satu kata atau kalimat untuk memulai petualanganmu hari ini...";
  appendMessage("bot", welcomeMessage);
}

window.onload = showWelcomeMessage;

function appendMessage(sender, text) {
  const msg = document.createElement("div");
  msg.classList.add("message", sender);

  let cleanText = text.replace(/\n/g, "<br>");
  msg.innerHTML = cleanText;

  msg.textContent = text;
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
}
