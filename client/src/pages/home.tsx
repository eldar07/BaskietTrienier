import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import AddPlayerModal from "@/components/modals/add-player-modal";
import AddGroupModal from "@/components/modals/add-group-modal";
import AddTrainingModal from "@/components/modals/add-training-modal";
import AttendanceModal from "@/components/modals/attendance-modal";

export default function Home() {
  const [showAddPlayer, setShowAddPlayer] = useState(false);
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [showScheduleTraining, setShowScheduleTraining] = useState(false);
  const [showAttendance, setShowAttendance] = useState(false);

  const { data: stats, isLoading } = useQuery({
    queryKey: ["/api/stats"],
  });

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="animate-pulse space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-muted rounded-lg h-24"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-20 lg:pb-6">
      <div className="space-y-6">
        {/* Statistics Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-card rounded-lg p-4 card-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm">Всего игроков</p>
                <p className="text-2xl font-bold text-foreground" data-testid="stat-total-players">
                  {stats?.totalPlayers || 0}
                </p>
              </div>
              <i className="fas fa-users text-primary text-xl"></i>
            </div>
          </div>
          <div className="bg-card rounded-lg p-4 card-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm">Активных групп</p>
                <p className="text-2xl font-bold text-foreground" data-testid="stat-active-groups">
                  {stats?.activeGroups || 0}
                </p>
              </div>
              <i className="fas fa-layer-group text-primary text-xl"></i>
            </div>
          </div>
          <div className="bg-card rounded-lg p-4 card-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm">На этой неделе</p>
                <p className="text-2xl font-bold text-foreground" data-testid="stat-week-trainings">
                  {stats?.thisWeekTrainings || 0}
                </p>
              </div>
              <i className="fas fa-calendar-week text-primary text-xl"></i>
            </div>
          </div>
          <div className="bg-card rounded-lg p-4 card-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm">Долги по оплате</p>
                <p className="text-2xl font-bold text-destructive" data-testid="stat-unpaid-count">
                  {stats?.unpaidCount || 0}
                </p>
              </div>
              <i className="fas fa-exclamation-triangle text-destructive text-xl"></i>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-card rounded-lg p-6 card-shadow">
          <h2 className="text-lg font-semibold mb-4">Быстрые действия</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <button 
              onClick={() => setShowAddPlayer(true)}
              className="flex flex-col items-center p-4 rounded-lg bg-secondary hover:bg-accent transition-colors"
              data-testid="button-add-player"
            >
              <i className="fas fa-user-plus text-primary text-xl mb-2"></i>
              <span className="text-sm font-medium">Добавить игрока</span>
            </button>
            <button 
              onClick={() => setShowCreateGroup(true)}
              className="flex flex-col items-center p-4 rounded-lg bg-secondary hover:bg-accent transition-colors"
              data-testid="button-create-group"
            >
              <i className="fas fa-plus-circle text-primary text-xl mb-2"></i>
              <span className="text-sm font-medium">Создать группу</span>
            </button>
            <button 
              onClick={() => setShowScheduleTraining(true)}
              className="flex flex-col items-center p-4 rounded-lg bg-secondary hover:bg-accent transition-colors"
              data-testid="button-schedule-training"
            >
              <i className="fas fa-calendar-plus text-primary text-xl mb-2"></i>
              <span className="text-sm font-medium">Запланировать</span>
            </button>
            <button 
              onClick={() => setShowAttendance(true)}
              className="flex flex-col items-center p-4 rounded-lg bg-secondary hover:bg-accent transition-colors"
              data-testid="button-attendance"
            >
              <i className="fas fa-check-circle text-primary text-xl mb-2"></i>
              <span className="text-sm font-medium">Посещаемость</span>
            </button>
          </div>
        </div>

        {/* Recent Activity Placeholder */}
        <div className="bg-card rounded-lg p-6 card-shadow">
          <h2 className="text-lg font-semibold mb-4">Последняя активность</h2>
          <div className="text-center py-8 text-muted-foreground">
            <i className="fas fa-clock text-4xl mb-4"></i>
            <p>Активность будет отображаться здесь</p>
          </div>
        </div>
      </div>

      {/* Modals */}
      <AddPlayerModal 
        isOpen={showAddPlayer} 
        onClose={() => setShowAddPlayer(false)} 
      />
      <AddGroupModal 
        isOpen={showCreateGroup} 
        onClose={() => setShowCreateGroup(false)} 
      />
      <AddTrainingModal 
        isOpen={showScheduleTraining} 
        onClose={() => setShowScheduleTraining(false)} 
      />
      <AttendanceModal 
        isOpen={showAttendance} 
        onClose={() => setShowAttendance(false)} 
      />
    </div>
  );
}
