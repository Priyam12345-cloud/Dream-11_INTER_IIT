import { Role } from '../types/cricket';

// Seeded random for consistent results
let seed = 54321;
function seededRandom() {
  const x = Math.sin(seed++) * 10000;
  return x - Math.floor(x);
}

// Mock credits calculation - in production, compute from historical data
export function calculateCredits(
  playerId: string,
  role: Role,
  historicalMatches: number = 12
): number {
  // Use player_id to generate consistent credits for same player
  seed = playerId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  
  // Mock implementation
  // In production: compute composite score from last 10 matches
  // composite_score = 0.7 * mean_fp + 0.3 * (mean_fp - std_fp)
  // Then map to percentile bands
  
  const roleMedianCredits: Record<Role, number> = {
    WK: 8.5,
    BAT: 8.0,
    AR: 7.8,
    BOWL: 7.5,
  };
  
  if (historicalMatches < 10) {
    // Newcomer: role median ± 0.5
    const median = roleMedianCredits[role];
    const variance = (seededRandom() - 0.5) * 1.0; // -0.5 to +0.5
    return Math.max(4.0, Math.min(11.0, Number((median + variance).toFixed(2))));
  }
  
  // Simulate percentile-based assignment
  const percentile = seededRandom() * 100;
  const median = roleMedianCredits[role];
  
  let credits: number;
  if (percentile >= 90) {
    // Top 10%: 10.5 - 11.0
    credits = 10.5 + (percentile - 90) / 10 * 0.5;
  } else if (percentile >= 70) {
    // Next 20%: 9.0 - 10.0
    credits = 9.0 + (percentile - 70) / 20 * 1.0;
  } else if (percentile >= 30) {
    // Middle 40%: 7.0 - 8.5
    credits = 7.0 + (percentile - 30) / 40 * 1.5;
  } else {
    // Bottom 30%: 4.0 - 6.5
    credits = 4.0 + percentile / 30 * 2.5;
  }
  
  return Math.max(4.0, Math.min(11.0, Number(credits.toFixed(2))));
}

// Comprehensive player role database for common IPL players
const KNOWN_PLAYER_ROLES: Record<string, Role> = {
  // Wicket-keepers
  'ms dhoni': 'WK',
  'ishan kishan': 'WK',
  'kl rahul': 'WK',
  'rishabh pant': 'WK',
  'quinton de kock': 'WK',
  'jos buttler': 'WK',
  'jc buttler': 'WK',
  'sanju samson': 'WK',
  'dinesh karthik': 'WK',
  'pa patel': 'WK',
  'wriddhiman saha': 'WK',
  'parthiv patel': 'WK',
  
  // All-rounders
  'hardik pandya': 'AR',
  'hh pandya': 'AR',
  'kh pandya': 'AR',
  'krunal pandya': 'AR',
  'ravindra jadeja': 'AR',
  'shivam dube': 'AR',
  'ben stokes': 'AR',
  'ba stokes': 'AR',
  'kieron pollard': 'AR',
  'ka pollard': 'AR',
  'andre russell': 'AR',
  'ravichandran ashwin': 'AR',
  'axar patel': 'AR',
  'washington sundar': 'AR',
  'moeen ali': 'AR',
  'marcus stoinis': 'AR',
  'glenn maxwell': 'AR',
  'mitchell marsh': 'AR',
  'r bhatia': 'AR',
  
  // Bowlers
  'jasprit bumrah': 'BOWL',
  'jj bumrah': 'BOWL',
  'yuzvendra chahal': 'BOWL',
  'rashid khan': 'BOWL',
  'kagiso rabada': 'BOWL',
  'trent boult': 'BOWL',
  'mohammed shami': 'BOWL',
  'bhuvneshwar kumar': 'BOWL',
  'deepak chahar': 'BOWL',
  'dl chahar': 'BOWL',
  'shardul thakur': 'BOWL',
  'harshal patel': 'BOWL',
  'varun chakravarthy': 'BOWL',
  'kuldeep yadav': 'BOWL',
  'piyush chawla': 'BOWL',
  'jason behrendorff': 'BOWL',
  'matheesha pathirana': 'BOWL',
  'maheesh theekshana': 'BOWL',
  'tushar deshpande': 'BOWL',
  'kumar kartikeya': 'BOWL',
  'akash madhwal': 'BOWL',
  'tim southee': 'BOWL',
  'tg southee': 'BOWL',
  'mitchell mcclenaghan': 'BOWL',
  'mj mcclenaghan': 'BOWL',
  'adam zampa': 'BOWL',
  'a zampa': 'BOWL',
  'ashok dinda': 'BOWL',
  'ab dinda': 'BOWL',
  'imran tahir': 'BOWL',
  
  // Pure batters
  'rohit sharma': 'BAT',
  'rg sharma': 'BAT',
  'virat kohli': 'BAT',
  'david warner': 'BAT',
  'ab de villiers': 'BAT',
  'suryakumar yadav': 'BAT',
  'tilak varma': 'BAT',
  'tim david': 'BAT',
  'ruturaj gaikwad': 'BAT',
  'devon conway': 'BAT',
  'ajinkya rahane': 'BAT',
  'am rahane': 'BAT',
  'ambati rayudu': 'BAT',
  'at rayudu': 'BAT',
  'shikhar dhawan': 'BAT',
  'prithvi shaw': 'BAT',
  'steve smith': 'BAT',
  'spd smith': 'BAT',
  'kane williamson': 'BAT',
  'faf du plessis': 'BAT',
  'mayank agarwal': 'BAT',
  'ma agarwal': 'BAT',
  'nitish rana': 'BAT',
  'n rana': 'BAT',
  'manoj tiwary': 'BAT',
  'mk tiwary': 'BAT',
};

