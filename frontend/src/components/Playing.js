import React from 'react';

function Playing({
  currentRound,
  maxRounds,
  event,
  metrics,
  decision,
  setDecision,
  submitDecision,
  chatMessages,
  chatInput,
  setChatInput,
  sendChat,
  voting,
  voteProgress,
  startPolicyVote,
  chatEndRef,
  renderChatMessage,
  roles,
  myRole
}) {
  const myRoleInfo = roles.find(r => r.id === myRole);
  const canCreateVote = myRoleInfo?.permissions.includes('createVote');
  const canMakeDecision = myRole === 'government'; // Chỉ Chính phủ mới có thể quyết định

  return (
    <div className="container-wide">
      <h2>🎮 Vòng {currentRound}/{maxRounds}</h2>
      
      {event && (
        <div className="event-card">
          <h3>⚡ Sự kiện: {event.name}</h3>
          <p>{event.description}</p>
        </div>
      )}

      <div className="game-layout">
        <div className="main-content">
          {myRoleInfo && (
            <div className="my-role-card">
              <span className="role-icon-big">{myRoleInfo.icon}</span>
              <div>
                <div className="role-name-big">{myRoleInfo.name}</div>
                <div className="role-desc-small">{myRoleInfo.description}</div>
              </div>
            </div>
          )}

          <div className="metrics-grid">
            <div className="metric">
              <span>💰 Tài chính</span>
              <div className="bar">
                <div className="fill" style={{width: `${metrics.finance/2}%`}}></div>
              </div>
              <span>{Math.round(metrics.finance)}</span>
            </div>
            <div className="metric">
              <span>😊 Hài lòng</span>
              <div className="bar">
                <div className="fill" style={{width: `${metrics.satisfaction/2}%`}}></div>
              </div>
              <span>{Math.round(metrics.satisfaction)}</span>
            </div>
            <div className="metric">
              <span>⚙️ Hiệu quả</span>
              <div className="bar">
                <div className="fill" style={{width: `${metrics.efficiency/2}%`}}></div>
              </div>
              <span>{Math.round(metrics.efficiency)}</span>
            </div>
            <div className="metric">
              <span>🏛️ Độc quyền</span>
              <div className="bar">
                <div className="fill monopoly" style={{width: `${metrics.monopoly/2}%`}}></div>
              </div>
              <span>{Math.round(metrics.monopoly)}</span>
            </div>
          </div>

          {canMakeDecision ? (
            <div className="decision-card">
              <h3>Quyết định quản lý</h3>
              
              <label>
                Chiến lược đầu tư:
                <select value={decision.investment} onChange={(e) => setDecision({...decision, investment: e.target.value})}>
                  <option value="">Chọn</option>
                  <option value="balanced">Cân bằng (⚙️+5)</option>
                  <option value="low">Ít đầu tư (💰+5, ⚙️-10)</option>
                  <option value="high">Đầu tư mạnh (💰-10, ⚙️+15)</option>
                </select>
              </label>

              <label>
                Chính sách cạnh tranh:
                <select value={decision.competition} onChange={(e) => setDecision({...decision, competition: e.target.value})}>
                  <option value="">Chọn</option>
                  <option value="controlled">Có kiểm soát (🏛️-5, 😊+5)</option>
                  <option value="none">Độc quyền (🏛️+15, 😊-10)</option>
                  <option value="free">Tự do (🏛️-20, 😊+15)</option>
                </select>
              </label>

              <label>
                Mức độ minh bạch:
                <select value={decision.transparency} onChange={(e) => setDecision({...decision, transparency: e.target.value})}>
                  <option value="">Chọn</option>
                  <option value="high">Cao (😊+10, ⚙️+5)</option>
                  <option value="medium">Trung bình</option>
                  <option value="low">Thấp (😊-15, 💰+10)</option>
                </select>
              </label>

              <div className="decision-note">
                💡 Quyết định có trọng số x{myRoleInfo?.decisionWeight}. Mâu thuẫn sẽ tạo nghị quyết tự động.
              </div>

              <button onClick={submitDecision}>Gửi quyết định</button>
            </div>
          ) : (
            <div className="decision-card disabled">
              <h3>Quyết định quản lý</h3>
              <p>🔒 Chỉ Chính phủ mới có thể đưa ra quyết định quản lý.</p>
            </div>
          )}
        </div>

        <div className="sidebar-content">
          <div className="chat-box-sidebar">
            <h3>💬 Chat</h3>
            
            {voting && (
              <div className="voting-panel-compact">
                <div className="vote-progress">
                  <div className="progress-bar">
                    <div className="progress-fill" style={{width: `${voteProgress.percentage}%`}}></div>
                  </div>
                  <span>{voteProgress.count}/{voteProgress.total} phiếu</span>
                </div>
              </div>
            )}

            <div className="messages-sidebar">
              {chatMessages.map((msg, i) => renderChatMessage(msg, i))}
              <div ref={chatEndRef} />
            </div>

            <div className="chat-input">
              <input
                placeholder={voting ? "Nhập số..." : "Tin nhắn..."}
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && sendChat()}
              />
              <button onClick={sendChat}>Gửi</button>
            </div>
            
            {canCreateVote && (
              <button 
                onClick={startPolicyVote} 
                className="vote-btn-compact"
                disabled={voting !== null}
              >
                🗳️ {voting ? 'Đang vote...' : 'Nghị quyết'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Playing;