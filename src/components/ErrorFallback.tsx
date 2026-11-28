import { Link } from 'react-router-dom';
import { AlertTriangle, Home, RefreshCcw } from 'lucide-react';
import type { FallbackProps } from 'react-error-boundary';

export function ErrorFallback({ error, resetErrorBoundary }: FallbackProps) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-8 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
        <AlertTriangle className="h-7 w-7" />
      </div>
      <div>
        <h1 className="text-xl font-semibold">页面出错了</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          页面遇到意外问题，可重试或返回首页继续学习；若反复出现，请刷新浏览器。
        </p>
      </div>
      <pre className="max-w-full overflow-auto rounded-md bg-muted p-4 text-left text-sm text-muted-foreground">
        {error instanceof Error ? error.message : String(error)}
      </pre>
      <div className="flex gap-3">
        <button
          type="button"
          className="inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground"
          onClick={resetErrorBoundary}
        >
          <RefreshCcw className="h-4 w-4" /> 重试
        </button>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-md border px-4 py-2 text-sm"
        >
          <Home className="h-4 w-4" /> 返回首页
        </Link>
      </div>
    </div>
  );
}
