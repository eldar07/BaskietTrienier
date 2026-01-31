import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { type Group } from "@shared/schema";
import GroupCard from "@/components/group-card";
import AddGroupModal from "@/components/modals/add-group-modal";
import EditGroupModal from "@/components/modals/edit-group-modal";
import { Button } from "@/components/ui/button";

export default function Groups() {
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [editingGroup, setEditingGroup] = useState<Group | null>(null);

  const { data: groups = [], isLoading } = useQuery<Group[]>({
    queryKey: ["/api/groups"],
  });

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-muted rounded w-48"></div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-muted rounded-lg h-48"></div>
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
          <h2 className="text-2xl font-bold">Группы</h2>
          <Button 
            onClick={() => setShowCreateGroup(true)}
            className="btn-primary text-primary-foreground"
            data-testid="button-create-group-page"
          >
            <i className="fas fa-plus mr-2"></i>Создать группу
          </Button>
        </div>

        {groups.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {groups.map(group => (
              <GroupCard 
                key={group.id} 
                group={group} 
                onEdit={() => setEditingGroup(group)}
              />
            ))}
          </div>
        ) : (
          <div className="bg-card rounded-lg p-8 card-shadow text-center">
            <i className="fas fa-layer-group text-4xl text-muted-foreground mb-4"></i>
            <h3 className="text-lg font-semibold mb-2">Группы не найдены</h3>
            <p className="text-muted-foreground mb-4">
              Создайте первую группу для ваших игроков
            </p>
            <Button 
              onClick={() => setShowCreateGroup(true)}
              className="btn-primary text-primary-foreground"
              data-testid="button-create-first-group"
            >
              <i className="fas fa-plus mr-2"></i>Создать группу
            </Button>
          </div>
        )}
      </div>

      <AddGroupModal 
        isOpen={showCreateGroup} 
        onClose={() => setShowCreateGroup(false)} 
      />
      
      <EditGroupModal 
        isOpen={!!editingGroup} 
        onClose={() => setEditingGroup(null)} 
        group={editingGroup}
      />
    </div>
  );
}
