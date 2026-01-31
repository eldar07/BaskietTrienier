import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { type Player, type Group, type Attendance } from "@shared/schema";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function Attendance() {
  const [selectedGroup, setSelectedGroup] = useState<string>("all");

  const { data: players = [], isLoading: playersLoading } = useQuery<Player[]>({
    queryKey: ["/api/players"],
  });

  const { data: groups = [] } = useQuery<Group[]>({
    queryKey: ["/api/groups"],
  });

  const filteredPlayers = selectedGroup === "all" 
    ? players 
    : players.filter(p => p.groupId === selectedGroup);

  const getGroupName = (groupId: string | null) => {
    if (!groupId) return "Без группы";
    const group = groups.find(g => g.id === groupId);
    return group?.name || "Неизвестная группа";
  };

  if (playersLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-muted rounded w-48"></div>
          <div className="bg-muted rounded-lg h-96"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-20 lg:pb-6">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <h2 className="text-2xl font-bold">Посещаемость</h2>
          <Select value={selectedGroup} onValueChange={setSelectedGroup}>
            <SelectTrigger className="w-full sm:w-[200px]" data-testid="select-group-attendance">
              <SelectValue placeholder="Все группы" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Все группы</SelectItem>
              {groups.map(group => (
                <SelectItem key={group.id} value={group.id}>
                  {group.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {filteredPlayers.length > 0 ? (
          <div className="bg-card rounded-lg card-shadow overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Игрок</th>
                    <th className="px-4 py-3 text-center text-sm font-medium text-muted-foreground">Пн</th>
                    <th className="px-4 py-3 text-center text-sm font-medium text-muted-foreground">Ср</th>
                    <th className="px-4 py-3 text-center text-sm font-medium text-muted-foreground">Пт</th>
                    <th className="px-4 py-3 text-center text-sm font-medium text-muted-foreground">%</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPlayers.map(player => {
                    const initials = player.name.split(' ').map(n => n[0]).join('').slice(0, 2);
                    // Mock attendance for display - in real app would query actual attendance data
                    const mockAttendance = Math.floor(Math.random() * 20) + 80;
                    
                    return (
                      <tr key={player.id} className="border-b border-border" data-testid={`attendance-row-${player.id}`}>
                        <td className="px-4 py-3">
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                              <span className="text-primary-foreground text-xs font-medium">{initials}</span>
                            </div>
                            <div>
                              <span className="font-medium">{player.name}</span>
                              <p className="text-xs text-muted-foreground">{getGroupName(player.groupId)}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <i className="fas fa-check-circle text-green-500"></i>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <i className="fas fa-times-circle text-red-500"></i>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <i className="fas fa-check-circle text-green-500"></i>
                        </td>
                        <td className="px-4 py-3 text-center font-medium">{mockAttendance}%</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="bg-card rounded-lg p-8 card-shadow text-center">
            <i className="fas fa-clipboard-list text-4xl text-muted-foreground mb-4"></i>
            <h3 className="text-lg font-semibold mb-2">Нет данных о посещаемости</h3>
            <p className="text-muted-foreground">
              {selectedGroup !== "all" 
                ? "В выбранной группе нет игроков" 
                : "Добавьте игроков для отслеживания посещаемости"
              }
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
