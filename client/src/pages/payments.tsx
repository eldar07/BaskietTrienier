import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { type Payment, type Player } from "@shared/schema";
import PaymentCard from "@/components/payment-card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function Payments() {
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const { data: payments = [], isLoading: paymentsLoading } = useQuery<Payment[]>({
    queryKey: ["/api/payments"],
  });

  const { data: players = [] } = useQuery<Player[]>({
    queryKey: ["/api/players"],
  });

  const filteredPayments = statusFilter === "all" 
    ? payments 
    : payments.filter(p => p.status === statusFilter);

  if (paymentsLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-muted rounded w-48"></div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-muted rounded-lg h-32"></div>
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
          <h2 className="text-2xl font-bold">Оплаты</h2>
          <div className="flex space-x-2">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-[200px]" data-testid="select-payment-status">
                <SelectValue placeholder="Все статусы" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Все статусы</SelectItem>
                <SelectItem value="paid">Оплачено</SelectItem>
                <SelectItem value="pending">Ожидает оплаты</SelectItem>
                <SelectItem value="overdue">Просрочено</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {filteredPayments.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filteredPayments.map(payment => (
              <PaymentCard 
                key={payment.id} 
                payment={payment} 
                players={players}
              />
            ))}
          </div>
        ) : (
          <div className="bg-card rounded-lg p-8 card-shadow text-center">
            <i className="fas fa-credit-card text-4xl text-muted-foreground mb-4"></i>
            <h3 className="text-lg font-semibold mb-2">Платежи не найдены</h3>
            <p className="text-muted-foreground">
              {statusFilter !== "all" 
                ? "Нет платежей с выбранным статусом" 
                : "Добавьте информацию об оплатах игроков"
              }
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
