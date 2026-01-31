import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { type Training, type Group } from "@shared/schema";
import AddTrainingModal from "@/components/modals/add-training-modal";
import { Button } from "@/components/ui/button";

export default function Schedule() {
  const [showAddTraining, setShowAddTraining] = useState(false);
  const [currentDate] = useState(new Date());

  const { data: trainings = [], isLoading } = useQuery<Training[]>({
    queryKey: ["/api/trainings"],
  });

  const { data: groups = [] } = useQuery<Group[]>({
    queryKey: ["/api/groups"],
  });

  const today = new Date().toISOString().split('T')[0];
  const todayTrainings = trainings.filter(t => t.date === today);

  const getGroupName = (groupId: string) => {
    const group = groups.find(g => g.id === groupId);
    return group?.name || "Неизвестная группа";
  };

  if (isLoading) {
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
          <h2 className="text-2xl font-bold">Расписание</h2>
          <Button 
            onClick={() => setShowAddTraining(true)}
            className="btn-primary text-primary-foreground"
            data-testid="button-add-training-page"
          >
            <i className="fas fa-plus mr-2"></i>Добавить тренировку
          </Button>
        </div>

        {/* Calendar Placeholder */}
        <div className="bg-card rounded-lg p-6 card-shadow">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold">
              {currentDate.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' })}
            </h3>
            <div className="flex space-x-2">
              <button className="p-2 rounded-lg bg-secondary hover:bg-accent transition-colors">
                <i className="fas fa-chevron-left text-muted-foreground"></i>
              </button>
              <button className="p-2 rounded-lg bg-secondary hover:bg-accent transition-colors">
                <i className="fas fa-chevron-right text-muted-foreground"></i>
              </button>
            </div>
          </div>
          
          <div className="text-center py-8 text-muted-foreground">
            <i className="fas fa-calendar text-4xl mb-4"></i>
            <p>Календарь в разработке</p>
          </div>
        </div>

        {/* Today's Schedule */}
        <div className="bg-card rounded-lg p-6 card-shadow">
          <h3 className="text-lg font-semibold mb-4">
            Сегодня, {new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' })}
          </h3>
          
          {todayTrainings.length > 0 ? (
            <div className="space-y-3">
              {todayTrainings.map(training => (
                <div key={training.id} className="flex items-center space-x-4 p-4 rounded-lg bg-muted/50" data-testid={`training-${training.id}`}>
                  <div className="text-center">
                    <p className="text-sm font-medium">{training.time}</p>
                    <p className="text-xs text-muted-foreground">{training.duration} мин</p>
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium">{getGroupName(training.groupId)}</h4>
                    <p className="text-sm text-muted-foreground">{training.description}</p>
                  </div>
                  <div className="flex space-x-2">
                    <Button
                      variant="default"
                      size="sm"
                      className="btn-primary text-primary-foreground"
                      data-testid={`button-mark-attendance-${training.id}`}
                    >
                      Отметить
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <i className="fas fa-calendar-times text-4xl mb-4"></i>
              <p>На сегодня тренировки не запланированы</p>
            </div>
          )}
        </div>
      </div>

      <AddTrainingModal 
        isOpen={showAddTraining} 
        onClose={() => setShowAddTraining(false)} 
      />
    </div>
  );
}
