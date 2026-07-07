/*
 * Engine smoke tests. Compiles the pure game logic (src/logic/engine.ts and
 * its data imports — no React Native code) to plain CommonJS in .testbuild/,
 * runs the assertions below in Node, and cleans up.
 * Run with: npm test
 */
const assert = require('assert');
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const projectRoot = path.join(__dirname, '..');
const buildDir = path.join(projectRoot, '.testbuild');

function compile() {
  execSync(
    'npx tsc src/logic/engine.ts --outDir .testbuild --module commonjs ' +
      '--target es2020 --moduleResolution node --esModuleInterop --skipLibCheck ' +
      '--ignoreConfig --ignoreDeprecations 6.0',
    { cwd: projectRoot, stdio: 'inherit' }
  );
}

let passed = 0;
let failed = 0;
function check(name, fn) {
  try {
    fn();
    passed++;
    console.log(`ok   ${name}`);
  } catch (error) {
    failed++;
    console.error(`FAIL ${name}: ${error.message}`);
  }
}

function run() {
  const engine = require(path.join(buildDir, 'logic', 'engine.js'));
  const bank = require(path.join(buildDir, 'data', 'wordBank.js'));

  /* ---- word bank integrity ---- */
  check('word bank has at least 200 pairs', () => {
    assert.ok(bank.ALL_PAIRS.length >= 200, `only ${bank.ALL_PAIRS.length}`);
  });
  check('pair ids are unique', () => {
    const ids = bank.ALL_PAIRS.map((p) => p.id);
    assert.strictEqual(new Set(ids).size, ids.length);
  });
  check('every pair has 3 languages with 2 distinct non-empty words', () => {
    for (const pair of bank.ALL_PAIRS) {
      for (const lang of ['en', 'es', 'fr']) {
        const [a, b] = pair.words[lang];
        assert.ok(a && b, `${pair.id} ${lang} empty`);
        assert.notStrictEqual(
          engine.normalizeWord(a),
          engine.normalizeWord(b),
          `${pair.id} ${lang}: "${a}" == "${b}"`
        );
      }
    }
  });
  check('all 15 categories have pairs in both difficulties', () => {
    for (const cat of bank.ALL_CATEGORIES) {
      assert.ok(bank.getFilteredPairs([cat], 'easy').length >= 3, `${cat} easy sparse`);
      assert.ok(bank.getFilteredPairs([cat], 'hard').length >= 3, `${cat} hard sparse`);
    }
  });
  check('pickPair avoids used ids and never fails when pool exhausted', () => {
    const pool = bank.getFilteredPairs(['animals'], 'easy');
    const used = pool.slice(0, pool.length - 1).map((p) => p.id);
    const picked = bank.pickPair(['animals'], 'easy', used);
    assert.strictEqual(picked.id, pool[pool.length - 1].id);
    const all = pool.map((p) => p.id);
    assert.ok(bank.pickPair(['animals'], 'easy', all)); // exhausted -> still returns
  });

  /* ---- config validation ---- */
  const config = engine.makeDefaultConfig('Player');
  check('default config is valid', () => {
    assert.deepStrictEqual(engine.validateConfig(config), []);
  });
  check('too few players rejected', () => {
    const c = { ...config, players: config.players.slice(0, 2) };
    assert.ok(engine.validateConfig(c).includes('errPlayerCount'));
  });
  check('empty and duplicate names rejected', () => {
    const c1 = {
      ...config,
      players: config.players.map((p, i) => (i === 0 ? { ...p, name: '  ' } : p)),
    };
    assert.ok(engine.validateConfig(c1).includes('errEmptyName'));
    const c2 = { ...config, players: config.players.map((p) => ({ ...p, name: 'Same' })) };
    assert.ok(engine.validateConfig(c2).includes('errDuplicateName'));
  });
  check('unbalanced roles rejected', () => {
    const c = { ...config, undercoverCount: 2, mrWhiteCount: 2, doubleAgentEnabled: true };
    const errors = engine.validateConfig(c);
    assert.ok(errors.includes('errBalance') || errors.includes('errNeedCivilian'), errors.join());
  });
  check('no categories rejected', () => {
    const c = { ...config, categories: [] };
    assert.ok(engine.validateConfig(c).includes('errNoCategories'));
  });

  /* ---- game start / role dealing ---- */
  check('startGame deals correct role counts and words', () => {
    const big = engine.makeDefaultConfig('Player');
    big.players = engine.resizePlayers(big.players, 10, 'Player');
    big.undercoverCount = 2;
    big.mrWhiteCount = 1;
    big.detectiveEnabled = true;
    big.doubleAgentEnabled = true;
    assert.deepStrictEqual(engine.validateConfig(big), []);
    for (const lang of ['en', 'es', 'fr']) {
      const { players, activePair } = engine.startGame(big, lang, []);
      assert.strictEqual(players.length, 10);
      const byRole = (r) => players.filter((p) => p.role === r);
      assert.strictEqual(byRole('undercover').length, 2);
      assert.strictEqual(byRole('mrWhite').length, 1);
      assert.strictEqual(byRole('detective').length, 1);
      assert.strictEqual(byRole('doubleAgent').length, 1);
      assert.strictEqual(byRole('civilian').length, 5);
      for (const p of players) {
        if (p.role === 'mrWhite') assert.strictEqual(p.word, null);
        else if (p.role === 'undercover') assert.strictEqual(p.word, activePair.undercoverWord);
        else assert.strictEqual(p.word, activePair.civilianWord);
      }
      assert.notStrictEqual(activePair.civilianWord, activePair.undercoverWord);
    }
  });

  check('speaker order: round 1 never starts with Mr. White, covers all alive', () => {
    const big = engine.makeDefaultConfig('Player');
    big.players = engine.resizePlayers(big.players, 8, 'Player');
    big.mrWhiteCount = 2;
    big.undercoverCount = 1;
    const { players } = engine.startGame(big, 'en', []);
    for (let i = 0; i < 50; i++) {
      const order = engine.buildSpeakerOrder(players, 1);
      assert.strictEqual(order.length, 8);
      assert.strictEqual(new Set(order).size, 8);
      const first = players.find((p) => p.id === order[0]);
      assert.notStrictEqual(first.role, 'mrWhite');
    }
  });

  /* ---- voting ---- */
  check('tallyVotes finds majority and ties', () => {
    const majority = engine.tallyVotes([
      { voterId: 'a', targetId: 'x' },
      { voterId: 'b', targetId: 'x' },
      { voterId: 'c', targetId: 'y' },
    ]);
    assert.deepStrictEqual(majority.top, ['x']);
    const tie = engine.tallyVotes([
      { voterId: 'a', targetId: 'x' },
      { voterId: 'b', targetId: 'y' },
    ]);
    assert.strictEqual(tie.top.length, 2);
    const abstained = engine.tallyVotes([{ voterId: 'a', targetId: null }]);
    assert.deepStrictEqual(abstained.top, []);
  });

  check('eligibleVoteTargets excludes self, dead, and safe players', () => {
    const players = [
      { id: 'a', alive: true },
      { id: 'b', alive: true },
      { id: 'c', alive: false },
      { id: 'd', alive: true },
    ];
    const ids = engine.eligibleVoteTargets('a', players, ['d']).map((p) => p.id);
    assert.deepStrictEqual(ids, ['b']);
  });

  /* ---- win conditions ---- */
  const mk = (role, alive) => ({ id: Math.random().toString(), role, alive });
  check('civilians win when all UC and MW are out (double agent alive does not block)', () => {
    const players = [
      mk('civilian', true),
      mk('civilian', true),
      mk('doubleAgent', true),
      mk('undercover', false),
      mk('mrWhite', false),
    ];
    assert.deepStrictEqual(engine.computeWinners(players), ['civilians']);
  });
  check('undercovers win at 2 alive', () => {
    const players = [
      mk('civilian', true),
      mk('undercover', true),
      mk('civilian', false),
      mk('civilian', false),
    ];
    assert.deepStrictEqual(engine.computeWinners(players), ['undercovers']);
  });
  check('joint UC + MW win at 2 alive', () => {
    const players = [
      mk('mrWhite', true),
      mk('undercover', true),
      mk('civilian', false),
      mk('civilian', false),
    ];
    assert.deepStrictEqual(engine.computeWinners(players), ['undercovers', 'mrWhite']);
  });
  check('game continues with 3+ alive and threats remaining', () => {
    const players = [mk('civilian', true), mk('civilian', true), mk('undercover', true)];
    assert.strictEqual(engine.computeWinners(players), null);
  });
  check('winningPlayers maps teams to players (detective with civilians, DA with UCs)', () => {
    const det = mk('detective', true);
    const da = mk('doubleAgent', true);
    const civ = mk('civilian', true);
    const uc = mk('undercover', false);
    const civWinners = engine.winningPlayers([det, da, civ, uc], ['civilians']);
    assert.deepStrictEqual(civWinners.map((p) => p.id).sort(), [det.id, civ.id].sort());
    const ucWinners = engine.winningPlayers([det, da, civ, uc], ['undercovers']);
    assert.deepStrictEqual(ucWinners.map((p) => p.id).sort(), [da.id, uc.id].sort());
  });

  /* ---- Mr. White guess + special roles + clue validation ---- */
  check('guess matching is case/accent/space insensitive', () => {
    assert.ok(engine.checkMrWhiteGuess('  CAFÉ ', 'cafe'));
    assert.ok(engine.checkMrWhiteGuess('maple  syrup', 'Maple Syrup'));
    assert.ok(!engine.checkMrWhiteGuess('', 'cafe'));
    assert.ok(!engine.checkMrWhiteGuess('tea', 'cafe'));
  });
  check('detective answers are correct per role', () => {
    assert.ok(engine.answerDetectiveQuestion({ role: 'doubleAgent' }, 'hadCivilianWord'));
    assert.ok(!engine.answerDetectiveQuestion({ role: 'undercover' }, 'hadCivilianWord'));
    assert.ok(engine.answerDetectiveQuestion({ role: 'undercover' }, 'hadUndercoverWord'));
    assert.ok(engine.answerDetectiveQuestion({ role: 'mrWhite' }, 'hadBlankCard'));
  });
  check('clue validation blocks empty/too long/own word', () => {
    assert.strictEqual(engine.validateClue('  ', 'Shark'), 'errClueEmpty');
    assert.strictEqual(engine.validateClue('x'.repeat(60), 'Shark'), 'errClueTooLong');
    assert.strictEqual(engine.validateClue('big SHARK teeth', 'Shark'), 'errClueIsWord');
    assert.strictEqual(engine.validateClue('ocean', 'Shark'), null);
    assert.strictEqual(engine.validateClue('anything', null), null); // Mr. White
  });
}

try {
  compile();
  run();
} finally {
  fs.rmSync(buildDir, { recursive: true, force: true });
}

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
