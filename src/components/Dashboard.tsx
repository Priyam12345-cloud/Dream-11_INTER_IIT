import { useState, useEffect } from 'react';
import { FileUpload } from './FileUpload';
import { TeamDisplay } from './TeamDisplay';
import { AllPlayersView } from './AllPlayersView';
import { MatchSummary } from './MatchSummary';
import { ConstraintsInfo } from './ConstraintsInfo';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { LogOut, Download, RefreshCw, Loader2 } from 'lucide-react';
import { MatchData, Player, PlayerWithAttribution } from '../types/cricket';
import { solveTeamSelection } from '../utils/constraints-solver';
import { predictFantasyPoints, generateAttributions } from '../utils/mock-predictor';
import { calculateCredits, detectPlayerRole } from '../utils/credits-calculator';
import { toast } from 'sonner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';

// Sample match data embedded directly
// Note: the embedded sample includes a richer info object than our lightweight MatchInfo type.
// We cast via `unknown` -> `MatchData` to keep runtime shape but avoid TypeScript excess property errors.
const sampleMatchData = ({
  meta: {
    data_version: "1.0.0",
    created: "2025-04-15",
    revision: 1
  },
  info: {
    balls_per_over: 6,
    city: "Mumbai",
    dates: ["2025-04-15"],
    event: {
      name: "Indian Premier League",
      match_number: 25,
      season: "2024/25"
    },
    gender: "male",
    match_type: "T20",
    match_type_number: 1,
    outcome: {
      winner: "Mumbai Indians",
      by: {
        runs: 15
      }
    },
    overs: 20,
    player_of_match: ["Rohit Sharma"],
    players: {
      "Mumbai Indians": [
        "Rohit Sharma",
        "Ishan Kishan",
        "Suryakumar Yadav",
        "Tilak Varma",
        "Tim David",
        "Hardik Pandya",
        "Jasprit Bumrah",
        "Piyush Chawla",
        "Jason Behrendorff",
        "Kumar Kartikeya",
        "Akash Madhwal"
      ],
      "Chennai Super Kings": [
        "Ruturaj Gaikwad",
        "Devon Conway",
        "Ajinkya Rahane",
        "Ambati Rayudu",
        "MS Dhoni",
        "Ravindra Jadeja",
        "Shivam Dube",
        "Deepak Chahar",
        "Tushar Deshpande",
        "Maheesh Theekshana",
        "Matheesha Pathirana"
      ]
    },
    registry: {
      people: {
        "Rohit Sharma": "player-bat-001",
        "Ishan Kishan": "player-wk-001",
        "Suryakumar Yadav": "player-bat-002",
        "Tilak Varma": "player-bat-003",
        "Tim David": "player-bat-004",
        "Hardik Pandya": "player-ar-001",
        "Jasprit Bumrah": "player-bowl-001",
        "Piyush Chawla": "player-bowl-002",
        "Jason Behrendorff": "player-bowl-003",
        "Kumar Kartikeya": "player-bowl-004",
        "Akash Madhwal": "player-bowl-005",
        "Ruturaj Gaikwad": "player-bat-005",
        "Devon Conway": "player-bat-006",
        "Ajinkya Rahane": "player-bat-007",
        "Ambati Rayudu": "player-bat-008",
        "MS Dhoni": "player-wk-002",
        "Ravindra Jadeja": "player-ar-002",
        "Shivam Dube": "player-ar-003",
        "Deepak Chahar": "player-bowl-006",
        "Tushar Deshpande": "player-bowl-007",
        "Maheesh Theekshana": "player-bowl-008",
        "Matheesha Pathirana": "player-bowl-009"
      }
    },
    season: "2024/25",
    team_type: "club",
    teams: ["Mumbai Indians", "Chennai Super Kings"],
    toss: {
      decision: "bat",
      winner: "Mumbai Indians"
    },
    venue: "Wankhede Stadium"
  },
  innings: []
} as unknown) as MatchData;

interface DashboardProps {
  onLogout: () => void;
}

