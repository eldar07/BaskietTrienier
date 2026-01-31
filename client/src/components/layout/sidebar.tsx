import { useLocation, Link } from "wouter";

export default function Sidebar() {
  const [location] = useLocation();

  const isActive = (path: string) => {
    if (path === "/" && location === "/") return true;
    if (path !== "/" && location.startsWith(path)) return true;
    return false;
  };

  return (
    <nav className="hidden lg:block fixed left-0 top-16 bottom-0 w-64 bg-card border-r border-border z-40">
      <div className="p-6">
        <div className="flex items-center space-x-4 mb-8">
          <i className="fas fa-basketball-ball text-primary text-xl"></i>
          <h1 className="text-xl font-semibold text-foreground">Журнал тренера</h1>
        </div>
        <div className="space-y-2">
          <Link href="/">
            <a className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg font-medium transition-colors ${
              isActive("/")
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-accent hover:text-foreground"
            }`} data-testid="nav-home">
              <i className="fas fa-home"></i>
              <span>Главная</span>
            </a>
          </Link>
          <Link href="/players">
            <a className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg font-medium transition-colors ${
              isActive("/players")
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-accent hover:text-foreground"
            }`} data-testid="nav-players">
              <i className="fas fa-users"></i>
              <span>Игроки</span>
            </a>
          </Link>
          <Link href="/groups">
            <a className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg font-medium transition-colors ${
              isActive("/groups")
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-accent hover:text-foreground"
            }`} data-testid="nav-groups">
              <i className="fas fa-layer-group"></i>
              <span>Группы</span>
            </a>
          </Link>
          <Link href="/schedule">
            <a className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg font-medium transition-colors ${
              isActive("/schedule")
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-accent hover:text-foreground"
            }`} data-testid="nav-schedule">
              <i className="fas fa-calendar"></i>
              <span>Расписание</span>
            </a>
          </Link>
          <Link href="/attendance">
            <a className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg font-medium transition-colors ${
              isActive("/attendance")
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-accent hover:text-foreground"
            }`} data-testid="nav-attendance">
              <i className="fas fa-check-circle"></i>
              <span>Посещаемость</span>
            </a>
          </Link>
          <Link href="/payments">
            <a className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg font-medium transition-colors ${
              isActive("/payments")
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-accent hover:text-foreground"
            }`} data-testid="nav-payments">
              <i className="fas fa-credit-card"></i>
              <span>Оплаты</span>
            </a>
          </Link>
          <Link href="/profile">
            <a className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg font-medium transition-colors ${
              isActive("/profile")
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-accent hover:text-foreground"
            }`} data-testid="nav-profile">
              <i className="fas fa-user"></i>
              <span>Профиль</span>
            </a>
          </Link>
        </div>
      </div>
    </nav>
  );
}
