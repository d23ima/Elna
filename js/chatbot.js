// Simple Chatbot for COTM
document.addEventListener('DOMContentLoaded', function() {
    const chatbotToggle = document.querySelector('.chatbot-toggle');
    const chatbotContainer = document.querySelector('.chatbot-container');
    const closeChatbot = document.querySelector('.close-chatbot');
    const chatbotBody = document.getElementById('chatbotBody');
    const quickOptions = document.querySelectorAll('.btn-option');

    if (chatbotToggle && chatbotContainer) {
        function setChatbotOpen(isOpen) {
            chatbotContainer.style.display = isOpen ? 'block' : 'none';
            chatbotContainer.setAttribute('aria-hidden', String(!isOpen));
            chatbotToggle.setAttribute('aria-expanded', String(isOpen));
            chatbotToggle.setAttribute('aria-label', isOpen ? 'Close chat' : 'Open chat');
        }

        chatbotToggle.addEventListener('click', function() {
            setChatbotOpen(chatbotContainer.style.display !== 'block');
        });

        if (closeChatbot) {
            closeChatbot.addEventListener('click', function() {
                setChatbotOpen(false);
                chatbotToggle.focus();
            });
        }

        document.addEventListener('click', function(event) {
            if (!event.target.closest('.chatbot-widget') && chatbotContainer.style.display === 'block') {
                setChatbotOpen(false);
            }
        });
    }

    function addMessage(text, isUser = false) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${isUser ? 'user-message' : 'bot-message'}`;
        messageDiv.textContent = text;
        chatbotBody.appendChild(messageDiv);
        chatbotBody.scrollTop = chatbotBody.scrollHeight;
    }

    quickOptions.forEach(option => {
        option.addEventListener('click', function() {
            const destination = this.getAttribute('data-product');
            addMessage(this.textContent, true);
            redirectToQuoteForm(destination);
        });
    });

    function redirectToQuoteForm(destination) {
        const destinations = {
            steel: 'products/steel.html#steelQuoteForm',
            distributor: 'products/distributor.html#distributorForm',
            contact: 'contact.html#contactForm',
            gallery: 'gallery.html'
        };
        const path = destinations[destination];

        if (!path) {
            return;
        }

        addMessage(`Opening ${destination}...`);
        setTimeout(() => {
            window.location.href = path;
            if (chatbotContainer) {
                chatbotContainer.style.display = 'none';
                chatbotContainer.setAttribute('aria-hidden', 'true');
                if (chatbotToggle) chatbotToggle.setAttribute('aria-expanded', 'false');
            }
        }, 500);
    }

    setTimeout(() => {
        addMessage('Welcome to COTM! How can I help you today?');
    }, 1000);
});
