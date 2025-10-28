// src/App.jsx
import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import './App.css';
import JoinRoom from './components/JoinRoom';
import Lobby from './components/Lobby';
import Playing from './components/Playing';
import Finished from './components/Finished';

const socket = io('http://localhost:5000');

function App() {
  const [playerName, setPlayerName] = useState('');
  const [roomId, setRoomId] = useState('');
  const [joined, setJoined] = useState(false);
  const [gameState, setGameState] = useState('lobby');
  const [players, setPlayers] = useState([]);
  const [currentRound, setCurrentRound] = useState(1);
  const [maxRounds, setMaxRounds] = useState(3);
  const [event, setEvent] = useState(null);
  const [metrics, setMetrics] = useState({
    finance: 100,
    satisfaction: 100,
    efficiency: 100,
    monopoly: 50
  });
  const [decision, setDecision] = useState({
    investment: '',
    competition: '',
    transparency: ''
  });
  const [results, setResults] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [voting, setVoting] = useState(null);
  const [voteProgress, setVoteProgress] = useState({
    count: 0,
    total: 0,
    percentage: 0
  });
  const [isHost, setIsHost] = useState(false);
  const [settings, setSettings] = useState({ roleMode: 'free', maxPlayers: 4 });
  const [availableRoles, setAvailableRoles] = useState([]);
  const [roles, setRoles] = useState([]);
  const [myRole, setMyRole] = useState(null);
  const chatEndRef = useRef(null);

  useEffect(() => {
    socket.on('roomData', (data) => {
      setPlayers(data.players);
      if (data.metrics) setMetrics(data.metrics);
      if (data.settings) setSettings(data.settings);
      if (data.availableRoles) setAvailableRoles(data.availableRoles);
      if (data.roles) setRoles(data.roles);
      if (data.isHost !== undefined) setIsHost(data.isHost);

      // Tìm role của mình
      const me = data.players.find(p => p.id === socket.id);
      if (me) setMyRole(me.role);
    });

    socket.on('settingsUpdated', (data) => {
      setSettings(data.settings);
    });

    socket.on('gameStarted', (data) => {
      setGameState('playing');
      setCurrentRound(data.currentRound);
      setEvent(data.event);
      setMetrics(data.metrics);

      // Update my role
      if (data.playerRoles) {
        const myRoleData = data.playerRoles.find(pr => pr.name === playerName);
        if (myRoleData) setMyRole(myRoleData.role);
      }
    });

    socket.on('nextRound', (data) => {
      setCurrentRound(data.currentRound);
      setEvent(data.event);
      setMetrics(data.metrics);
      setDecision({ investment: '', competition: '', transparency: '' });
    });

    socket.on('gameFinished', (data) => {
      setGameState('finished');
      setResults(data.results);
      setMetrics(data.metrics);
      setLeaderboard(data.leaderboard);
    });

    socket.on('newChatMessage', (msg) => {
      setChatMessages((prev) => [...prev, msg]);
    });

    socket.on('policyVoteStarted', ({ policy, playerCount }) => {
      setVoting({ type: 'policy', policy });
      setVoteProgress({ count: 0, total: playerCount, percentage: 0 });
    });

    socket.on('voteProgress', (progress) => {
      setVoteProgress(progress);
    });

    socket.on('policyVoteEnded', ({ metrics }) => {
      setVoting(null);
      setMetrics(metrics);
      setVoteProgress({ count: 0, total: 0, percentage: 0 });
    });

    socket.on('error', (error) => {
      alert(error.message);
    });

    return () => {
      socket.off('roomData');
      socket.off('settingsUpdated');
      socket.off('gameStarted');
      socket.off('nextRound');
      socket.off('gameFinished');
      socket.off('newChatMessage');
      socket.off('policyVoteStarted');
      socket.off('voteProgress');
      socket.off('policyVoteEnded');
      socket.off('error');
    };
  }, [playerName]);

  // Test API call
  useEffect(() => {
    fetch('https://services-detail.devnest.io.vn/api/servicedetail?pageIndex=1&pageSize=10&sortDirection=asc&serviceId=e33a3011d0f24ed980dd250a8190250c', {
      method: 'GET',
      headers: {
        'Accept': 'application/json'
      }
    })
      .then(res => res.json())
      .then(data => console.log('API Response:', data))
      .catch(err => console.error('API Error:', err));
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const createRoom = async () => {
    const res = await fetch('http://localhost:5000/api/create-room');
    const data = await res.json();
    setRoomId(data.roomId);
  };

  const joinRoom = () => {
    if (playerName && roomId) {
      socket.emit('joinRoom', { roomId, playerName });
      setJoined(true);
    }
  };

  const updateSettings = (newSettings) => {
    socket.emit('updateSettings', { roomId, settings: newSettings });
  };

  const selectRole = (roleId) => {
    socket.emit('selectRole', { roomId, roleId });
  };

  const startGame = () => {
    socket.emit('startGame', { roomId });
  };

  const submitDecision = () => {
    if (!decision.investment || !decision.competition || !decision.transparency) {
      alert('Vui lòng chọn đầy đủ các quyết định.');
      return;
    }
    socket.emit('submitDecision', { roomId, decision });
  };

  const sendChat = () => {
    if (chatInput.trim()) {
      socket.emit('chatMessage', { roomId, message: chatInput });
      setChatInput('');
    }
  };

  const startPolicyVote = () => {
    socket.emit('startPolicyVote', { roomId });
  };

  const renderChatMessage = (msg, i) => {
    switch (msg.type) {
      case 'system':
        return (
          <div key={i} className="chat-msg system">
            <span className="badge">HỆ THỐNG</span>
            <span>{msg.message}</span>
          </div>
        );

      case 'role':
        return (
          <div key={i} className="chat-msg role">
            <span className="role-icon">{msg.icon}</span>
            <span>{msg.message}</span>
          </div>
        );

      case 'decision':
        return (
          <div key={i} className="chat-msg decision">
            <span className="badge">QUYẾT ĐỊNH</span>
            <span>{msg.player} đã gửi quyết định</span>
          </div>
        );

      case 'analysis':
        return (
          <div key={i} className="chat-msg analysis">
            <span className="badge">PHÂN TÍCH</span>
            <div>Kết quả: Đầu tư {msg.investment}, Cạnh tranh {msg.competition}, Minh bạch {msg.transparency}</div>
          </div>
        );

      case 'conflict':
        return (
          <div key={i} className="chat-msg conflict">
            <span className="badge">MÂU THUẪN</span>
            <span>{msg.message}</span>
          </div>
        );

      case 'vote-announce':
        return (
          <div key={i} className="chat-msg vote-announce">
            <span className="corp-name">{msg.corporation}</span>
            <span>{msg.message}</span>
          </div>
        );

      case 'vote-detail':
        return (
          <div key={i} className="chat-msg vote-detail">
            <div className="vote-title">{msg.policy.title}</div>
            <div className="vote-desc">{msg.policy.description}</div>
            <div className="vote-stakeholders">
              Các bên liên quan: {msg.policy.stakeholders.join(', ')}
            </div>
            <div className="vote-options-list">
              {msg.policy.options.map((opt, idx) => (
                <div key={idx} className="vote-opt">
                  <span className="opt-num">[{idx + 1}]</span>
                  <span>{opt.text}</span>
                </div>
              ))}
            </div>
            <div className="vote-hint">Nhập số 1-{msg.policy.options.length} để bỏ phiếu</div>
          </div>
        );

      case 'vote-confirm':
        return (
          <div key={i} className="chat-msg vote-confirm">
            <span className="badge">VOTE</span>
            <span>{msg.player} đã vote: {msg.option}</span>
          </div>
        );

      case 'vote-result':
        return (
          <div key={i} className="chat-msg vote-result">
            <span className="badge">KẾT QUẢ</span>
            <div>Thắng: {msg.winner} ({msg.votes} phiếu)</div>
          </div>
        );

      case 'chat':
      default:
        return (
          <div key={i} className="chat-msg chat">
            <strong>{msg.player}:</strong>
            <span> {msg.message}</span>
          </div>
        );
    }
  };

  // ========== LOBBY SCREEN ==========
  if (!joined) {
    return (
      <JoinRoom
        playerName={playerName}
        setPlayerName={setPlayerName}
        roomId={roomId}
        setRoomId={setRoomId}
        joinRoom={joinRoom}
        createRoom={createRoom}
      />
    );
  }

  // ========== GAME LOBBY ==========
  if (gameState === 'lobby') {
    return (
      <Lobby
        roomId={roomId}
        players={players}
        startGame={startGame}
        chatMessages={chatMessages}
        chatInput={chatInput}
        setChatInput={setChatInput}
        sendChat={sendChat}
        voting={voting}
        startPolicyVote={startPolicyVote}
        chatEndRef={chatEndRef}
        renderChatMessage={renderChatMessage}
        isHost={isHost}
        settings={settings}
        updateSettings={updateSettings}
        availableRoles={availableRoles}
        roles={roles}
        myRole={myRole}
        selectRole={selectRole}
      />
    );
  }

  // ========== PLAYING STATE ==========
  if (gameState === 'playing') {
    return (
      <Playing
        currentRound={currentRound}
        maxRounds={maxRounds}
        event={event}
        metrics={metrics}
        decision={decision}
        setDecision={setDecision}
        submitDecision={submitDecision}
        chatMessages={chatMessages}
        chatInput={chatInput}
        setChatInput={setChatInput}
        sendChat={sendChat}
        voting={voting}
        voteProgress={voteProgress}
        startPolicyVote={startPolicyVote}
        chatEndRef={chatEndRef}
        renderChatMessage={renderChatMessage}
        roles={roles}
        myRole={myRole}
      />
    );
  }

  // ========== FINISHED STATE ==========
  if (gameState === 'finished') {
    return (
      <Finished
        results={results}
        metrics={metrics}
        leaderboard={leaderboard}
        roles={roles}
      />
    );
  }
}

export default App;
