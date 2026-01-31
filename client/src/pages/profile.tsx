import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { 
  User, 
  Calendar, 
  Trophy, 
  Target, 
  Users, 
  Clock,
  Edit3,
  Save,
  X
} from "lucide-react";

interface CoachProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  experience: number;
  specialization: string;
  bio: string;
  certifications: string[];
  achievements: string[];
}

export default function Profile() {
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [editedProfile, setEditedProfile] = useState<Partial<CoachProfile>>({});

  // Загрузка статистики
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/stats"],
  });

  const { data: groups } = useQuery({
    queryKey: ["/api/groups"],
  });

  const { data: players } = useQuery({
    queryKey: ["/api/players"],
  });

  const { data: trainings } = useQuery({
    queryKey: ["/api/trainings"],
  });

  // Профиль тренера Тамирлан Эльдарович Беккиев
  const coachProfile: CoachProfile = {
    id: "1",
    name: "Тамирлан Беккиев",
    email: "bekkiev92@mail.ru",
    phone: "+7 (928) 567-89-10",
    experience: 15,
    specialization: "Баскетбол, индивидуальная техника, работа с молодежью",
    bio: "Профессиональный баскетболист и тренер из Нальчика (Кабардино-Балкария) с 15-летним опытом. В прошлом игрок команд 'Автодор' (Саратов) и 'Рязань', бронзовый призер Суперлиги. Начал заниматься баскетболом в 14 лет под руководством заслуженного тренера России Риммы Кумыковой. До баскетбола 7 лет играл в футбол. Специализируется на индивидуальной технической подготовке и работе с молодыми игроками.",
    certifications: ["Тренер по баскетболу", "Мастер спорта по баскетболу", "Специалист по спортивной подготовке"],
    achievements: ["Бронзовый призер Суперлиги с командой 'Рязань'", "Игрок профессиональных команд ВТБ", "Воспитанник школы заслуженного тренера России", "Опыт игры на профессиональном уровне более 10 лет"]
  };

  const updateProfileMutation = useMutation({
    mutationFn: async (data: Partial<CoachProfile>) => {
      // В будущем заменить на реальный API
      await new Promise(resolve => setTimeout(resolve, 1000));
      return data;
    },
    onSuccess: () => {
      toast({
        title: "Профиль обновлен",
        description: "Ваши данные успешно сохранены",
      });
      setIsEditing(false);
      setEditedProfile({});
    },
    onError: () => {
      toast({
        title: "Ошибка",
        description: "Не удалось обновить профиль",
        variant: "destructive",
      });
    },
  });

  const handleSave = () => {
    updateProfileMutation.mutate(editedProfile);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditedProfile({});
  };

  const currentProfile = { ...coachProfile, ...editedProfile };

  // Расчет статистики
  const totalTrainings = trainings?.length || 0;
  const activeGroups = groups?.length || 0;
  const totalPlayers = players?.length || 0;
  
  const thisMonth = new Date();
  thisMonth.setDate(1);
  const thisMonthTrainings = trainings?.filter((t: any) => 
    new Date(t.date) >= thisMonth
  ).length || 0;

  if (statsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6 space-y-6" data-testid="profile-page">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Профиль тренера
        </h1>
        {!isEditing ? (
          <Button 
            onClick={() => setIsEditing(true)}
            variant="outline"
            data-testid="button-edit-profile"
          >
            <Edit3 className="w-4 h-4 mr-2" />
            Редактировать
          </Button>
        ) : (
          <div className="flex gap-2">
            <Button 
              onClick={handleSave}
              disabled={updateProfileMutation.isPending}
              data-testid="button-save-profile"
            >
              <Save className="w-4 h-4 mr-2" />
              Сохранить
            </Button>
            <Button 
              onClick={handleCancel}
              variant="outline"
              data-testid="button-cancel-edit"
            >
              <X className="w-4 h-4 mr-2" />
              Отмена
            </Button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Основная информация */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5" />
                Личная информация
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Имя</Label>
                  {isEditing ? (
                    <Input
                      id="name"
                      value={currentProfile.name}
                      onChange={(e) => setEditedProfile(prev => ({ ...prev, name: e.target.value }))}
                      data-testid="input-coach-name"
                    />
                  ) : (
                    <p className="text-sm font-medium mt-1" data-testid="text-coach-name">
                      {currentProfile.name}
                    </p>
                  )}
                </div>
                <div>
                  <Label htmlFor="email">Email</Label>
                  {isEditing ? (
                    <Input
                      id="email"
                      type="email"
                      value={currentProfile.email}
                      onChange={(e) => setEditedProfile(prev => ({ ...prev, email: e.target.value }))}
                      data-testid="input-coach-email"
                    />
                  ) : (
                    <p className="text-sm font-medium mt-1" data-testid="text-coach-email">
                      {currentProfile.email}
                    </p>
                  )}
                </div>
                <div>
                  <Label htmlFor="phone">Телефон</Label>
                  {isEditing ? (
                    <Input
                      id="phone"
                      value={currentProfile.phone}
                      onChange={(e) => setEditedProfile(prev => ({ ...prev, phone: e.target.value }))}
                      data-testid="input-coach-phone"
                    />
                  ) : (
                    <p className="text-sm font-medium mt-1" data-testid="text-coach-phone">
                      {currentProfile.phone}
                    </p>
                  )}
                </div>
                <div>
                  <Label htmlFor="experience">Опыт (лет)</Label>
                  {isEditing ? (
                    <Input
                      id="experience"
                      type="number"
                      value={currentProfile.experience}
                      onChange={(e) => setEditedProfile(prev => ({ ...prev, experience: Number(e.target.value) }))}
                      data-testid="input-coach-experience"
                    />
                  ) : (
                    <p className="text-sm font-medium mt-1" data-testid="text-coach-experience">
                      {currentProfile.experience} лет
                    </p>
                  )}
                </div>
              </div>

              <div>
                <Label htmlFor="specialization">Специализация</Label>
                {isEditing ? (
                  <Input
                    id="specialization"
                    value={currentProfile.specialization}
                    onChange={(e) => setEditedProfile(prev => ({ ...prev, specialization: e.target.value }))}
                    data-testid="input-coach-specialization"
                  />
                ) : (
                  <p className="text-sm font-medium mt-1" data-testid="text-coach-specialization">
                    {currentProfile.specialization}
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="bio">О себе</Label>
                {isEditing ? (
                  <Textarea
                    id="bio"
                    value={currentProfile.bio}
                    onChange={(e) => setEditedProfile(prev => ({ ...prev, bio: e.target.value }))}
                    rows={3}
                    data-testid="input-coach-bio"
                  />
                ) : (
                  <p className="text-sm mt-1 text-gray-600 dark:text-gray-300" data-testid="text-coach-bio">
                    {currentProfile.bio}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Сертификаты и достижения */}
          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="w-5 h-5" />
                Квалификация и достижения
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Сертификаты</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {currentProfile.certifications.map((cert, index) => (
                    <Badge key={index} variant="secondary" data-testid={`badge-certification-${index}`}>
                      {cert}
                    </Badge>
                  ))}
                </div>
              </div>

              <Separator />

              <div>
                <Label>Достижения</Label>
                <div className="space-y-2 mt-2">
                  {currentProfile.achievements.map((achievement, index) => (
                    <div 
                      key={index} 
                      className="flex items-center gap-2"
                      data-testid={`achievement-${index}`}
                    >
                      <Trophy className="w-4 h-4 text-yellow-500" />
                      <span className="text-sm">{achievement}</span>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Статистика */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5" />
                Статистика работы
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <Users className="w-6 h-6 text-blue-600 mx-auto mb-1" />
                  <p className="text-2xl font-bold text-blue-600" data-testid="stat-total-players">
                    {totalPlayers}
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Игроков</p>
                </div>
                <div className="text-center p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <Target className="w-6 h-6 text-green-600 mx-auto mb-1" />
                  <p className="text-2xl font-bold text-green-600" data-testid="stat-active-groups">
                    {activeGroups}
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Групп</p>
                </div>
                <div className="text-center p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                  <Calendar className="w-6 h-6 text-purple-600 mx-auto mb-1" />
                  <p className="text-2xl font-bold text-purple-600" data-testid="stat-total-trainings">
                    {totalTrainings}
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Всего тренировок</p>
                </div>
                <div className="text-center p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                  <Clock className="w-6 h-6 text-orange-600 mx-auto mb-1" />
                  <p className="text-2xl font-bold text-orange-600" data-testid="stat-month-trainings">
                    {thisMonthTrainings}
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">В этом месяце</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Быстрые действия</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-start" data-testid="button-view-schedule">
                <Calendar className="w-4 h-4 mr-2" />
                Посмотреть расписание
              </Button>
              <Button variant="outline" className="w-full justify-start" data-testid="button-view-reports">
                <Target className="w-4 h-4 mr-2" />
                Отчеты и статистика
              </Button>
              <Button variant="outline" className="w-full justify-start" data-testid="button-settings">
                <User className="w-4 h-4 mr-2" />
                Настройки профиля
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}