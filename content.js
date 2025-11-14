console.log("Mira Memory content.js loaded");
const MAX_MEMORY = 20;

// Get memory from storage
function getMemory(callback) {
  chrome.storage.local.get(["conversationMemory"], (data) => {
    let memory = data.conversationMemory || [];
    callback(memory);
  });
}

// Save a new message (dynamic names)
function saveMessage(sender, message) {
  getMemory((memory) => {
    memory.push(`${sender}: ${message}`);
    if (memory.length > MAX_MEMORY) memory.shift(); // keep last 20
    chrome.storage.local.set({ conversationMemory: memory });
  });
}

function setReactValue(textArea, value){
  const lastValue = textArea.value;
  textArea.value = value;

  const event = new Event("input", {bubbles:true});
  const tracker = textArea._valueTracker;
  if (tracker){
    tracker.setValue(lastValue);
  }
  textArea.dispatchEvent(event);
}

function injectMemoryReact(){
  chrome.storage.local.get(["userName", "aiName"], (data) =>{
    const userName = data.userName || "User";
    const aiName = data.aiName || "Mira";

    getMemory((memory) => {
      const summary = memory.join("\n");
      const textArea = document.querySelector("textarea, div[role='textbox'][contenteditable='true']");


      if (textArea) {
        const text = `${aiName} remembers our past conversation:\n${summary}\nLet's continue.`;
        if (textArea.tagName === "DIV") {
          textArea.innerText = text;
        } else {
          setReactValue(textArea, text);
        }
      }
    });
  })
}

/*Inject memory into textarea dynamically
function injectMemory() {
  chrome.storage.local.get(["userName", "aiName"], (data) => {
    const userName = data.userName || "User";
    const aiName = data.aiName || "Mira";

    getMemory((memory) => {
      const summary = memory.join("\n");
      const textArea = document.querySelector("textarea");
      if (textArea) {
        textArea.value = `Mira remembers our past conversation:\n${summary}\nLet's continue.`;
      }
    });
  });
}*/

// Wait for textarea to exist
const interval = setInterval(() => {
  const textArea = document.querySelector(
    "textarea, div[role='textbox'][contenteditable='true']"
  );

  if (textArea) {
    injectMemoryReact(textArea);
    clearInterval(interval);

    textArea.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        const userMessage = textArea.innerText.trim();
        if (userMessage) {
          chrome.storage.local.get(["userName"], (data) => {
            const userName = data.userName || "User";
            saveMessage(userName, userMessage);
          });
        }
      }
    });
  }
}, 1000);


