
// ======================================
// TCS GENAI CHATBOT - JAVASCRIPT
// ======================================

// DOM ELEMENTS
const messageInput = document.getElementById("messageInput");
const sendBtn = document.getElementById("sendBtn");
const messagesContainer = document.getElementById("messagesContainer");
const welcomeScreen = document.getElementById("welcomeScreen");
const newChatBtn = document.getElementById("newChatBtn");
const chatHistory = document.getElementById("chatHistory");
const sidebar = document.getElementById("sidebar");
const menuBtn = document.getElementById("menuBtn");
const chatContent = document.getElementById("chatContent");

// APPLICATION STATE
let conversations = [];
let currentConversation = null;
let isWaitingForResponse = false;


// CREATE CONVERSATION
function createConversation(question) {
    const conversation = {
        id: Date.now(),
        title: question,
        messages: []
    };

    conversations.unshift(conversation);
    currentConversation = conversation;

    renderChatHistory();
    return conversation;
}


// SEND MESSAGE
async function sendMessage(question = null) {

    if (isWaitingForResponse) return;

    const userQuestion = (
        question !== null ? question : messageInput.value
    ).trim();

    if (!userQuestion) return;

    if (!currentConversation) {
        createConversation(userQuestion);
    }

    messageInput.value = "";
    messageInput.style.height = "auto";

    welcomeScreen.style.display = "none";

    currentConversation.messages.push({
        role: "user",
        content: userQuestion
    });

    addMessage(userQuestion, "user");

    const loadingMessage = addLoadingMessage();

    isWaitingForResponse = true;
    sendBtn.disabled = true;
    newChatBtn.disabled = true;

    renderChatHistory();

    try {

        const response = await fetch("/tcs", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                tcs_question: userQuestion
            })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result.error || "Unable to get an answer."
            );
        }

        const answer =
            result.response_con || "No answer received.";

        loadingMessage.remove();

        addMessage(answer, "ai");

        currentConversation.messages.push({
            role: "assistant",
            content: answer
        });

        renderChatHistory();

    } catch (error) {

        loadingMessage.remove();

        addMessage(
            "Sorry, something went wrong: " + error.message,
            "ai"
        );

        console.error("Chatbot error:", error);

    } finally {

        isWaitingForResponse = false;
        sendBtn.disabled = false;
        newChatBtn.disabled = false;
        messageInput.focus();

    }
}


// DISPLAY MESSAGE
function addMessage(message, sender) {

    const messageElement = document.createElement("div");

    messageElement.className =
        sender === "user"
            ? "message user-message"
            : "message ai-message";

    const avatar = document.createElement("div");
    avatar.className = "message-avatar";
    avatar.textContent = sender === "user" ? "U" : "T";

    const body = document.createElement("div");
    body.className = "message-body";

    const name = document.createElement("div");
    name.className = "message-name";

    name.textContent =
        sender === "user" ? "You" : "TCS AI Assistant";

    const text = document.createElement("div");
    text.className = "message-text";
    text.textContent = message;

    body.appendChild(name);
    body.appendChild(text);

    messageElement.appendChild(avatar);
    messageElement.appendChild(body);

    messagesContainer.appendChild(messageElement);

    scrollToBottom();
}


// LOADING MESSAGE
function addLoadingMessage() {

    const loading = document.createElement("div");
    loading.className = "message ai-message";

    const avatar = document.createElement("div");
    avatar.className = "message-avatar";
    avatar.textContent = "T";

    const body = document.createElement("div");
    body.className = "message-body";

    const name = document.createElement("div");
    name.className = "message-name";
    name.textContent = "TCS AI Assistant";

    const text = document.createElement("div");
    text.className = "message-text";
    text.textContent = "Thinking... Please wait.";

    body.appendChild(name);
    body.appendChild(text);

    loading.appendChild(avatar);
    loading.appendChild(body);

    messagesContainer.appendChild(loading);

    scrollToBottom();

    return loading;
}


// SCROLL TO BOTTOM
function scrollToBottom() {
    chatContent.scrollTop = chatContent.scrollHeight;
}


// RENDER CHAT HISTORY
function renderChatHistory() {

    chatHistory.innerHTML = "";

    if (conversations.length === 0) {

        const emptyMessage = document.createElement("div");

        emptyMessage.className = "history-empty";
        emptyMessage.textContent =
            "Your recent conversations will appear here.";

        chatHistory.appendChild(emptyMessage);
        return;
    }

    conversations.forEach(conversation => {

        const historyItem = document.createElement("button");

        historyItem.type = "button";
        historyItem.className = "history-item";
        historyItem.textContent = conversation.title;
        historyItem.title = conversation.title;

        if (
            currentConversation &&
            currentConversation.id === conversation.id
        ) {
            historyItem.classList.add("active");
        }

        historyItem.addEventListener("click", () => {

            if (isWaitingForResponse) return;

            openConversation(conversation.id);

        });

        chatHistory.appendChild(historyItem);

    });
}


// OPEN PREVIOUS CONVERSATION
function openConversation(conversationId) {

    const conversation = conversations.find(
        item => item.id === conversationId
    );

    if (!conversation) return;

    currentConversation = conversation;

    messagesContainer.innerHTML = "";
    welcomeScreen.style.display = "none";

    conversation.messages.forEach(message => {

        addMessage(
            message.content,
            message.role === "user" ? "user" : "ai"
        );

    });

    renderChatHistory();

    if (window.innerWidth <= 900) {
        sidebar.classList.add("closed");
    }
}


// SUGGESTED QUESTIONS
document.querySelectorAll(".suggestion-card").forEach(card => {

    card.addEventListener("click", () => {
        sendMessage(card.dataset.question);
    });

});


// SEND BUTTON
sendBtn.addEventListener("click", () => {
    sendMessage();
});


// ENTER KEY TO SEND
messageInput.addEventListener("keydown", event => {

    if (event.key === "Enter" && !event.shiftKey) {

        event.preventDefault();
        sendMessage();

    }

});


// AUTO RESIZE TEXTAREA
messageInput.addEventListener("input", function () {

    this.style.height = "auto";

    this.style.height =
        Math.min(this.scrollHeight, 140) + "px";

});


// NEW CHAT
newChatBtn.addEventListener("click", () => {

    if (isWaitingForResponse) return;

    currentConversation = null;

    messagesContainer.innerHTML = "";
    welcomeScreen.style.display = "block";

    messageInput.value = "";
    messageInput.style.height = "auto";

    renderChatHistory();

    messageInput.focus();

    if (window.innerWidth <= 900) {
        sidebar.classList.add("closed");
    }

});


// MOBILE SIDEBAR
menuBtn.addEventListener("click", () => {
    sidebar.classList.toggle("closed");
});


// INITIALIZE
renderChatHistory();

if (window.innerWidth <= 900) {
    sidebar.classList.add("closed");
}

console.log("TCS AI Chatbot JavaScript loaded successfully!");
