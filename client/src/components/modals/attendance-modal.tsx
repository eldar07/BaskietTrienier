import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { type Player, type Group, type Training } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";

interface AttendanceModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AttendanceModal({ isOpen, onClose }: AttendanceModalProps) {
  const [selectedTraining, setSelectedTraining] = useState<string>("");
  const [attendanceData, setAttendanceData] = useState<Record<string, boolean>>({});
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: trainings = [] } = useQuery<Training[]>({
    queryKey: ["/api/trainings"],
  });

  const { data: groups = [] } = useQuery<Group[]>({
    queryKey: ["/api/groups"],
  });

  const { data: players = [] } = useQuery<Player[]>({
    queryKey: ["/api/players"],
  });

  const training = trainings.find(t => t.id === selectedTraining);
  const trainingPlayers = training ? players.filter(p => p.groupId === training.groupId) : [];

  useEffect(() => {
    if (trainingPlayers.length > 0) {
      const initialAttendance: Record<string, boolean> = {};
      trainingPlayers.forEach(player => {
        initialAttendance[player.id] = false;
      });
      setAttendanceData(initialAttendance);
    }
  }, [trainingPlayers]);

  const saveAttendanceMutation = useMutation({
    mutationFn: async () => {
      const promises = Object.entries(attendanceData).map(([playerId, present]) =>
        apiRequest("POST", "/api/attendance", {
          playerId,
          trainingId: selectedTraining,
          present,
        })
      );
      await Promise.all(promises);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/attendance"] });
      toast({
        title: "Посещаемость сохранена",
        description: "Данные о посещаемости успешно сохранены",
      });
      onClose();
    },
    onError: () => {
      toast({
        title: "Ошибка",
        description: "Не удалось сохранить данные о посещаемости",
        variant: "destructive",
      });
    },
  });

  const handleAttendanceChange = (playerId: string, present: boolean) => {
    setAttendanceData(prev => ({
      ...prev,
      [playerId]: present,
    }));
  };

  const getGroupName = (groupId: string) => {
    const group = groups.find(g => g.id === groupId);
    return group?.name || "Неизвестная группа";
  };

  const handleSave = () => {
    if (!selectedTraining) return;
    saveAttendanceMutation.mutate();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="w-full max-w-lg" data-testid="modal-attendance">
        <DialogHeader>
          <DialogTitle>Отметить посещаемость</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Выберите тренировку</label>
            <Select value={selectedTraining} onValueChange={setSelectedTraining}>
              <SelectTrigger data-testid="select-training-attendance">
                <SelectValue placeholder="Выберите тренировку" />
              </SelectTrigger>
              <SelectContent>
                {trainings.map(training => (
                  <SelectItem key={training.id} value={training.id}>
                    {getGroupName(training.groupId)} - {training.date} {training.time}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {training && (
            <div className="mb-4 p-3 bg-muted/50 rounded-lg">
              <p className="text-sm text-muted-foreground">Тренировка: {getGroupName(training.groupId)}</p>
              <p className="text-sm text-muted-foreground">
                Дата: {new Date(training.date).toLocaleDateString('ru-RU')}, {training.time}
              </p>
            </div>
          )}

          {trainingPlayers.length > 0 && (
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {trainingPlayers.map(player => {
                const initials = player.name.split(' ').map(n => n[0]).join('').slice(0, 2);
                return (
                  <div 
                    key={player.id} 
                    className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                    data-testid={`attendance-player-${player.id}`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                        <span className="text-primary-foreground text-xs font-medium">{initials}</span>
                      </div>
                      <span className="font-medium">{player.name}</span>
                    </div>
                    <Switch
                      checked={attendanceData[player.id] || false}
                      onCheckedChange={(checked) => handleAttendanceChange(player.id, checked)}
                      data-testid={`switch-attendance-${player.id}`}
                    />
                  </div>
                );
              })}
            </div>
          )}

          <div className="flex space-x-3 pt-4">
            <Button 
              type="button" 
              variant="secondary" 
              className="flex-1" 
              onClick={onClose}
              data-testid="button-cancel-attendance"
            >
              Отмена
            </Button>
            <Button 
              className="flex-1 btn-primary text-primary-foreground"
              onClick={handleSave}
              disabled={saveAttendanceMutation.isPending || !selectedTraining || trainingPlayers.length === 0}
              data-testid="button-save-attendance"
            >
              {saveAttendanceMutation.isPending ? "Сохранение..." : "Сохранить"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
