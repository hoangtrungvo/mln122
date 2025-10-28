// backend/index.js
const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const fs = require('fs');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: { origin: '*' }
});

app.use(cors());
app.use(express.json());

const PORT = 5000;
const roomsFile = './rooms.json';

let roomsData = {};
if (fs.existsSync(roomsFile)) {
  roomsData = JSON.parse(fs.readFileSync(roomsFile));
}

function saveRooms() {
  fs.writeFileSync(roomsFile, JSON.stringify(roomsData, null, 2));
}

const roles = [
  {
    id: 'ceo',
    name: 'CEO Tập đoàn',
    icon: '👔',
    description: 'Quản lý điều hành, đề xuất nghị quyết chính sách',
    scoreMultiplier: 1.5,
    permissions: ['proposePolicy'],
    decisionWeight: 2.0
  },
  {
    id: 'government',
    name: 'Đại diện Nhà nước',
    icon: '🏛️',
    description: 'Giám sát độc quyền, cân bằng lợi ích quốc gia',
    scoreMultiplier: 1.4,
    permissions: ['finalDecision', 'vote'],
    decisionWeight: 2.5
  },
  {
    id: 'investor',
    name: 'Nhà đầu tư',
    icon: '💼',
    description: 'Theo dõi hiệu quả, yêu cầu minh bạch tài chính',
    scoreMultiplier: 1.3,
    permissions: ['vote'],
    decisionWeight: 1.5
  },
  {
    id: 'citizen',
    name: 'Đại diện người dân',
    icon: '👥',
    description: 'Giám sát giá cả, phản ánh lợi ích cộng đồng',
    scoreMultiplier: 1.2,
    permissions: ['vote'],
    decisionWeight: 1.0
  }
];

const policyProposals = [
  {
    corporation: 'EVN',
    title: 'Nghị quyết điện mặt trời hộ gia đình',
    description: 'Cho phép hộ gia đình lắp điện mặt trời dưới 100kW, bán dư thừa cho EVN tối đa 20% công suất.',
    stakeholders: ['Hộ gia đình', 'Doanh nghiệp', 'EVN', 'Bộ Công thương'],
    options: [
      { id: 1, text: 'Đồng ý - Khuyến khích phát triển', impact: { finance: -5, satisfaction: +15, efficiency: +10, monopoly: -10 } },
      { id: 2, text: 'Có điều kiện - Giám sát chặt', impact: { finance: +5, satisfaction: +10, efficiency: +5, monopoly: -5 } },
      { id: 3, text: 'Không đồng ý - Giữ độc quyền', impact: { finance: +10, satisfaction: -10, efficiency: -5, monopoly: +15 } },
      { id: 4, text: 'Trì hoãn - Nghiên cứu thêm', impact: { finance: 0, satisfaction: -5, efficiency: 0, monopoly: +5 } }
    ]
  },
  {
    corporation: 'PVN',
    title: 'Nghị quyết cổ phần hóa 30% PVN',
    description: 'Nhà nước cổ phần hóa 30% PVN để huy động vốn, tăng hiệu quả. Nhà nước giữ 70% cổ phần chi phối.',
    stakeholders: ['Nhà nước', 'Nhà đầu tư', 'Công đoàn PVN', 'Ban lãnh đạo'],
    options: [
      { id: 1, text: 'Đồng ý - Cổ phần hóa ngay', impact: { finance: +15, satisfaction: +5, efficiency: +15, monopoly: -10 } },
      { id: 2, text: 'Từng bước - Cổ phần hóa 15%', impact: { finance: +8, satisfaction: +3, efficiency: +8, monopoly: -5 } },
      { id: 3, text: 'Không đồng ý - Giữ 100% nhà nước', impact: { finance: -5, satisfaction: -8, efficiency: -10, monopoly: +15 } },
      { id: 4, text: 'Tăng lên 49% cổ phần hóa', impact: { finance: +20, satisfaction: +10, efficiency: +20, monopoly: -20 } }
    ]
  },
  {
    corporation: 'VNPT',
    title: 'Nghị quyết mở cửa thị trường 5G',
    description: 'Cho phép nhà mạng tư nhân đầu tư hạ tầng 5G, tăng cạnh tranh thay vì VNPT độc quyền.',
    stakeholders: ['VNPT', 'Viettel', 'MobiFone', 'Nhà mạng tư nhân', 'Người dùng'],
    options: [
      { id: 1, text: 'Mở cửa hoàn toàn', impact: { finance: -10, satisfaction: +20, efficiency: +15, monopoly: -20 } },
      { id: 2, text: 'Kiểm soát - Giới hạn 3 nhà mạng', impact: { finance: -5, satisfaction: +12, efficiency: +10, monopoly: -10 } },
      { id: 3, text: 'Độc quyền VNPT, Viettel', impact: { finance: +5, satisfaction: -10, efficiency: -5, monopoly: +15 } },
      { id: 4, text: 'Liên doanh nhà nước - tư nhân', impact: { finance: +10, satisfaction: +15, efficiency: +12, monopoly: 0 } }
    ]
  }
];

