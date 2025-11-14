// --- Load names and memory when popup opens ---
document.addEventListener('DOMContentLoaded', () => {
  // Load names
  chrome.storage.local.get(["userName", "aiName"], (data) => {
    document.getElementById("userName").value = data.userName || "";
    document.getElementById("aiName").value = data.aiName || "Mira";
  });

  // Load conversation memory
  chrome.storage.local.get(['conversationMemory'], (result) => {
    const memory = result.conversationMemory || [];
    document.getElementById('memoryDisplay').textContent =
      memory.length > 0
      ? `Mira remembers our past conversation:\n${memory.join('\n')}\nLet's continue.`
      : "No conversation yet.";
  });

  // Save names
  document.getElementById("saveBtn").addEventListener("click", () => {
    const userName = document.getElementById("userName").value.trim() || "User";
    const aiName = document.getElementById("aiName").value.trim() || "Mira";

    chrome.storage.local.set({ userName, aiName }, () => {
      alert(`Names saved! User: ${userName}, AI: ${aiName}`);
    });
  });

  // Clear conversation memory
  document.getElementById("clearMemoryBtn").addEventListener("click", () => {
    chrome.storage.local.set({ conversationMemory: [] }, () => {
      document.getElementById('memoryDisplay').textContent = "Memory cleared.";
      alert("Mira's memory cleared!");
    });
  });

  // Send a new message
  document.getElementById('sendBtn').addEventListener('click', () => {
    const userInput = document.getElementById('userInput').value.trim();
    if (!userInput) return;

    chrome.storage.local.get(['conversationMemory'], (result) => {
      const memory = result.conversationMemory || [];
      memory.push(`User: ${userInput}`);
      if (memory.length > 20) memory.shift();
      chrome.storage.local.set({ conversationMemory: memory }, () => {
        document.getElementById('memoryDisplay').textContent =
          `Mira remembers our past conversation:\n${memory.join('\n')}\nLet's continue.`;
      });
    });

    document.getElementById('userInput').value = '';
  });
});