export function Dashboard({ onLogout }: DashboardProps) {
  const [matchData, setMatchData] = useState<MatchData | null>(null);
  const [selectedXI, setSelectedXI] = useState<any>(null);
  const [playersWithAttribution, setPlayersWithAttribution] = useState<PlayerWithAttribution[]>([]);
  const [allPlayers, setAllPlayers] = useState<Player[]>([]);
  const [processing, setProcessing] = useState(false);

  // Debug logging
  useEffect(() => {
    console.log('=== STATE UPDATE ===');
    console.log('Match Data:', !!matchData);
    console.log('Selected XI:', !!selectedXI);
    console.log('All Players:', allPlayers.length);
    console.log('Processing:', processing);
    console.log('===================');
  }, [matchData, selectedXI, allPlayers, processing]);

  const handleFileUpload = async (file: File) => {
    setProcessing(true);
    try {
      const text = await file.text();
      const data: MatchData = JSON.parse(text);
      
      if (!data.info || !data.info.teams || !data.info.players) {
        throw new Error('Invalid match JSON structure');
      }

      setMatchData(data);
      
      // Process the match data
      const success = processMatchData(data);
      
      if (success) {
        toast.success('Match data loaded successfully!');
      }
    } catch (error) {
      toast.error('Failed to parse JSON file. Please check the format.');
      console.error(error);
    } finally {
      setProcessing(false);
    }
  };

  const processMatchData = (data: MatchData): boolean => {
    try {
      console.log('Processing match data...');
      const { teams, players: squadLists, registry } = data.info;
      console.log('Teams:', teams);
      
      // Extract all players from both squads
      const allPlayersList: Player[] = [];
      
      teams.forEach((team) => {
        const squad = squadLists[team] || [];
        squad.forEach((playerName) => {
          const playerId = registry.people[playerName];
          if (playerId) {
            // Detect role based on name (in production, join with role CSV)
            const role = detectPlayerRole(playerName, playerId);
            
            // Calculate credits
            const credits = calculateCredits(playerId, role);
            
            // Create player object
            const player: Player = {
              player_id: playerId,
              name: playerName,
              team,
              role,
              credits,
              predicted_fp: 0, // Will be set next
            };
            
            // Predict fantasy points
            player.predicted_fp = predictFantasyPoints(player);
            
            allPlayersList.push(player);
          }
        });
      });

      if (allPlayersList.length === 0) {
        toast.error('No players found in match data');
        return false;
      }

      console.log('Total players found:', allPlayersList.length);
      
      // Log role distribution
      const roleBreakdown = allPlayersList.reduce((acc, p) => {
        acc[p.role] = (acc[p.role] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);
      console.log('Role breakdown:', roleBreakdown);
      console.log('Players by role and credits:');
      allPlayersList.forEach(p => {
        console.log(`  ${p.name} (${p.role}) - ${p.credits} credits - ${p.predicted_fp.toFixed(1)} FP`);
      });
      
      setAllPlayers(allPlayersList);

      // Solve for optimal XI
      console.log('Solving for optimal XI...');
      const result = solveTeamSelection(allPlayersList);
      console.log('Solver result:', result.success, result.error);
      
      if (!result.success) {
        toast.error(result.error || 'Failed to generate team');
        return false;
      }

      // Generate attributions for selected players
      const withAttributions: PlayerWithAttribution[] = result.team!.players.map((player) => ({
        ...player,
        attributions: generateAttributions(player),
      }));

      console.log('Setting selected XI with', result.team!.players.length, 'players');
      setSelectedXI(result.team);
      setPlayersWithAttribution(withAttributions);
      console.log('Match data processed successfully!');
      return true;
    } catch (error) {
      console.error('Error processing match data:', error);
      toast.error('Failed to process match data');
      return false;
    }
  };

  const handleExport = () => {
    if (!selectedXI || !matchData) return;

    const exportData = {
      match_info: {
        teams: matchData.info.teams,
        date: matchData.info.dates[0],
        venue: matchData.info.venue,
      },
      recommended_xi: selectedXI.players.map((p: Player) => ({
        player_id: p.player_id,
        name: p.name,
        team: p.team,
        role: p.role,
        credits: p.credits,
        predicted_fp: p.predicted_fp,
      })),
      total_credits: selectedXI.totalCredits,
      total_predicted_fp: selectedXI.totalPredictedFP,
      role_distribution: selectedXI.roleCounts,
      team_split: selectedXI.teamSplit,
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dream11-prediction-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    
    toast.success('Team exported successfully!');
  };

  const handleReset = () => {
    setMatchData(null);
    setSelectedXI(null);
    setPlayersWithAttribution([]);
    setAllPlayers([]);
    setProcessing(false);
    toast.info('Ready for new match upload');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2>Dream11 Team Builder</h2>
              <p className="text-muted-foreground">ML-Powered Fantasy Team Selection</p>
            </div>
            <div className="flex items-center gap-2">
              {selectedXI && (
                <>
                  <Button variant="outline" onClick={handleReset}>
                    <RefreshCw className="w-4 h-4 mr-2" />
                    New Match
                  </Button>
                  <Button variant="outline" onClick={handleExport}>
                    <Download className="w-4 h-4 mr-2" />
                    Export
                  </Button>
                </>
              )}
              <Button variant="outline" onClick={onLogout}>
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Temporary Debug Panel - shows current state */}
        <Card className="mb-4 p-3 bg-yellow-50 border-yellow-300">
          <p className="text-sm">
            <strong>Current State:</strong> {processing ? '⏳ Processing' : selectedXI ? '✅ Results Ready' : '📤 Awaiting Upload'} | 
            Players: {allPlayers.length} | 
            Selected: {selectedXI?.players?.length || 0}
          </p>
        </Card>
        
        {processing ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-12 h-12 animate-spin text-primary mb-4" />
            <h3 className="mb-2">Processing Match Data</h3>
            <p className="text-muted-foreground">
              Analyzing squads and generating predictions...
            </p>
          </div>
        ) : !selectedXI ? (
          <div className="max-w-2xl mx-auto">
            <div className="mb-8 text-center">
              <h3 className="mb-2">Welcome to Dream11 Team Builder</h3>
              <p className="text-muted-foreground">
                Upload a Cricsheet-format match JSON file to get ML-powered team recommendations with explainable AI insights
              </p>
            </div>
            <FileUpload onFileUpload={handleFileUpload} disabled={processing} />
            
            <div className="mt-6 text-center">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground">
                    Or try demo data
                  </span>
                </div>
              </div>
              
              <Button 
                onClick={() => {
                  setProcessing(true);
                  setTimeout(() => {
                    setMatchData(sampleMatchData);
                    const success = processMatchData(sampleMatchData);
                    setProcessing(false);
                    if (success) {
                      toast.success('Demo match loaded successfully!');
                    }
                  }, 1500);
                }}
                variant="outline"
                className="mt-4"
                disabled={processing}
              >
                {processing ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Loading...
                  </>
                ) : (
                  'Load Demo Match (MI vs CSK)'
                )}
              </Button>
            </div>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="p-4">
                <div className="mb-2">
                  <Badge className="bg-blue-500">ML Predictions</Badge>
                </div>
                <h4 className="mb-1">AI-Powered Selection</h4>
                <p className="text-muted-foreground">
                  Machine learning models predict fantasy points using pre-match data and historical performance
                </p>
              </Card>
              <Card className="p-4">
                <div className="mb-2">
                  <Badge className="bg-purple-500">Smart Constraints</Badge>
                </div>
                <h4 className="mb-1">Rule Compliance</h4>
                <p className="text-muted-foreground">
                  Automatically enforces role requirements, budget limits (≤100), and team caps (≤7 players)
                </p>
              </Card>
              <Card className="p-4">
                <div className="mb-2">
                  <Badge className="bg-green-500">Explainable AI</Badge>
                </div>
                <h4 className="mb-1">Attribution Charts</h4>
                <p className="text-muted-foreground">
                  SHAP-style visualizations show why each player was selected with feature importance
                </p>
              </Card>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {matchData && <MatchSummary matchData={matchData} />}
            
            <Tabs defaultValue="selected" className="w-full">
              <TabsList className="grid w-full max-w-2xl mx-auto grid-cols-3 mb-6">
                <TabsTrigger value="selected">Recommended XI</TabsTrigger>
                <TabsTrigger value="all">All Players</TabsTrigger>
                <TabsTrigger value="constraints">Constraints</TabsTrigger>
              </TabsList>
              <TabsContent value="selected">
                <TeamDisplay
                  selectedXI={selectedXI}
                  playersWithAttribution={playersWithAttribution}
                />
              </TabsContent>
              <TabsContent value="all">
                <AllPlayersView
                  allPlayers={allPlayers}
                  selectedPlayerIds={new Set(selectedXI.players.map((p: Player) => p.player_id))}
                  teams={matchData?.info.teams || []}
                />
              </TabsContent>
              <TabsContent value="constraints">
                <ConstraintsInfo
                  totalCredits={selectedXI.totalCredits}
                  roleCounts={selectedXI.roleCounts}
                  teamSplit={selectedXI.teamSplit}
                  teams={matchData?.info.teams || []}
                />
              </TabsContent>
            </Tabs>
          </div>
        )}
      </main>
    </div>
  );
}
