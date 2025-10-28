import React from 'react';

function JoinRoom({ playerName, setPlayerName, roomId, setRoomId, joinRoom, createRoom }) {
  return (
    <div className="container">
      <h1>🏢 Game Quản lý Tập đoàn Kinh tế Nhà nước</h1>
      <div className="card">
        <input
          placeholder="Tên người chơi"
          value={playerName}
          onChange={(e) => setPlayerName(e.target.value)}
        />
        <input
          placeholder="Mã phòng"
          value={roomId}
          onChange={(e) => setRoomId(e.target.value)}
        />
        <button onClick={joinRoom}>Vào phòng</button>
        <button onClick={createRoom}>Tạo phòng mới</button>
        {roomId && <p className="room-code">Mã phòng: <strong>{roomId}</strong></p>}
      </div>
    </div>
  );
}

export default JoinRoom;