// =========================================================
// [DAD'S LANE] net.js — 2-Player Room Sync (PeerJS/Firebase)
// =========================================================
export const Net = {
  roomCode: null,
  connected: false,
  rival: { x: 0.5, distance: 0, state: 'skiing' },

  createRoom() {
    this.roomCode = Math.random().toString(36).substring(2, 6).toUpperCase();
    return this.roomCode;
  },

  sendState(state) {
    // TODO: Wire PeerJS or Firebase Realtime Database here
    // state = { x, distance, speed, isJumping, isDucking }
  }
};