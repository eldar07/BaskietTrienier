import { type Player, type Group } from "@shared/schema";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

interface PlayerCardProps {
  player: Player;
  groups: Group[];
}

export default function PlayerCard({ player, groups }: PlayerCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const deletePlayerMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/players/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/players"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      toast({
        title: "Игрок удален",
        description: "Игрок успешно удален из журнала",
      });
    },
  });

  const handleDelete = () => {
    if (confirm("Вы уверены, что хотите удалить этого игрока?")) {
      deletePlayerMutation.mutate(player.id);
    }
  };

  const initials = player.name.split(' ').map(n => n[0]).join('').slice(0, 2);
  const group = groups.find(g => g.id === player.groupId);
  const groupName = group?.name || "Без группы";
  
  // Mock data for display
  const mockAttendance = Math.floor(Math.random() * 20) + 80;
  const mockPaymentStatus = Math.random() > 0.3 ? "paid" : "pending";

  return (
    <div className="bg-card rounded-lg p-4 card-shadow hover:shadow-lg transition-shadow" data-testid={`player-card-${player.id}`}>
      <div className="flex items-center space-x-3 mb-4">
        <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center">
          <span className="text-primary-foreground font-medium">{initials}</span>
        </div>
        <div>
          <h3 className="font-semibold text-foreground" data-testid={`player-name-${player.id}`}>{player.name}</h3>
          <p className="text-sm text-muted-foreground">{player.age} лет • {groupName}</p>
        </div>
      </div>
      
      <div className="space-y-2 mb-4">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Посещаемость:</span>
          <span className="font-medium text-foreground">{mockAttendance}%</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Оплата:</span>
          <span className={`px-2 py-1 rounded text-xs font-medium text-white ${
            mockPaymentStatus === "paid" ? "status-paid" : "status-pending"
          }`}>
            {mockPaymentStatus === "paid" ? "Оплачено" : "Долг"}
          </span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Телефон:</span>
          <span className="font-medium text-foreground">{player.phone}</span>
        </div>
        {player.email && (
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Email:</span>
            <span className="font-medium text-foreground">{player.email}</span>
          </div>
        )}
      </div>
      
      <div className="flex space-x-2">
        <Button
          variant="secondary"
          size="sm"
          className="flex-1"
          onClick={() => setIsEditing(true)}
          data-testid={`button-edit-player-${player.id}`}
        >
          Редактировать
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={handleDelete}
          disabled={deletePlayerMutation.isPending}
          data-testid={`button-delete-player-${player.id}`}
        >
          <i className="fas fa-trash"></i>
        </Button>
        <Link href={`/players/${player.id}`}>
          <Button
            variant="default"
            size="sm"
            className="bg-primary text-primary-foreground"
            data-testid={`button-view-profile-${player.id}`}
          >
            <i className="fas fa-user"></i>
          </Button>
        </Link>
      </div>
    </div>
  );
}
