import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  AlertCircle,
  BarChart3,
  BookOpen,
  ClipboardCheck,
  FileText,
  Flame,
  Gauge,
  GraduationCap,
  LayoutDashboard,
  MessageSquare,
  Settings,
  Sparkles,
} from 'lucide-react';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import { useStudyStore } from '@/store/study-context';
import { calcStreak } from '@/lib/study-utils';

const NAV_ITEMS = [
  { path: '/', label: '首页', icon: LayoutDashboard },
  { path: '/words', label: '背单词', icon: BookOpen },
  { path: '/vocab-test', label: '测词汇量', icon: Gauge },
  { path: '/sentences', label: '记句子', icon: MessageSquare },
  { path: '/reading', label: '阅读理解', icon: FileText },
  { path: '/mistakes', label: '错题本', icon: AlertCircle },
  { path: '/stats', label: '学习数据', icon: BarChart3 },
  { path: '/exams', label: '考试攻略', icon: GraduationCap },
  { path: '/ai-chat', label: 'AI 答疑', icon: Sparkles },
  { path: '/eval', label: '评测中心', icon: ClipboardCheck },
  { path: '/settings', label: '设置', icon: Settings },
];

export const Layout = () => {
  const { state } = useStudyStore();
  const streak = calcStreak(state.records);
  const { pathname } = useLocation();

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center gap-2 px-2 py-1">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary/70 text-primary-foreground shadow-sm">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <p className="font-serif text-sm font-bold">英语学习系统</p>
              <p className="text-xs text-muted-foreground">考试目标一站式学习</p>
            </div>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            {NAV_ITEMS.map((item) => {
              const active = item.path === '/' ? pathname === '/' : pathname.startsWith(item.path);
              return (
                <SidebarMenuItem key={item.path}>
                  <SidebarMenuButton asChild isActive={active} tooltip={item.label}>
                    <NavLink to={item.path} end={item.path === '/'}>
                      <item.icon />
                      <span>{item.label}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter>
          <div className="flex items-center gap-2.5 rounded-xl border bg-secondary/40 px-3 py-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent/15 text-accent">
              <Flame className="h-4 w-4" />
            </span>
            <span className="text-sm">连续打卡</span>
            <span className="ml-auto font-semibold text-primary">{streak} 天</span>
          </div>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset className="min-w-0">
        <div className="h-1 bg-gradient-to-r from-primary via-primary/80 to-accent" />
        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b bg-background/85 px-4 backdrop-blur md:px-6">
          <SidebarTrigger className="md:hidden" />
          <p className="text-sm font-medium text-muted-foreground">把「词汇打底 + 真题精练 + 语法不放松」落到每天</p>
        </header>
        <div className="min-w-0 p-4 md:p-6 lg:p-8">
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
};
