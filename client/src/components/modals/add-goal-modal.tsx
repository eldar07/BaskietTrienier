import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { insertPlayerGoalsSchema, type InsertPlayerGoals } from "@shared/schema";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format, addMonths } from "date-fns";
import { ru } from "date-fns/locale";
import { CalendarIcon, Target, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface AddGoalModalProps {
  isOpen: boolean;
  onClose: () => void;
  playerId: string;
  playerName?: string;
}

const metricTypes = [
  { value: "height", label: "Рост" },
  { value: "weight", label: "Вес" },
  { value: "speed", label: "Скорость" },
  { value: "strength", label: "Сила" },
  { value: "shooting_accuracy", label: "Точность броска" },
  { value: "jump_height", label: "Высота прыжка" },
  { value: "other", label: "Другое" },
];

export default function AddGoalModal({ 
  isOpen, 
  onClose, 
  playerId, 
  playerName 
}: AddGoalModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [customMetric, setCustomMetric] = useState(false);

  const form = useForm<InsertPlayerGoals>({
    resolver: zodResolver(insertPlayerGoalsSchema),
    defaultValues: {
      playerId,
      title: "",
      description: "",
      metricType: "",
      targetValue: 0,
      currentValue: 0,
      unit: "",
      deadline: addMonths(new Date(), 3), // 3 месяца по умолчанию
      status: "active",
    },
  });

  const addGoalMutation = useMutation({
    mutationFn: async (data: InsertPlayerGoals) => {
      return await apiRequest("POST", `/api/players/${playerId}/goals`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/players", playerId, "goals"] });
      toast({
        title: "Цель добавлена",
        description: "Новая цель успешно создана",
      });
      form.reset();
      setCustomMetric(false);
      onClose();
    },
    onError: () => {
      toast({
        title: "Ошибка",
        description: "Не удалось создать цель",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertPlayerGoals) => {
    addGoalMutation.mutate({
      ...data,
      playerId,
    });
  };

  const handleMetricTypeChange = (value: string) => {
    setCustomMetric(value === "other");
    
    // Автоматически заполнить единицы измерения
    const units: Record<string, string> = {
      height: "см",
      weight: "кг",
      speed: "сек",
      strength: "кг",
      shooting_accuracy: "%",
      jump_height: "см",
    };
    
    if (units[value]) {
      form.setValue("unit", units[value]);
    } else {
      form.setValue("unit", "");
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]" data-testid="add-goal-modal">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Target className="w-5 h-5" />
            Добавить цель
            {playerName && <span className="text-muted-foreground">- {playerName}</span>}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* Название цели */}
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Название цели</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Например: Улучшить прыжок в высоту"
                      {...field}
                      data-testid="input-goal-title"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Тип метрики */}
            <FormField
              control={form.control}
              name="metricType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Тип показателя</FormLabel>
                  <Select onValueChange={(value) => {
                    field.onChange(value);
                    handleMetricTypeChange(value);
                  }} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-metric-type">
                        <SelectValue placeholder="Выберите тип показателя" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {metricTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Пользовательский тип метрики */}
            {customMetric && (
              <FormField
                control={form.control}
                name="metricType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Укажите свой показатель</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Например: Выносливость"
                        {...field}
                        data-testid="input-custom-metric"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            {/* Текущее и целевое значение */}
            <div className="grid grid-cols-3 gap-3">
              <FormField
                control={form.control}
                name="currentValue"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Текущее</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.1"
                        placeholder="65"
                        {...field}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                        data-testid="input-current-value"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="targetValue"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Цель</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.1"
                        placeholder="70"
                        {...field}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                        data-testid="input-target-value"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="unit"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Единица</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="см"
                        {...field}
                        data-testid="input-unit"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Срок выполнения */}
            <FormField
              control={form.control}
              name="deadline"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Срок достижения</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          className={cn(
                            "w-full pl-3 text-left font-normal",
                            !field.value && "text-muted-foreground"
                          )}
                          data-testid="input-deadline"
                        >
                          {field.value ? (
                            format(field.value, "PPP", { locale: ru })
                          ) : (
                            <span>Выберите дату</span>
                          )}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        disabled={(date) => date < new Date()}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Описание */}
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Описание (необязательно)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Дополнительная информация о цели..."
                      rows={3}
                      {...field}
                      data-testid="input-description"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Кнопки действий */}
            <div className="flex gap-3 pt-4">
              <Button
                type="submit"
                disabled={addGoalMutation.isPending}
                className="flex-1"
                data-testid="button-save-goal"
              >
                {addGoalMutation.isPending ? (
                  <div className="flex items-center gap-2">
                    <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                    Создание...
                  </div>
                ) : (
                  <>
                    <Plus className="w-4 h-4 mr-2" />
                    Создать цель
                  </>
                )}
              </Button>
              <Button 
                type="button" 
                variant="outline" 
                onClick={onClose}
                data-testid="button-cancel-goal"
              >
                Отмена
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}