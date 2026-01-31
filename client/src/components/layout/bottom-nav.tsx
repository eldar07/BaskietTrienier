import { useLocation, Link } from "wouter";

export default function BottomNav() {
  const [location] = useLocation();

  const isActive = (path: string) => {
    if (path === "/" && location === "/") return true;
    if (path !== "/" && location.startsWith(path)) return true;
    return false;
  };

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border z-50">
      <div className="grid grid-cols-5 h-16">
        <Link href="/">
          <a className={`flex flex-col items-center justify-center space-y-1 transition-colors ${
            isActive("/") ? "text-primary" : "text-muted-foreground hover:text-primary"
          }`} data-testid="mobile-nav-home">
            <i className="fas fa-home text-lg"></i>
            <span className="text-xs font-medium">Главная</span>
          </a>
        </Link>
        <Link href="/players">
          <a className={`flex flex-col items-center justify-center space-y-1 transition-colors ${
            isActive("/players") ? "text-primary" : "text-muted-foreground hover:text-primary"
          }`} data-testid="mobile-nav-players">
            <i className="fas fa-users text-lg"></i>
            <span className="text-xs font-medium">Игроки</span>
          </a>
        </Link>
        <Link href="/groups">
          <a className={`flex flex-col items-center justify-center space-y-1 transition-colors ${
            isActive("/groups") ? "text-primary" : "text-muted-foreground hover:text-primary"
          }`} data-testid="mobile-nav-groups">
            <i className="fas fa-layer-group text-lg"></i>
            <span className="text-xs font-medium">Группы</span>
          </a>
        </Link>
        <Link href="/schedule">
          <a className={`flex flex-col items-center justify-center space-y-1 transition-colors ${
            isActive("/schedule") ? "text-primary" : "text-muted-foreground hover:text-primary"
          }`} data-testid="mobile-nav-schedule">
            <i className="fas fa-calendar text-lg"></i>
            <span className="text-xs font-medium">Расписание</span>
          </a>
        </Link>
        <Link href="/profile">
          <a className={`flex flex-col items-center justify-center space-y-1 transition-colors ${
            isActive("/profile") ? "text-primary" : "text-muted-foreground hover:text-primary"
          }`} data-testid="mobile-nav-profile">
            <i className="fas fa-user text-lg"></i>
            <span className="text-xs font-medium">Профиль</span>
          </a>
        </Link>
      </div>
    </nav>
  );
}
