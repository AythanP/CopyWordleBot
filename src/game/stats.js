// Player stats for /stats.
//
// Counts every finished solo game: games played, wins, and how many guesses
// each win took. Stats are saved per server the same way streaks are, so a
// player's stats in one server don't mix with another server.
import { STATUS } from "./game";

export const MAX_GUESSES = 6;
const BAR_WIDTH = 10;

export function newStats() {
  return { played: 0, wins: 0, distribution: Array(MAX_GUESSES).fill(0) };
}

// Adds one finished game. A win also counts how many guesses it took.
// Games still being played don't change anything. Never mutates the stats
// it was given.
export function recordGame(stats = newStats(), status, guessCount) {
  if (status !== STATUS.WON && status !== STATUS.LOST) return stats;

  const distribution = [...stats.distribution];
  if (status === STATUS.WON && guessCount >= 1 && guessCount <= MAX_GUESSES) {
    distribution[guessCount - 1] += 1;
  }
  return {
    played: stats.played + 1,
    wins: stats.wins + (status === STATUS.WON ? 1 : 0),
    distribution,
  };
}

export function winRate(stats = newStats()) {
  return stats.played === 0 ? 0 : Math.round((stats.wins / stats.played) * 100);
}

// One bar per guess count. The longest bar is scaled to BAR_WIDTH blocks.
function distributionLines(distribution) {
  const most = Math.max(...distribution);
  return distribution.map((count, index) => {
    const blocks = most === 0 ? 0 : Math.max(count > 0 ? 1 : 0, Math.round((count / most) * BAR_WIDTH));
    return `${index + 1} ${"🟩".repeat(blocks)} ${count}`;
  });
}

export function formatStats(stats = newStats(), streak = { current: 0, best: 0 }) {
  if (stats.played === 0) {
    return "📊 No finished games yet. Start one with /techdle.";
  }
  return [
    "📊 Your Techdle Stats",
    `Played: ${stats.played} · Wins: ${stats.wins} · Win rate: ${winRate(stats)}%`,
    `🔥 Current streak: ${streak.current} · Best streak: ${streak.best}`,
    "",
    "Guess distribution (wins):",
    ...distributionLines(stats.distribution),
  ].join("\n");
}
