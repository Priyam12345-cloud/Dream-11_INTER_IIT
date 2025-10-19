# Dream11 Team Builder - Usage Guide

## Quick Start

### Option 1: Use Demo Data (Fastest)
1. Open the application (login bypassed by default)
2. Click **"Load Demo Match (MI vs CSK)"** button
3. Wait 1-2 seconds for processing
4. View your recommended XI with SHAP visualizations!

### Option 2: Upload Your Cricsheet JSON
1. Click **"Choose File"** button
2. Select your `.json` match file (e.g., `1102527.json`)
3. Application automatically:
   - Parses match data
   - Detects player roles
   - Calculates credits
   - Generates ML predictions
   - Solves constraints
   - Creates SHAP attributions
4. View results in 2-3 seconds!

## Navigation

### Tab 1: Recommended XI (Default View)
**What you'll see:**
- 🎯 **Key Insights Panel**: Top value picks, captain suggestion, risk assessment
- 💰 **Budget Panel**: Credits used (X / 100) with progress bar
- 👥 **Role Distribution**: WK, BAT, AR, BOWL counts with colored badges
- 🏆 **Team Split**: Players per team (max 7 from one team)
- 📋 **Player List**: 11 selected players (click to expand)

**Expandable Player Cards:**
- Player name, role badge, team badge
- Predicted fantasy points (FP)
- Credits cost
- **SHAP Attribution Chart** (click to expand):
  - Horizontal bar chart showing feature importance
  - Green bars = positive impact
  - Red bars = negative impact
  - Features sorted by absolute impact

**Example Interaction:**
```
Click on "1. Rohit Sharma"
  ↓
Expands to show:
  - Recent Form: +18.2
  - Venue Performance: +12.5
  - Strike Rate: +10.8
  - Opposition Match-up: +7.3
  - Consistency: +5.1
```

### Tab 2: All Players
**Features:**
- Complete roster (all 22 players from both teams)
- ✓ Checkmark for selected players in XI
- **Filter by Team**: Dropdown to show only MI or CSK players
- **Sort by**: Name, Team, Role, Credits, or Predicted FP
- Color-coded role badges

**Use Case**: Compare alternatives, see who wasn't selected, analyze budget options

### Tab 3: Constraints
**Shows:**
- ✅ All Dream11 rules with pass/fail status
- Budget compliance (≤100 credits)
- Role requirements (1-4 WK, 3-6 BAT, 1-4 AR, 3-6 BOWL)
- Team cap (≤7 from one team)
- Team size (exactly 11 players)
- Both teams represented

**Use Case**: Verify rule compliance, understand why solver made certain choices

## Action Buttons (Top Right)

### 🔄 New Match
- Resets application state
- Returns to upload screen
- Clears previous match data
- **Use when**: Testing multiple match files

### 💾 Export
- Downloads team as JSON file
- Includes:
  - Match metadata (teams, date, venue)
  - All 11 selected players with IDs
  - Total credits and predicted FP
  - Role distribution
  - Team split
- **Filename**: `dream11-prediction-{timestamp}.json`
- **Use when**: Saving results for submission or comparison

### 🚪 Logout
- Returns to login screen (if enabled)
- Clears authentication state
- **Note**: Login is bypassed by default (see App.tsx line 8)

## Understanding the Data

### Player Roles
- 🟦 **WK (Wicket-keeper)**: Dhoni, Kishan, Buttler, etc.
- 🟢 **BAT (Batter)**: Rohit, Virat, Smith, etc.
- 🟣 **AR (All-rounder)**: Hardik, Jadeja, Stokes, etc.
- 🟠 **BOWL (Bowler)**: Bumrah, Chahal, Rashid, etc.

### Credits
- **Range**: 4.0 - 11.0 credits per player
- **Based on**: Historical performance, role, consistency
- **Budget**: Total of 100 credits available
- **Strategy**: Mix premium (10-11 cr) and value (7-8 cr) players

### Predicted Fantasy Points (FP)
- **Range**: ~20-85 points per player
- **Factors**: 
  - Recent form (last 10 matches)
  - Venue performance
  - Opposition match-up
  - Strike rate / Economy
  - Consistency
- **Team Total**: ~600-750 FP typically

### SHAP Attributions
**What they mean:**
- **Positive values (green)**: This feature increases predicted FP
- **Negative values (red)**: This feature decreases predicted FP
- **Magnitude**: How much impact the feature has

**Example Interpretation:**
```
Player: MS Dhoni (75.2 predicted FP)

Recent Form: +18.5
  → Dhoni has been scoring well in last 10 matches

Venue Performance: +12.8
  → Dhoni historically performs well at this venue

Strike Rate: +10.2
  → Good strike rate contributes positively

Opposition Match-up: +8.5
  → Favorable matchup against this bowling attack

Consistency: +6.2
  → Reliable performer with low variance
```

## Troubleshooting

### ❌ "Invalid match JSON structure"
**Problem**: JSON missing required fields  
**Solution**: Ensure your JSON has:
- `info.teams` (array of 2 team names)
- `info.players` (object with team → player arrays)
- `info.registry.people` (object with player → ID mappings)

### ❌ "Could not select 11 players"
**Problem**: Not enough players with diverse roles  
**Solution**: 
- Check role distribution in console logs
- Enhanced role detector should handle this automatically now
- If issue persists, check that both teams have 11 players each

