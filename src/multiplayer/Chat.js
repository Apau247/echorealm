import { CONFIG } from '../config.js';

export class Chat {
  constructor(supabaseClient) {
    this.supabaseClient = supabaseClient;
    this.messages = [];
    this.container = document.getElementById('chat-messages');
    this.input = document.getElementById('chat-input');
    this.isOpen = false;
    this.filterEnabled = true;

    this.setupListeners();
  }

  setupListeners() {
    this.input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && this.input.value.trim()) {
        this.send(this.input.value.trim());
        this.input.value = '';
      }
      if (e.key === 'Escape') {
        this.input.blur();
        this.hide();
        document.getElementById('world-canvas').requestPointerLock();
      }
    });

    this.input.addEventListener('focus', () => this.show());
    this.input.addEventListener('blur', () => setTimeout(() => this.hide(), 200));

    document.addEventListener('chat-message', (e) => {
      this.receive(e.detail);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 't' && document.pointerLockElement) {
        e.preventDefault();
        this.input.focus();
      }
      if (e.key === 'Enter' && !this.input.value.trim() && !document.pointerLockElement) {
        document.getElementById('world-canvas').requestPointerLock();
      }
    });
  }

  send(text) {
    const filtered = this.filterEnabled ? this.filterProfanity(text) : text;
    const sent = this.supabaseClient.sendChat(filtered);
    if (!sent) {
      this.receive({
        username: this.supabaseClient.username,
        message: filtered,
        timestamp: new Date().toISOString(),
        color: this.supabaseClient.avatarColor,
      });
    }
    window.__hasSentChat = true;
    document.dispatchEvent(new CustomEvent('check-missions'));
  }

  receive(data) {
    const msg = {
      username: data.username || 'Unknown',
      message: data.message,
      timestamp: data.timestamp || new Date().toISOString(),
      color: data.color || '#ff6b9d',
    };

    this.messages.push(msg);
    this.render();
  }

  render() {
    const recent = this.messages.slice(-50);
    this.container.innerHTML = recent
      .map(
        (m) =>
          `<div class="chat-msg">
            <span class="name" style="color:${m.color}">${this.escapeHtml(m.username)}</span>
            <span>${this.escapeHtml(m.message)}</span>
            <span class="timestamp">${new Date(m.timestamp).toLocaleTimeString()}</span>
          </div>`
      )
      .join('');
    this.container.scrollTop = this.container.scrollHeight;
  }

  addSystemMessage(text) {
    this.container.innerHTML += `<div class="chat-msg system">✦ ${this.escapeHtml(text)}</div>`;
    this.container.scrollTop = this.container.scrollHeight;
  }

  show() {
    this.isOpen = true;
    document.getElementById('chat-container').classList.remove('collapsed');
  }

  hide() {
    this.isOpen = true;
    document.getElementById('chat-container').classList.remove('collapsed');
  }

  filterProfanity(text) {
    let filtered = text;
    CONFIG.PROFANITY_LIST.forEach((word) => {
      const regex = new RegExp(`\\b${word}\\b`, 'gi');
      filtered = filtered.replace(regex, '****');
    });
    return filtered;
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}
