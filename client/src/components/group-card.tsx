import { type Group } from "@shared/schema";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { type Player } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface GroupCardProps {
  group: Group;
  onEdit?: () => void;
}

export default function GroupCard({ group, onEdit }: GroupCardProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: players = [] } = useQuery<Player[]>({
    queryKey: ["/api/players", { groupId: group.id }],
    queryFn: () => fetch(`/api/players?groupId=${group.id}`).then(res => res.json()),
  });

  const deleteGroupMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/groups/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/groups"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      toast({
        title: "Группа удалена",
        description: "Группа успешно удалена",
      });
    },
  });

  const handleDelete = () => {
    if (confirm("Вы уверены, что хотите удалить эту группу?")) {
      deleteGroupMutation.mutate(group.id);
    }
  };

  const scheduleData = group.schedule ? JSON.parse(group.schedule) : {};
  const scheduleText = scheduleData.days ? 
    `${scheduleData.days.join(', ')} ${scheduleData.time}` : 
    "Расписание не задано";

  return (
    <div className="bg-card rounded-lg p-6 card-shadow" data-testid={`group-card-${group.id}`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold" data-testid={`group-name-${group.id}`}>{group.name}</h3>
        <div className="flex space-x-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleDelete}
            disabled={deleteGroupMutation.isPending}
            data-testid={`button-delete-group-${group.id}`}
          >
            <i className="fas fa-trash text-muted-foreground"></i>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onEdit}
            data-testid={`button-edit-group-${group.id}`}
          >
            <i className="fas fa-edit text-muted-foreground"></i>
          </Button>
        </div>
      </div>
      
      <div className="space-y-3 mb-4">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Возрастная группа:</span>
          <span className="font-medium">{group.ageRange}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Игроков:</span>
          <span className="font-medium">{players.length}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Расписание:</span>
          <span className="font-medium">{scheduleText}</span>
        </div>
        {group.description && (
          <div className="text-sm">
            <span className="text-muted-foreground">Описание:</span>
            <p className="mt-1 text-foreground">{group.description}</p>
          </div>
        )}
      </div>
      
      <div className="flex space-x-2">
        <Button
          variant="secondary"
          size="sm"
          className="flex-1"
          data-testid={`button-view-players-${group.id}`}
        >
          Игроки
        </Button>
        <Button
          variant="default"
          size="sm"
          className="bg-primary text-primary-foreground"
          data-testid={`button-schedule-training-${group.id}`}
        >
          <i className="fas fa-calendar-plus"></i>
        </Button>
        <Button
          variant="default"
          size="sm"
          className="bg-primary text-primary-foreground"
          data-testid={`button-mark-attendance-${group.id}`}
        >
          <i className="fas fa-check"></i>
        </Button>
      </div>
    </div>
  );
}
