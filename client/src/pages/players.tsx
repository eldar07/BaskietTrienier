import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { type Player, type Group } from "@shared/schema";
import PlayerCard from "@/components/player-card";
import AddPlayerModal from "@/components/modals/add-player-modal";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

export default function Players() {
  const [showAddPlayer, setShowAddPlayer] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedGroup, setSelectedGroup] = useState<string>("all");

  const { data: players = [], isLoading: playersLoading } = useQuery<Player[]>({
    queryKey: ["/api/players"],
  });

  const { data: groups = [] } = useQuery<Group[]>({
    queryKey: ["/api/groups"],
  });

  const filteredPlayers = players.filter(player => {
    const matchesSearch = player.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesGroup = selectedGroup === "all" || player.groupId === selectedGroup;
    return matchesSearch && matchesGroup;
  });

  if (playersLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-muted rounded w-48"></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-muted rounded-lg h-48"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-20 lg:pb-6">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <h2 className="text-2xl font-bold">Игроки</h2>
          <Button 
            onClick={() => setShowAddPlayer(true)}
            className="btn-primary text-primary-foreground"
            data-testid="button-add-player-page"
          >
            <i className="fas fa-plus mr-2"></i>Добавить игрока
          </Button>
        </div>

        {/* Search and Filter */}
        <div className="bg-card rounded-lg p-4 card-shadow">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Input
                type="text"
                placeholder="Поиск игроков..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                data-testid="input-search-players"
              />
            </div>
            <Select value={selectedGroup} onValueChange={setSelectedGroup}>
              <SelectTrigger className="w-full sm:w-[200px]" data-testid="select-group-filter">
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
        </div>

        {/* Players Grid */}
        {filteredPlayers.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredPlayers.map(player => (
              <PlayerCard key={player.id} player={player} groups={groups} />
            ))}
          </div>
        ) : (
          <div className="bg-card rounded-lg p-8 card-shadow text-center">
            <i className="fas fa-users text-4xl text-muted-foreground mb-4"></i>
            <h3 className="text-lg font-semibold mb-2">Игроки не найдены</h3>
            <p className="text-muted-foreground mb-4">
              {searchTerm || selectedGroup !== "all" 
                ? "Попробуйте изменить критерии поиска" 
                : "Добавьте первого игрока в свой журнал"
              }
            </p>
            <Button 
              onClick={() => setShowAddPlayer(true)}
              className="btn-primary text-primary-foreground"
              data-testid="button-add-first-player"
            >
              <i className="fas fa-plus mr-2"></i>Добавить игрока
            </Button>
          </div>
        )}
      </div>

      <AddPlayerModal 
        isOpen={showAddPlayer} 
        onClose={() => setShowAddPlayer(false)} 
      />
    </div>
  );
}