// Detect role based on player name patterns and ID
export function detectPlayerRole(name: string, playerId: string): Role {
  const nameLower = name.toLowerCase();
  
  // Use player ID prefix as the most reliable source (for demo/test data)
  if (playerId.startsWith('player-wk-')) return 'WK';
  if (playerId.startsWith('player-ar-')) return 'AR';
  if (playerId.startsWith('player-bowl-')) return 'BOWL';
  if (playerId.startsWith('player-bat-')) return 'BAT';

  // Check known players database
  if (KNOWN_PLAYER_ROLES[nameLower]) {
    return KNOWN_PLAYER_ROLES[nameLower];
  }
  
  // Pattern-based detection for wicket-keepers
  if (nameLower.includes('kishan') || nameLower.includes('dhoni') || 
      nameLower.includes('pant') || nameLower.includes('de kock') ||
      nameLower.includes('buttler') || nameLower.includes('samson') ||
      nameLower.includes('karthik') || nameLower.includes('keeper')) {
    return 'WK';
  }
  
  // Pattern-based detection for all-rounders
  if (nameLower.includes('pandya') || nameLower.includes('jadeja') || 
      nameLower.includes('dube') || nameLower.includes('stokes') ||
      nameLower.includes('pollard') || nameLower.includes('russell') ||
      nameLower.includes('ashwin') || nameLower.includes('axar')) {
    return 'AR';
  }
  
  // Pattern-based detection for bowlers
  if (nameLower.includes('bumrah') || nameLower.includes('chahar') || 
      nameLower.includes('chawla') || nameLower.includes('behrendorff') || 
      nameLower.includes('pathirana') || nameLower.includes('chahal') ||
      nameLower.includes('rashid') || nameLower.includes('shami') ||
      nameLower.includes('boult') || nameLower.includes('rabada') ||
      nameLower.includes('kuldeep') || nameLower.includes('yuzvendra') ||
      nameLower.includes('southee') || nameLower.includes('mcclenaghan') ||
      nameLower.includes('zampa') || nameLower.includes('dinda') ||
      nameLower.includes('tahir') || nameLower.includes('theekshana')) {
    return 'BOWL';
  }
  
  // Default to batter if no other role is detected
  return 'BAT';
}
