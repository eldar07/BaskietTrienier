import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertGroupSchema, type InsertGroup, type Group } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useEffect } from "react";

interface EditGroupModalProps {
  isOpen: boolean;
  onClose: () => void;
  group: Group | null;
}

export default function EditGroupModal({ isOpen, onClose, group }: EditGroupModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<InsertGroup>({
    resolver: zodResolver(insertGroupSchema),
    defaultValues: {
      name: "",
      ageRange: "",
      schedule: "",
      description: "",
    },
  });

  // Заполняем форму данными группы при открытии
  useEffect(() => {
    if (group && isOpen) {
      form.reset({
        name: group.name,
        ageRange: group.ageRange,
        schedule: group.schedule || "",
        description: group.description || "",
      });
    }
  }, [group, isOpen, form]);

  const updateGroupMutation = useMutation({
    mutationFn: async (data: InsertGroup) => {
      if (!group) throw new Error("No group selected");
      return await apiRequest("PUT", `/api/groups/${group.id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/groups"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      toast({
        title: "Группа обновлена",
        description: "Группа успешно обновлена",
      });
      onClose();
    },
    onError: () => {
      toast({
        title: "Ошибка",
        description: "Не удалось обновить группу",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertGroup) => {
    updateGroupMutation.mutate(data);
  };

  const handleClose = () => {
    form.reset();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="w-full max-w-md" data-testid="modal-edit-group">
        <DialogHeader>
          <DialogTitle>Редактировать группу</DialogTitle>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Название группы</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Например: Юниоры" 
                      {...field} 
                      data-testid="input-edit-group-name"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="ageRange"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Возрастная категория</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Например: 12-14 лет" 
                      {...field} 
                      data-testid="input-edit-group-age-range"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="schedule"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Расписание</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Например: Пн, Ср, Пт 16:00" 
                      {...field} 
                      data-testid="input-edit-group-schedule"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Описание (необязательно)</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Дополнительная информация о группе" 
                      {...field} 
                      value={field.value || ""}
                      data-testid="textarea-edit-group-description"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div className="flex space-x-3 pt-4">
              <Button 
                type="button" 
                variant="secondary" 
                className="flex-1" 
                onClick={handleClose}
                data-testid="button-cancel-edit-group"
              >
                Отмена
              </Button>
              <Button 
                type="submit" 
                className="flex-1 btn-primary text-primary-foreground"
                disabled={updateGroupMutation.isPending}
                data-testid="button-submit-edit-group"
              >
                {updateGroupMutation.isPending ? "Сохранение..." : "Сохранить"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}