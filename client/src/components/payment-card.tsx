import { type Payment, type Player } from "@shared/schema";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface PaymentCardProps {
  payment: Payment;
  players: Player[];
}

export default function PaymentCard({ payment, players }: PaymentCardProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const markAsPaidMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("PUT", `/api/payments/${payment.id}`, {
        status: "paid",
        paidDate: new Date().toISOString().split('T')[0],
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/payments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      toast({
        title: "Платеж обновлен",
        description: "Платеж отмечен как оплаченный",
      });
    },
  });

  const player = players.find(p => p.id === payment.playerId);
  const playerName = player?.name || "Неизвестный игрок";
  const initials = playerName.split(' ').map(n => n[0]).join('').slice(0, 2);

  const getStatusText = (status: string) => {
    switch (status) {
      case "paid": return "Оплачено";
      case "pending": return "Ожидает";
      case "overdue": return "Просрочено";
      default: return status;
    }
  };

  const getStatusClass = (status: string) => {
    switch (status) {
      case "paid": return "status-paid";
      case "pending": return "status-pending";
      case "overdue": return "bg-red-500";
      default: return "bg-gray-500";
    }
  };

  const isOverdue = payment.status === "overdue" || 
    (payment.status === "pending" && new Date(payment.dueDate) < new Date());

  const daysDifference = Math.floor(
    (new Date().getTime() - new Date(payment.dueDate).getTime()) / (1000 * 60 * 60 * 24)
  );

  return (
    <div className="bg-card rounded-lg p-4 card-shadow" data-testid={`payment-card-${payment.id}`}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
            <span className="text-primary-foreground text-sm font-medium">{initials}</span>
          </div>
          <div>
            <h4 className="font-medium" data-testid={`payment-player-${payment.id}`}>{playerName}</h4>
            <p className="text-sm text-muted-foreground">{payment.subscriptionType}</p>
          </div>
        </div>
        <span className={`px-2 py-1 rounded text-xs font-medium text-white ${getStatusClass(payment.status)}`}>
          {getStatusText(payment.status)}
        </span>
      </div>
      
      <div className="space-y-2 text-sm mb-3">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Сумма:</span>
          <span className="font-medium">{payment.amount} ₽</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Срок оплаты:</span>
          <span className="font-medium">
            {new Date(payment.dueDate).toLocaleDateString('ru-RU')}
          </span>
        </div>
        {payment.paidDate && (
          <div className="flex justify-between">
            <span className="text-muted-foreground">Оплачено:</span>
            <span className="font-medium">
              {new Date(payment.paidDate).toLocaleDateString('ru-RU')}
            </span>
          </div>
        )}
        {isOverdue && payment.status !== "paid" && (
          <div className="flex justify-between">
            <span className="text-muted-foreground">Просрочено на:</span>
            <span className="font-medium text-destructive">{daysDifference} дней</span>
          </div>
        )}
      </div>
      
      {payment.status !== "paid" && (
        <Button
          className="w-full btn-primary text-primary-foreground"
          onClick={() => markAsPaidMutation.mutate()}
          disabled={markAsPaidMutation.isPending}
          data-testid={`button-mark-paid-${payment.id}`}
        >
          Отметить как оплаченный
        </Button>
      )}
    </div>
  );
}
