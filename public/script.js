document.addEventListener('DOMContentLoaded', () => {
  const chatForm = document.getElementById('chat-form');
  const userInput = document.getElementById('user-input');
  const chatBox = document.getElementById('chat-box');

  // Helper function to add a message to the chat box.
  // It handles both plain text for users and HTML for the bot's markdown response.
  const addMessage = (sender, content, isHtml = false) => {
    const messageElement = document.createElement('div');
    messageElement.className = `message ${sender}-message`;

    if (isHtml) {
      // For bot responses that are parsed from Markdown
      messageElement.innerHTML = content;
    } else {
      // For user messages to prevent HTML injection
      messageElement.textContent = content;
    }

    chatBox.appendChild(messageElement);
    // CRITICAL FIX: Always scroll to the bottom to show the latest message.
    chatBox.scrollTop = chatBox.scrollHeight;
    return messageElement;
  };

  // Handle form submission
  chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const userMessageText = userInput.value.trim();
    if (!userMessageText) {
      return;
    }

    // Add user's message to the chat box as plain text
    addMessage('user', userMessageText, false);

    // Clear the input field
    userInput.value = '';

    // Show a temporary loading animation (as HTML)
    const thinkingMessage = addMessage('bot', '<div class="loading-dots"><span></span><span></span><span></span></div>', true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          conversation: [{ role: 'user', text: userMessageText }],
        }),
      });

      if (!response.ok) {
        thinkingMessage.innerHTML = 'Failed to get response from server.';
        return;
      }

      const data = await response.json();

      if (data && data.result) {
        // Replace loading animation with the parsed markdown response
        thinkingMessage.innerHTML = marked.parse(data.result);
      } else {
        // Handle cases where response is OK but result is missing
        thinkingMessage.innerHTML = 'Sorry, no response received.';
      }
    } catch (error) {
      console.error('Error fetching chat response:', error);
      // Handle network errors or other exceptions
      thinkingMessage.innerHTML = 'Failed to get response from server.';
    }
  });
});
