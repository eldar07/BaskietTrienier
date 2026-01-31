import Sidebar from "./sidebar";
import BottomNav from "./bottom-nav";

export default function Navigation() {
  return (
    <>
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-50 lg:ml-64">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4 lg:hidden">
              <i className="fas fa-basketball-ball text-primary text-xl"></i>
              <h1 className="text-xl font-semibold text-foreground">Журнал тренера</h1>
            </div>
            <div className="flex items-center space-x-4 ml-auto">
              <button className="p-2 rounded-lg bg-secondary hover:bg-accent transition-colors">
                <i className="fas fa-bell text-muted-foreground"></i>
              </button>
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                  <span className="text-primary-foreground text-sm font-medium">ТБ</span>
                </div>
                <span className="hidden sm:inline text-sm font-medium">Тамирлан Беккиев</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <Sidebar />
      <BottomNav />
    </>
  );
}
