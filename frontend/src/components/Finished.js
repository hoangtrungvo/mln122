import React from 'react';

function Finished({ results, metrics, leaderboard, roles }) {
  return (
    <div className="container">
      <h2>🏆 Kết quả cuối cùng</h2>
      
      <div className="result-card">
        <h3>{results.ending}</h3>
        <p>Điểm trung bình: <strong>{results.finalScore}</strong></p>
      </div>

      <div className="metrics-grid">
        <div className="metric">
          <span>💰 Tài chính</span>
          <span>{Math.round(metrics.finance)}</span>
        </div>
        <div className="metric">
          <span>😊 Hài lòng</span>
          <span>{Math.round(metrics.satisfaction)}</span>
        </div>
        <div className="metric">
          <span>⚙️ Hiệu quả</span>
          <span>{Math.round(metrics.efficiency)}</span>
        </div>
      </div>

      <div className="leaderboard">
        <h3>Bảng xếp hạng</h3>
        {leaderboard.map((player, i) => {
          const roleInfo = roles.find(r => r.id === player.role);
          return (
            <div key={i} className="leader-item">
              <span>
                #{i + 1} {roleInfo?.icon} {player.name}
              </span>
              <span>{player.score} điểm</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Finished;