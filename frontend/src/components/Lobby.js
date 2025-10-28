// src/components/Lobby.js
import React from 'react';

function Lobby({
  roomId,
  players,
  startGame,
  chatMessages,
  chatInput,
  setChatInput,
  sendChat,
  voting,
  startPolicyVote,
  chatEndRef,
  renderChatMessage,
  isHost,
  settings,
  updateSettings,
  availableRoles,
  roles,
  myRole,
  selectRole
}) {
  return (
    <div className="container">
      <h2>Phòng chơi: {roomId}</h2>

      {/* Cài đặt phòng - Chỉ Host */}
      {isHost && (
        <div className="card settings-card">
          <h3>⚙️ Cài đặt phòng (Host)</h3>
          <label>
            Chế độ vai trò:
            <select
              value={settings.roleMode}
              onChange={(e) => updateSettings({ roleMode: e.target.value })}
            >
              <option value="free">Tự do (người chơi tự chọn)</option>
              <option value="random">Ngẫu nhiên</option>
              <option value="balanced">Cân bằng</option>
            </select>
          </label>
        </div>
      )}

      {/* Danh sách người chơi */}
      <div className="card">
        <h3>👥 Người chơi ({players.length})</h3>
        <div className="player-list">
          {players.map((p, i) => (
            <div key={i} className="player-item">
              <span>
                {p.isHost && '👑 '}
                {p.name}
              </span>
              {p.role && roles.find(r => r.id === p.role) && (
                <span className="player-role">
                  {roles.find((r) => r.id === p.role)?.icon}{' '}
                  {roles.find((r) => r.id === p.role)?.name}
                </span>
              )}
            </div>
          ))}
        </div>

        {/* Nút Start Game - CHỈ HOST */}
        {isHost && (
          <button onClick={startGame} className="start-game-btn">
            🎮 Bắt đầu game
          </button>
        )}
      </div>

      {/* Chọn vai trò - CHỈ khi mode = FREE */}
      {settings.roleMode === 'free' && (
        <div className="card role-selection">
          <h3>🎭 Chọn vai trò của bạn</h3>
          <div className="roles-grid">
            {roles.map((role) => {
              // ✅ CITIZEN luôn available, các role khác check availableRoles
              const isAvailable =
                role.id === 'citizen' ||
                availableRoles.includes(role.id) ||
                myRole === role.id;

              const isSelected = myRole === role.id;
              const isDisabled = !isAvailable;

              return (
                <div
                  key={role.id}
                  className={`role-card ${isSelected ? 'selected' : ''} ${
                    isDisabled ? 'disabled' : ''
                  }`}
                  onClick={() => (!isDisabled ? selectRole(role.id) : null)}
                >
                  <div className="role-icon">{role.icon}</div>
                  <div className="role-name">{role.name}</div>
                  <div className="role-desc">{role.description}</div>
                  <div className="role-multiplier">
                    Hệ số điểm: x{role.scoreMultiplier}
                  </div>

                  {/* Badge cho citizen */}
                  {role.id === 'citizen' && (
                    <div className="role-unlimited">✓ Không giới hạn</div>
                  )}

                  {/* Badge cho role đã được chọn */}
                  {isDisabled && role.id !== 'citizen' && (
                    <div className="role-taken">✕ Đã có người chọn</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Chat box */}
      <div className="chat-box-lobby">
        <h3>💬 Chat</h3>
        <div className="messages-simple">
          {chatMessages.map((msg, i) => renderChatMessage(msg, i))}
          <div ref={chatEndRef} />
        </div>
        <div className="chat-input">
          <input
            placeholder="Nhập tin nhắn..."
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && sendChat()}
          />
          <button onClick={sendChat}>Gửi</button>
        </div>
      </div>
    </div>
  );
}

export default Lobby;
