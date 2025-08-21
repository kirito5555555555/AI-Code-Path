// chatbot.js
document.addEventListener('DOMContentLoaded', () => {
    const messagesContainer = document.getElementById('chat-messages');
    const messageInput = document.getElementById('message-input');
    const sendBtn = document.getElementById('send-btn');
    const quickRepliesContainer = document.querySelector('.quick-replies');

    // 發送訊息的核心函式
    const sendMessage = (text) => {
        const messageText = text.trim();
        if (messageText === '') return;

        // 1. 在畫面上顯示使用者發出的訊息
        addMessage(messageText, 'user');

        // 2. 清空輸入框
        messageInput.value = '';

        // 3. 觸發機器人回覆
        triggerBotResponse(messageText);
    };

    // 新增訊息到對話框的函式
    const addMessage = (text, sender) => {
        const messageElement = document.createElement('div');
        messageElement.classList.add('message', sender);

        const contentElement = document.createElement('div');
        contentElement.classList.add('message-content');
        contentElement.innerHTML = `<p>${text}</p>`; // 使用 innerHTML 以便未來可以插入更複雜的內容

        messageElement.appendChild(contentElement);
        messagesContainer.appendChild(messageElement);

        // 自動捲動到最新訊息
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    };

    // 模擬機器人回覆的函式
    const triggerBotResponse = (userMessage) => {
        // 顯示 "輸入中..." 的效果 (可選)
        const typingIndicator = document.createElement('div');
        typingIndicator.classList.add('message', 'bot');
        typingIndicator.innerHTML = `<div class="message-content"><p>...</p></div>`;
        messagesContainer.appendChild(typingIndicator);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;

        // 模擬 1 秒後回覆
        setTimeout(() => {
            messagesContainer.removeChild(typingIndicator); // 移除 "輸入中..."
            const botReply = getBotReply(userMessage);
            addMessage(botReply, 'bot');
        }, 1000);
    };

    // 根據使用者訊息產生回覆的邏輯 (目前為簡單版)
    const getBotReply = (userMessage) => {
        if (userMessage.toLowerCase().includes('前端')) {
            return '好的，正在為您搜尋前端工程師相關職缺...';
        } else if (userMessage.toLowerCase().includes('python')) {
            return 'Python 相關的職位有後端工程師、資料分析師與 AI 工程師，您對哪個比較感興趣呢？';
        } else {
            return `我收到了您的訊息：「${userMessage}」。很抱歉，我還在學習中，暫時無法處理這個請求。`;
        }
    };

    // --- 事件監聽 ---
    sendBtn.addEventListener('click', () => sendMessage(messageInput.value));

    messageInput.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
            event.preventDefault();
            sendMessage(messageInput.value);
        }
    });

    // 快速回覆按鈕的事件監聽 (使用事件委派)
    messagesContainer.addEventListener('click', (event) => {
        if (event.target.classList.contains('quick-reply-btn')) {
            const buttonText = event.target.textContent;
            sendMessage(buttonText);
            // 點擊後可以選擇移除快速回覆按鈕，避免重複點擊
            event.target.parentElement.remove();
        }
    });
});