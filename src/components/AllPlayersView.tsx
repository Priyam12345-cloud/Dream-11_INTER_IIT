import { Player } from '../types/cricket';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { TrendingUp, CheckCircle2 } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';

interface AllPlayersViewProps {
  allPlayers: Player[];
  selectedPlayerIds: Set<string>;
  teams: string[];
}

export function AllPlayersView({ allPlayers, selectedPlayerIds, teams }: AllPlayersViewProps) {
  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'WK': return 'bg-blue-500';
      case 'BAT': return 'bg-green-500';
      case 'AR': return 'bg-purple-500';
      case 'BOWL': return 'bg-orange-500';
      default: return 'bg-gray-500';
    }
  };

  const getTeamPlayers = (team: string) => {
    return allPlayers
      .filter(p => p.team === team)
      .sort((a, b) => b.predicted_fp - a.predicted_fp);
  };

  const renderPlayerTable = (players: Player[]) => (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-12"></TableHead>
          <TableHead>Player</TableHead>
          <TableHead>Role</TableHead>
          <TableHead className="text-right">Predicted FP</TableHead>
          <TableHead className="text-right">Credits</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {players.map((player) => {
          const isSelected = selectedPlayerIds.has(player.player_id);
          return (
            <TableRow 
              key={player.player_id}
              className={isSelected ? 'bg-primary/5' : ''}
            >
              <TableCell>
                {isSelected && (
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                )}
              </TableCell>
              <TableCell>{player.name}</TableCell>
              <TableCell>
                <Badge className={`${getRoleBadgeColor(player.role)} text-white`}>
                  {player.role}
                </Badge>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-1">
                  <TrendingUp className="w-4 h-4 text-green-500" />
                  <span className="font-mono">{player.predicted_fp.toFixed(1)}</span>
                </div>
              </TableCell>
              <TableCell className="text-right font-mono">
                {player.credits.toFixed(2)}
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );

  const getTeamStats = (team: string) => {
    const teamPlayers = allPlayers.filter(p => p.team === team);
    const selectedCount = teamPlayers.filter(p => selectedPlayerIds.has(p.player_id)).length;
    return { total: teamPlayers.length, selected: selectedCount };
  };

  return (
    <Card className="p-6">
      <div className="mb-6">
        <h3>All Squad Players</h3>
        <p className="text-muted-foreground">
          View all {allPlayers.length} players with predictions. Selected players are highlighted.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        {teams.map(team => {
          const stats = getTeamStats(team);
          return (
            <Card key={team} className="p-4 bg-muted/50">
              <div className="flex items-center justify-between">
                <div>
                  <h4>{team}</h4>
                  <p className="text-muted-foreground">
                    {stats.selected} of {stats.total} players selected
                  </p>
                </div>
                <div className="text-right">
                  <Badge variant="outline" className="text-lg">
                    {stats.selected}/{stats.total}
                  </Badge>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <Tabs defaultValue={teams[0]} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          {teams.map(team => (
            <TabsTrigger key={team} value={team}>
              {team}
            </TabsTrigger>
          ))}
        </TabsList>
        {teams.map(team => (
          <TabsContent key={team} value={team} className="mt-4">
            {renderPlayerTable(getTeamPlayers(team))}
          </TabsContent>
        ))}
      </Tabs>
    </Card>
  );
}
