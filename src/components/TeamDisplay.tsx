import { PlayerWithAttribution, SelectedXI } from '../types/cricket';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Trophy, User, DollarSign, TrendingUp } from 'lucide-react';
import { Progress } from './ui/progress';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from './ui/accordion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { KeyInsights } from './KeyInsights';

interface TeamDisplayProps {
  selectedXI: SelectedXI;
  playersWithAttribution: PlayerWithAttribution[];
}

export function TeamDisplay({ selectedXI, playersWithAttribution }: TeamDisplayProps) {
  const { players, totalCredits, totalPredictedFP, roleCounts, teamSplit } = selectedXI;

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'WK': return 'bg-blue-500';
      case 'BAT': return 'bg-green-500';
      case 'AR': return 'bg-purple-500';
      case 'BOWL': return 'bg-orange-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="space-y-6">
      {/* Key Insights */}
      <KeyInsights selectedXI={selectedXI} />

      {/* Budget & Rules Panel */}
      <Card className="p-6 bg-gradient-to-r from-primary/5 to-primary/10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <DollarSign className="w-5 h-5 text-primary" />
              <h4>Budget</h4>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Credits Used</span>
                <span className="font-mono">{totalCredits.toFixed(2)} / 100</span>
              </div>
              <Progress value={totalCredits} max={100} />
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-2">
              <User className="w-5 h-5 text-primary" />
              <h4>Role Distribution</h4>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(roleCounts).map(([role, count]) => (
                <div key={role} className="flex items-center gap-2">
                  <Badge className={`${getRoleBadgeColor(role)} text-white`}>
                    {role}
                  </Badge>
                  <span className="font-mono">{count}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-2">
              <Trophy className="w-5 h-5 text-primary" />
              <h4>Team Split</h4>
            </div>
            <div className="space-y-1">
              {Object.entries(teamSplit).map(([team, count]) => (
                <div key={team} className="flex justify-between items-center">
                  <span className="text-muted-foreground truncate">{team}</span>
                  <span className="font-mono">{count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* Predicted XI */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3>Recommended XI</h3>
            <p className="text-muted-foreground">
              Total Predicted Points: {totalPredictedFP.toFixed(1)}
            </p>
          </div>
        </div>

        <Accordion type="single" collapsible className="space-y-2">
          {playersWithAttribution.map((player, index) => (
            <AccordionItem
              key={player.player_id}
              value={player.player_id}
              className="border rounded-lg px-4"
            >
              <AccordionTrigger className="hover:no-underline">
                <div className="flex items-center gap-4 flex-1">
                  <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center shrink-0">
                    {index + 1}
                  </div>
                  <div className="flex-1 text-left min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="truncate">{player.name}</span>
                      <Badge className={`${getRoleBadgeColor(player.role)} text-white shrink-0`}>
                        {player.role}
                      </Badge>
                      <Badge variant="outline" className="shrink-0">{player.team}</Badge>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 shrink-0">
                    <div className="text-right">
                      <div className="flex items-center gap-1">
                        <TrendingUp className="w-4 h-4 text-green-500" />
                        <span className="font-mono">{player.predicted_fp.toFixed(1)}</span>
                      </div>
                      <span className="text-muted-foreground">pts</span>
                    </div>
                    <div className="text-right">
                      <div className="font-mono">{player.credits.toFixed(2)}</div>
                      <span className="text-muted-foreground">cr</span>
                    </div>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent className="pt-4">
                <div className="pl-12">
                  <h4 className="mb-3">Feature Attribution (Model Rationale)</h4>
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={player.attributions} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis type="number" />
                      <YAxis dataKey="feature" type="category" width={150} />
                      <Tooltip />
                      <Bar dataKey="impact" radius={[0, 4, 4, 0]}>
                        {player.attributions.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={entry.impact > 0 ? '#10b981' : '#ef4444'}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </div>
  );
}
