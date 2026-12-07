const users = new Map();
const attempts = [];
module.exports = {

  addUser(user) { users.set(user.id, user); },
  getUserById(id) { return users.get(id); },
  getUserByEmail(email) {
    return [...users.values()].find(u => u.email === email);
  },

  addAttempt(attempt) { attempts.push(attempt); },
  getAttemptsByUser(userId) {
    return attempts.filter(a => a.userId === userId);
  },
  getLeaderboard(subject, difficulty) {
    let list = [...attempts];
    if (subject) list = list.filter(a => a.subject.toLowerCase() === subject.toLowerCase());
    if (difficulty) list = list.filter(a => a.difficulty === difficulty);
    return list.sort((a, b) => b.percentage - a.percentage).slice(0, 20);
  },
};