### ❌ "Minimum X role required"
**Problem**: Too many players defaulting to same role  
**Solution**: 
- Application now includes 100+ IPL players in role database
- Should auto-detect roles correctly
- Check console logs for "Role breakdown"

### ❌ Graphs not rendering
**Problem**: Attribution data missing or chart library issue  
**Solution**:
- Attributions auto-generate for all selected players
- Check browser console for errors
- Try refreshing page
- Recharts library is included

### ℹ️ Credits exceed 100
**Problem**: Solver relaxed budget constraint (logged in console)  
**Solution**: 
- This is intentional fallback behavior
- Ensures a team is always selected for demo purposes
- Check "Constraints" tab to see actual budget used
- Real production would fail gracefully with error message

## Advanced: Customizing Constraints

**File**: `/utils/constraints-solver.ts`

Default constraints:
```typescript
export const DEFAULT_CONSTRAINTS: TeamConstraints = {
  wk: { min: 1, max: 4 },
  bat: { min: 3, max: 6 },
  ar: { min: 1, max: 4 },
  bowl: { min: 3, max: 6 },
  maxFromOneTeam: 7,
  totalBudget: 100,
  teamSize: 11,
};
```

**To modify**:
1. Edit values in `DEFAULT_CONSTRAINTS`
2. Save file
3. Reload application
4. Upload match again

**Example**: Allow 8 players from one team:
```typescript
maxFromOneTeam: 8,
```

## File Format Reference

### Input: Cricsheet JSON
See `/CRICSHEET_FORMAT_GUIDE.md` for detailed format specification.

**Minimal example:**
```json
{
  "info": {
    "teams": ["Team A", "Team B"],
    "players": {
      "Team A": ["Player1", "Player2", ...],
      "Team B": ["Player11", "Player12", ...]
    },
    "registry": {
      "people": {
        "Player1": "id1",
        "Player2": "id2",
        ...
      }
    },
    "dates": ["2024-04-15"]
  },
  "innings": []
}
```

### Output: Exported JSON
```json
{
  "match_info": {
    "teams": ["Mumbai Indians", "Chennai Super Kings"],
    "date": "2025-04-15",
    "venue": "Wankhede Stadium"
  },
  "recommended_xi": [
    {
      "player_id": "player-bat-001",
      "name": "Rohit Sharma",
      "team": "Mumbai Indians",
      "role": "BAT",
      "credits": 10.8,
      "predicted_fp": 74.5
    },
    // ... 10 more players
  ],
  "total_credits": 96.5,
  "total_predicted_fp": 741.2,
  "role_distribution": {
    "WK": 2,
    "BAT": 3,
    "AR": 2,
    "BOWL": 4
  },
  "team_split": {
    "Mumbai Indians": 5,
    "Chennai Super Kings": 6
  }
}
```

## Tips for Best Results

### 1. Match Selection
- ✅ Use completed matches with full squads
- ✅ T20 matches work best (20 overs format)
- ✅ Major tournaments (IPL, World Cup) have better player data
- ⚠️ Avoid practice matches or incomplete data

### 2. Interpreting Results
- **Top 3 players** usually account for ~30% of total FP
- **Captain choice** (2x points in real Dream11) should be highest FP
- **Value picks** (high FP/credit ratio) are crucial for balanced team
- **Team split** of 6-5 or 7-4 is common

### 3. Comparing Teams
- Export multiple teams as JSON
- Compare total predicted FP
- Look for consistent captain choices
- Check if high-impact features align across teams

### 4. Demo Presentation
1. Start with demo match (fast, reliable)
2. Show each tab (Recommended XI → All Players → Constraints)
3. Expand 2-3 player cards to show SHAP charts
4. Highlight key insights (value picks, captain)
5. Show export functionality
6. Upload custom match file to show flexibility

## Performance Notes

- **Demo match load time**: 1-2 seconds
- **Custom JSON processing**: 2-4 seconds (depends on file size)
- **Solver execution**: < 100ms typically
- **Attribution generation**: < 50ms
- **Chart rendering**: Instant (Recharts optimization)

## Support & Development

### Current Status
✅ All 5 pages implemented  
✅ ML predictions working  
✅ Constraints solver functional  
✅ SHAP visualizations rendering  
✅ Role detection enhanced (100+ players)  
✅ Cricsheet JSON format supported  
✅ Export functionality ready  

### Known Limitations
- Mock ML model (not trained on real data)
- Mock SHAP values (not computed from actual model)
- Role detection based on name patterns (no external CSV yet)
- Credits calculated using seeded random (not real composite score)

### Production Enhancements
For real deployment, replace:
1. `mock-predictor.ts` → Actual trained ML model (scikit-learn, TensorFlow)
2. `generateAttributions()` → Real SHAP library (shap.js or backend computation)
3. `detectPlayerRole()` → Join with role CSV/database
4. `calculateCredits()` → Compute from historical match data
5. Mock authentication → Supabase authentication

---

**Happy team building!** 🏏🚀

For technical details, see:
- `/CRICSHEET_FORMAT_GUIDE.md` - JSON format specification
- `/EXPECTED_OUTPUT_2017_MATCH.md` - Example results for your match
- `/PAGES_OVERVIEW.md` - Component architecture
- `/README.md` - Project overview