const economicEvents = [
  { id: 1, name: 'Khủng hoảng năng lượng', description: 'Giá điện tăng đột biến, áp lực đầu tư hạ tầng', impact: { finance: -10, satisfaction: -5 } },
  { id: 2, name: 'Chính sách cổ phần hóa', description: 'Nhà nước đẩy mạnh cổ phần hóa DNNN', impact: { finance: +15, efficiency: +10 } },
  { id: 3, name: 'Cạnh tranh từ tư nhân', description: 'DN tư nhân cung cấp dịch vụ tốt hơn, rẻ hơn', impact: { satisfaction: +10, monopoly: -15 } },
  { id: 4, name: 'Khủng hoảng tài chính', description: 'Suy thoái kinh tế, ngân sách cắt giảm', impact: { finance: -20, efficiency: -10 } },
  { id: 5, name: 'Đầu tư công nghệ mới', description: 'Nhà nước hỗ trợ đầu tư R&D', impact: { efficiency: +20, finance: +10 } },
];

app.get('/api/create-room', (req, res) => {
  const roomId = 'room_' + Math.random().toString(36).substr(2, 6);
  roomsData[roomId] = {
    players: {},
    currentRound: 1,
    maxRounds: 3,
    decisions: {},
    metrics: { finance: 100, satisfaction: 100, efficiency: 100, monopoly: 50 },
    events: [],
    results: null,
    chatHistory: [],
    status: 'waiting',
    voting: null,
    settings: {
      roleMode: 'free',
      maxPlayers: 4,
    },
    host: null,
    availableRoles: ['ceo', 'government', 'investor'], // ✅ Không có citizen
  };
  saveRooms();
  return res.json({ roomId });
});

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('joinRoom', ({ roomId, playerName }) => {
    socket.join(roomId);
    if (!roomsData[roomId]) return;

    const room = roomsData[roomId];

    // ✅ FIX: Người đầu tiên là host và GIỮ NGUYÊN
    if (!room.host) {
      room.host = socket.id;
    }

    room.players[socket.id] = {
      name: playerName,
      score: 0,
      role: null,
      isHost: socket.id === room.host // ✅ Kiểm tra chính xác
    };

    const joinMsg = {
      type: 'system',
      message: `${playerName} đã tham gia phòng`,
      timestamp: Date.now()
    };
    room.chatHistory.push(joinMsg);
    saveRooms();

    // ✅ FIX: Gửi riêng isHost cho TỪNG người
    Object.keys(room.players).forEach(playerId => {
      io.to(playerId).emit('roomData', {
        players: Object.keys(room.players).map(id => ({
          id: id,
          name: room.players[id].name,
          role: room.players[id].role,
          isHost: room.players[id].isHost,
        })),
        metrics: room.metrics,
        settings: room.settings,
        availableRoles: room.availableRoles,
        isHost: playerId === room.host, // ✅ Gửi riêng cho từng người
        roles: roles,
      });
    });

    io.to(roomId).emit('newChatMessage', joinMsg);
  });

  socket.on('updateSettings', ({ roomId, settings }) => {
    const room = roomsData[roomId];
    if (!room || socket.id !== room.host) return;

    room.settings = { ...room.settings, ...settings };
    saveRooms();

    const modeNames = { free: 'Tự do', random: 'Ngẫu nhiên', balanced: 'Cân bằng' };
    const settingsMsg = {
      type: 'system',
      message: `Chế độ vai trò: ${modeNames[settings.roleMode]}`,
      timestamp: Date.now()
    };
    room.chatHistory.push(settingsMsg);

    io.to(roomId).emit('settingsUpdated', { settings: room.settings });
    io.to(roomId).emit('newChatMessage', settingsMsg);
  });

  socket.on('selectRole', ({ roomId, roleId }) => {
    const room = roomsData[roomId];
    if (!room || room.status !== 'waiting' || !room.players[socket.id]) return;

    if (room.settings.roleMode !== 'free') {
      socket.emit('error', { message: 'Chế độ này không cho tự chọn vai trò!' });
      return;
    }

    // ✅ CITIZEN không bao giờ bị kiểm tra available
    if (roleId !== 'citizen' && !room.availableRoles.includes(roleId)) {
      socket.emit('error', { message: 'Vai trò này đã được chọn!' });
      return;
    }

    const oldRole = room.players[socket.id].role;

    // Trả lại role cũ (nếu không phải citizen)
    if (oldRole && oldRole !== 'citizen') {
      room.availableRoles.push(oldRole);
    }

    room.players[socket.id].role = roleId;

    // Chỉ remove nếu KHÔNG phải citizen
    if (roleId !== 'citizen') {
      room.availableRoles = room.availableRoles.filter(r => r !== roleId);
    }

    const roleObj = roles.find(r => r.id === roleId);
    const roleMsg = {
      type: 'system',
      message: `${room.players[socket.id].name} đã chọn vai trò ${roleObj.icon} ${roleObj.name}`,
      timestamp: Date.now()
    };
    room.chatHistory.push(roleMsg);
    saveRooms();

    io.to(roomId).emit('roomData', {
      players: Object.keys(room.players).map(id => ({
        id: id,
        name: room.players[id].name,
        role: room.players[id].role,
        isHost: room.players[id].isHost,
      })),
      availableRoles: room.availableRoles,
      roles: roles,
    });
    io.to(roomId).emit('newChatMessage', roleMsg);
  });

  // Phần còn lại giữ nguyên như code cũ...
  // (startGame, startPolicyVote, chatMessage, submitDecision, disconnect...)
  
  socket.on('startGame', ({ roomId }) => {
    const room = roomsData[roomId];
    if (!room || room.status !== 'waiting' || socket.id !== room.host) return;

    const players = Object.keys(room.players);

    if (room.settings.roleMode === 'free') {
      const allHaveRoles = players.every(id => room.players[id].role);
      if (!allHaveRoles) {
        socket.emit('error', { message: 'Tất cả phải chọn vai trò!' });
        return;
      }
    } else if (room.settings.roleMode === 'random') {
      const availableRoles = [...roles.map(r => r.id)];
      players.forEach(id => {
        const randomIndex = Math.floor(Math.random() * availableRoles.length);
        room.players[id].role = availableRoles[randomIndex];
        availableRoles.splice(randomIndex, 1);
      });
    } else if (room.settings.roleMode === 'balanced') {
      const roleIds = roles.map(r => r.id);
      players.forEach((id, index) => {
        room.players[id].role = roleIds[index % roleIds.length];
      });
    }

    room.status = 'playing';
    const randomEvent = economicEvents[Math.floor(Math.random() * economicEvents.length)];
    room.events[room.currentRound] = randomEvent;

    const startMsg = {
      type: 'system',
      message: `Game bắt đầu! Vòng ${room.currentRound}/${room.maxRounds}`,
      timestamp: Date.now()
    };
    room.chatHistory.push(startMsg);

    players.forEach(id => {
      const player = room.players[id];
      const roleObj = roles.find(r => r.id === player.role);
      if (!roleObj) return; // Skip if role not found

      const roleAnnounce = {
        type: 'role',
        icon: roleObj.icon,
        message: `${player.name} - ${roleObj.name}`,
        timestamp: Date.now()
      };
      room.chatHistory.push(roleAnnounce);
    });

    saveRooms();

    io.to(roomId).emit('gameStarted', {
      currentRound: room.currentRound,
      event: randomEvent,
      metrics: room.metrics,
      playerRoles: Object.keys(room.players).map(id => ({
        name: room.players[id].name,
        role: room.players[id].role,
        roleInfo: roles.find(r => r.id === room.players[id].role) || null
      }))
    });
    io.to(roomId).emit('newChatMessage', startMsg);
  });

  // Start policy vote
  socket.on('startPolicyVote', ({ roomId }) => {
    const room = roomsData[roomId];
    if (!room) return;

    const player = room.players[socket.id];
    const roleObj = roles.find(r => r.id === player.role);

    if (!roleObj.permissions.includes('proposePolicy')) {
      const errorMsg = {
        type: 'system',
        message: `Vai trò ${roleObj.name} không có quyền tạo nghị quyết`,
        timestamp: Date.now()
      };
      socket.emit('newChatMessage', errorMsg);
      return;
    }

    if (room.voting && room.voting.active) {
      const errorMsg = {
        type: 'system',
        message: `Đang có nghị quyết "${room.voting.policy.title}" chưa hoàn thành`,
        timestamp: Date.now()
      };
      socket.emit('newChatMessage', errorMsg);
      return;
    }

    const policy = policyProposals[Math.floor(Math.random() * policyProposals.length)];
    
    room.voting = {
      type: 'policy',
      policy: policy,
      votes: {},
      initiator: socket.id,
      startTime: Date.now(),
      timeout: 60000,
      active: true
    };
    saveRooms();

    const announceMsg = {
      type: 'vote-announce',
      corporation: policy.corporation,
      message: `${policy.corporation} phát hành: ${policy.title}`,
      timestamp: Date.now()
    };
    room.chatHistory.push(announceMsg);
    io.to(roomId).emit('newChatMessage', announceMsg);

    const descMsg = {
      type: 'vote-detail',
      policy: policy,
      timestamp: Date.now()
    };
    room.chatHistory.push(descMsg);
    io.to(roomId).emit('newChatMessage', descMsg);

    io.to(roomId).emit('policyVoteStarted', { 
      policy,
      playerCount: Object.keys(room.players).length 
    });

    setTimeout(() => {
      if (room.voting && room.voting.active && room.voting.policy.title === policy.title) {
        evaluateVote(roomId);
      }
    }, 60000);
  });

  function evaluateVote(roomId) {
    const room = roomsData[roomId];
    if (!room || !room.voting) return;

    const policy = room.voting.policy;
    const voteWeights = {};
    
    policy.options.forEach((opt, idx) => {
      voteWeights[idx] = { weight: 0, option: opt };
    });

    Object.entries(room.voting.votes).forEach(([playerId, vote]) => {
      const roleObj = roles.find(r => r.id === room.players[playerId].role);
      voteWeights[vote.optionIndex].weight += roleObj.decisionWeight;
    });

    const maxWeight = Math.max(...Object.values(voteWeights).map(v => v.weight));
    const winnerIndex = Object.keys(voteWeights).find(idx => voteWeights[idx].weight === maxWeight);
    const winner = voteWeights[winnerIndex].option;

    if (winner.impact) {
      Object.keys(winner.impact).forEach(key => {
        if (room.metrics[key] !== undefined) {
          room.metrics[key] += winner.impact[key];
          room.metrics[key] = Math.max(0, Math.min(200, room.metrics[key]));
        }
      });
    }

    const voteCount = Object.keys(room.voting.votes).length;
    const playerCount = Object.keys(room.players).length;

    const resultMsg = {
      type: 'vote-result',
      winner: winner.text,
      votes: `${voteCount}/${playerCount} (weighted)`,
      timestamp: Date.now()
    };
    room.chatHistory.push(resultMsg);
    io.to(roomId).emit('newChatMessage', resultMsg);

    io.to(roomId).emit('policyVoteEnded', { 
      winner, 
      results: voteWeights,
      metrics: room.metrics 
    });

    room.voting = null;
    saveRooms();
  }



  // Chat message
  socket.on('chatMessage', ({ roomId, message }) => {
    const room = roomsData[roomId];
    if (!room) return;

    const playerName = room.players[socket.id]?.name || 'Unknown';

    if (room.voting && /^\d+$/.test(message.trim())) {
      const optionIndex = parseInt(message.trim()) - 1;
      const policy = room.voting.policy;
      
      if (room.voting.votes[socket.id]) {
        const errorMsg = {
          type: 'chat',
          player: 'Hệ thống',
          message: `${playerName}, bạn đã vote rồi!`,
          timestamp: Date.now()
        };
        socket.emit('newChatMessage', errorMsg);
        return;
      }
      
      if (optionIndex >= 0 && optionIndex < policy.options.length) {
        const selectedOption = policy.options[optionIndex];
        room.voting.votes[socket.id] = {
          optionIndex,
          option: selectedOption,
          timestamp: Date.now()
        };
        
        const voteConfirm = {
          type: 'vote-confirm',
          player: playerName,
          option: `[${optionIndex + 1}] ${selectedOption.text}`,
          timestamp: Date.now()
        };
        room.chatHistory.push(voteConfirm);
        io.to(roomId).emit('newChatMessage', voteConfirm);

        const playerCount = Object.keys(room.players).length;
        const voteCount = Object.keys(room.voting.votes).length;

        io.to(roomId).emit('voteProgress', {
          count: voteCount,
          total: playerCount,
          percentage: Math.round((voteCount / playerCount) * 100)
        });

        if (voteCount === playerCount) {
          evaluateVote(roomId);
        }
        
        saveRooms();
        return;
      }
    }

    const chatMsg = {
      type: 'chat',
      player: playerName,
      message,
      timestamp: Date.now()
    };
    room.chatHistory.push(chatMsg);
    saveRooms();

    io.to(roomId).emit('newChatMessage', chatMsg);
  });

  // Submit decision
  socket.on('submitDecision', ({ roomId, decision }) => {
    const room = roomsData[roomId];
    if (!room || room.status !== 'playing') return;

    const playerName = room.players[socket.id]?.name || 'Unknown';
    room.decisions[socket.id] = decision;

    const decisionMsg = {
      type: 'decision',
      player: playerName,
      timestamp: Date.now()
    };
    room.chatHistory.push(decisionMsg);
    io.to(roomId).emit('newChatMessage', decisionMsg);

    const players = Object.keys(room.players);
    const allDecided = players.every((id) => room.decisions[id]);

    if (allDecided) {
      // Phân tích quyết định có trọng số role
      const weightedDecisions = {
        investment: { balanced: 0, low: 0, high: 0 },
        competition: { controlled: 0, none: 0, free: 0 },
        transparency: { high: 0, medium: 0, low: 0 }
      };

      let totalScore = 0;
      let totalWeight = 0;

      players.forEach((id) => {
        const d = room.decisions[id];
        const roleObj = roles.find(r => r.id === room.players[id].role);
        const weight = roleObj.decisionWeight;

        weightedDecisions.investment[d.investment] += weight;
        weightedDecisions.competition[d.competition] += weight;
        weightedDecisions.transparency[d.transparency] += weight;
        totalWeight += weight;

        let score = 0;
        if (d.investment === 'balanced') score += 40;
        if (d.competition === 'controlled') score += 30;
        if (d.transparency === 'high') score += 30;

        score = Math.round(score * roleObj.scoreMultiplier);
        totalScore += score;
        room.players[id].score += score;
      });

      const avgScore = Math.round(totalScore / players.length);

      // Quyết định đa số theo trọng số
      const majorityInvestment = Object.keys(weightedDecisions.investment).reduce((a, b) => 
        weightedDecisions.investment[a] > weightedDecisions.investment[b] ? a : b
      );
      const majorityCompetition = Object.keys(weightedDecisions.competition).reduce((a, b) => 
        weightedDecisions.competition[a] > weightedDecisions.competition[b] ? a : b
      );
      const majorityTransparency = Object.keys(weightedDecisions.transparency).reduce((a, b) => 
        weightedDecisions.transparency[a] > weightedDecisions.transparency[b] ? a : b
      );

      // Áp dụng tác động
      if (majorityInvestment === 'high') {
        room.metrics.finance -= 10;
        room.metrics.efficiency += 15;
      } else if (majorityInvestment === 'low') {
        room.metrics.finance += 5;
        room.metrics.efficiency -= 10;
      } else {
        room.metrics.efficiency += 5;
      }

      if (majorityCompetition === 'free') {
        room.metrics.monopoly -= 20;
        room.metrics.satisfaction += 15;
      } else if (majorityCompetition === 'none') {
        room.metrics.monopoly += 15;
        room.metrics.satisfaction -= 10;
      } else {
        room.metrics.monopoly -= 5;
        room.metrics.satisfaction += 5;
      }

      if (majorityTransparency === 'high') {
        room.metrics.satisfaction += 10;
        room.metrics.efficiency += 5;
      } else if (majorityTransparency === 'low') {
        room.metrics.satisfaction -= 15;
        room.metrics.finance += 10;
      }

      const event = room.events[room.currentRound];
      if (event && event.impact) {
        room.metrics.finance += event.impact.finance || 0;
        room.metrics.satisfaction += event.impact.satisfaction || 0;
        room.metrics.efficiency += event.impact.efficiency || 0;
        room.metrics.monopoly += event.impact.monopoly || 0;
      }

      room.metrics.finance += avgScore * 0.5;
      room.metrics.satisfaction += avgScore * 0.3;
      room.metrics.efficiency += avgScore * 0.4;

      Object.keys(room.metrics).forEach(key => {
        room.metrics[key] = Math.max(0, Math.min(200, room.metrics[key]));
      });

      const analysisMsg = {
        type: 'analysis',
        investment: majorityInvestment,
        competition: majorityCompetition,
        transparency: majorityTransparency,
        timestamp: Date.now()
      };
      room.chatHistory.push(analysisMsg);
      io.to(roomId).emit('newChatMessage', analysisMsg);

      // Kiểm tra mâu thuẫn logic: chỉ khi có ít nhất 2 quyết định khác nhau VÀ chênh lệch trọng số < 30%
      const hasConflict = players.length >= 2 && (
        (Object.values(weightedDecisions.investment).filter(v => v > 0).length > 1 &&
          Math.max(...Object.values(weightedDecisions.investment)) / totalWeight < 0.6) ||
        (Object.values(weightedDecisions.competition).filter(v => v > 0).length > 1 &&
          Math.max(...Object.values(weightedDecisions.competition)) / totalWeight < 0.6) ||
        (Object.values(weightedDecisions.transparency).filter(v => v > 0).length > 1 &&
          Math.max(...Object.values(weightedDecisions.transparency)) / totalWeight < 0.6)
      );

      if (hasConflict) {
        const conflictMsg = {
          type: 'conflict',
          message: 'Phát hiện mâu thuẫn trong quyết định!',
          timestamp: Date.now()
        };
        room.chatHistory.push(conflictMsg);
        io.to(roomId).emit('newChatMessage', conflictMsg);

        setTimeout(() => {
          if (!room.voting) {
            const policy = policyProposals[Math.floor(Math.random() * policyProposals.length)];
            room.voting = {
              type: 'policy',
              policy: policy,
              votes: {},
              initiator: 'system',
              startTime: Date.now(),
              timeout: 60000,
              active: true
            };
            
            const autoVoteMsg = {
              type: 'vote-announce',
              corporation: policy.corporation,
              message: `Hệ thống tạo nghị quyết: ${policy.title}`,
              timestamp: Date.now()
            };
            room.chatHistory.push(autoVoteMsg);
            io.to(roomId).emit('newChatMessage', autoVoteMsg);
            
            const descMsg = {
              type: 'vote-detail',
              policy: policy,
              timestamp: Date.now()
            };
            room.chatHistory.push(descMsg);
            io.to(roomId).emit('newChatMessage', descMsg);
            
            io.to(roomId).emit('policyVoteStarted', { policy, playerCount: players.length });
            saveRooms();
          }
        }, 3000);
      }

      if (room.currentRound >= room.maxRounds) {
        room.status = 'finished';
        let ending;
        const finalScore = (room.metrics.finance + room.metrics.satisfaction + room.metrics.efficiency) / 3;

        if (finalScore >= 120) ending = 'Xuất sắc: Quản lý hiệu quả, cân bằng vai trò nhà nước và thị trường!';
        else if (finalScore >= 90) ending = 'Tốt: Duy trì ổn định nhưng còn tiềm năng cải thiện.';
        else ending = 'Cần cải thiện: Độc quyền và kém hiệu quả ảnh hưởng tiêu cực.';

        room.results = { finalScore: Math.round(finalScore), ending };

        const endMsg = {
          type: 'system',
          message: `Game kết thúc! ${ending}`,
          timestamp: Date.now()
        };
        room.chatHistory.push(endMsg);
        saveRooms();

        io.to(roomId).emit('gameFinished', {
          results: room.results,
          metrics: room.metrics,
          leaderboard: Object.keys(room.players).map(id => ({
            name: room.players[id].name,
            role: room.players[id].role,
            score: room.players[id].score,
          })).sort((a, b) => b.score - a.score),
        });
        io.to(roomId).emit('newChatMessage', endMsg);
      } else {
        room.currentRound++;
        room.decisions = {};

        const nextEvent = economicEvents[Math.floor(Math.random() * economicEvents.length)];
        room.events[room.currentRound] = nextEvent;
        
        const roundMsg = {
          type: 'system',
          message: `Vòng ${room.currentRound} bắt đầu! Điểm vòng trước: ${avgScore}`,
          timestamp: Date.now()
        };
        room.chatHistory.push(roundMsg);
        saveRooms();

        io.to(roomId).emit('nextRound', {
          currentRound: room.currentRound,
          event: nextEvent,
          metrics: room.metrics,
          roundScore: avgScore,
        });
        io.to(roomId).emit('newChatMessage', roundMsg);
      }
    }
  });

  socket.on('disconnect', () => {
    for (const roomId in roomsData) {
      if (roomsData[roomId].players[socket.id]) {
        const playerName = roomsData[roomId].players[socket.id].name;
        delete roomsData[roomId].players[socket.id];
        delete roomsData[roomId].decisions[socket.id];
        
        const leaveMsg = {
          type: 'system',
          message: `${playerName} đã rời phòng`,
          timestamp: Date.now()
        };
        roomsData[roomId].chatHistory.push(leaveMsg);
        saveRooms();

        io.to(roomId).emit('roomData', {
          players: Object.values(roomsData[roomId].players).map(p => p.name),
          metrics: roomsData[roomId].metrics,
        });
        io.to(roomId).emit('newChatMessage', leaveMsg);
      }
    }
    console.log('User disconnected:', socket.id);
  });
});

server.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));