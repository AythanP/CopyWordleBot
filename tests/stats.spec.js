import { expect } from "chai";
import { newStats, recordGame, winRate, formatStats } from "../src/game/stats";
import { STATUS } from "../src/game/game";

describe("stats", () => {
  it("starts empty", () => {
    expect(newStats()).to.deep.equal({ played: 0, wins: 0, distribution: [0, 0, 0, 0, 0, 0] });
  });

  it("counts a win and how many guesses it took", () => {
    const stats = recordGame(newStats(), STATUS.WON, 3);
    expect(stats).to.deep.equal({ played: 1, wins: 1, distribution: [0, 0, 1, 0, 0, 0] });
  });

  it("counts a loss as played but not as a win", () => {
    const stats = recordGame(newStats(), STATUS.LOST, 6);
    expect(stats).to.deep.equal({ played: 1, wins: 0, distribution: [0, 0, 0, 0, 0, 0] });
  });

  it("ignores games that are still being played", () => {
    const stats = newStats();
    expect(recordGame(stats, STATUS.PLAYING, 2)).to.equal(stats);
  });

  it("never changes the stats it was given", () => {
    const stats = newStats();
    recordGame(stats, STATUS.WON, 1);
    expect(stats).to.deep.equal(newStats());
  });

  it("rounds the win rate and handles no games", () => {
    expect(winRate(newStats())).to.equal(0);
    let stats = recordGame(newStats(), STATUS.WON, 2);
    stats = recordGame(stats, STATUS.LOST, 6);
    stats = recordGame(stats, STATUS.LOST, 6);
    expect(winRate(stats)).to.equal(33);
  });

  it("tells a new player to start a game", () => {
    expect(formatStats(newStats())).to.equal("📊 No finished games yet. Start one with /techdle.");
    expect(formatStats(undefined)).to.include("No finished games yet");
  });

  it("shows played, wins, win rate, streaks and the guess distribution", () => {
    let stats = newStats();
    for (const n of [2, 3, 3, 3]) stats = recordGame(stats, STATUS.WON, n);
    stats = recordGame(stats, STATUS.LOST, 6);
    const text = formatStats(stats, { current: 0, best: 4 });
    expect(text).to.include("Played: 5 · Wins: 4 · Win rate: 80%");
    expect(text).to.include("🔥 Current streak: 0 · Best streak: 4");
    const bars = text.split("\n").slice(-6);
    expect(bars[0]).to.equal("1  0");
    expect(bars[1]).to.equal(`2 ${"🟩".repeat(3)} 1`);
    expect(bars[2]).to.equal(`3 ${"🟩".repeat(10)} 3`);
  });
});
