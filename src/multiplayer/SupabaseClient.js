import { createClient } from '@supabase/supabase-js';
import { CONFIG } from '../config.js';

export class SupabaseClient {
  constructor() {
    this.client = null;
    this.connected = false;
    this.playersChannel = null;
    this.chatChannel = null;
    this.playerId = null;
    this.username = '';
    this.avatarColor = '#ff6b9d';
  }

  connect(username, color) {
    this.username = username;
    this.avatarColor = color;
    this.playerId = `player_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    const url = CONFIG.SUPABASE_URL;
    const key = CONFIG.SUPABASE_ANON_KEY;

    if (!url || url.includes('your-project')) {
      console.warn('Supabase not configured — running in offline mode.');
      this.connected = false;
      return false;
    }

    try {
      this.client = createClient(url, key, {
        realtime: { params: { eventsPerSecond: 10 } },
      });
      this.connected = true;
      this.setupChannels();
      return true;
    } catch (e) {
      console.warn('Supabase connection failed:', e.message);
      this.connected = false;
      return false;
    }
  }

  setupChannels() {
    this.playersChannel = this.client.channel('players', {
      config: { broadcast: { self: true } },
    });

    this.playersChannel
      .on('presence', { event: 'sync' }, () => {
        const state = this.playersChannel.presenceState();
        const players = Object.values(state).flatMap((p) => p);
        document.dispatchEvent(new CustomEvent('players-update', { detail: players }));
      })
      .on('presence', { event: 'join' }, ({ key, newPresences }) => {
        newPresences.forEach((p) => {
          document.dispatchEvent(new CustomEvent('player-joined', { detail: p }));
        });
      })
      .on('presence', { event: 'leave' }, ({ key, leftPresences }) => {
        leftPresences.forEach((p) => {
          document.dispatchEvent(new CustomEvent('player-left', { detail: p }));
        });
      })
      .on('broadcast', { event: 'position' }, ({ payload }) => {
        document.dispatchEvent(new CustomEvent('remote-position', { detail: payload }));
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await this.playersChannel.track({
            id: this.playerId,
            username: this.username,
            color: this.avatarColor,
            x: 0, y: 0, z: 0,
            rotation: 0,
            district: 'central_hub',
            online: true,
          });
        }
      });

    this.chatChannel = this.client.channel('chat', {
      config: { broadcast: { self: true } },
    });

    this.chatChannel
      .on('broadcast', { event: 'message' }, ({ payload }) => {
        document.dispatchEvent(new CustomEvent('chat-message', { detail: payload }));
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          console.log('Chat channel connected');
        }
      });
  }

  updatePosition(x, y, z, rotation, district) {
    if (!this.connected || !this.playersChannel) return;

    this.playersChannel.track({
      id: this.playerId,
      username: this.username,
      color: this.avatarColor,
      x, y, z, rotation,
      district,
      online: true,
    });

    this.playersChannel.send({
      type: 'broadcast',
      event: 'position',
      payload: {
        id: this.playerId,
        username: this.username,
        color: this.avatarColor,
        x, y, z, rotation, district,
      },
    });
  }

  sendChat(message) {
    if (!this.connected || !this.chatChannel) return false;

    this.chatChannel.send({
      type: 'broadcast',
      event: 'message',
      payload: {
        id: this.playerId,
        username: this.username,
        message,
        timestamp: new Date().toISOString(),
        color: this.avatarColor,
      },
    });
    return true;
  }

  disconnect() {
    if (this.playersChannel) this.playersChannel.unsubscribe();
    if (this.chatChannel) this.chatChannel.unsubscribe();
    this.connected = false;
  }
}
