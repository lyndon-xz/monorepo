import { createServer } from "@mswjs/http-middleware";
import { handlers } from "@monorepo/shared/mocks";

const PORT = Number(process.env.PORT ?? 3000);

// 复用 shared 里的 msw handlers，用同一份内存数据对外提供真实 HTTP 接口。
// 三个 app 的 vite 都把 /api 代理到这里，从而共享同一数据源、真正串联。
const server = createServer(...handlers);

server.listen(PORT, () => {
  console.log(`[mock-server] 共享 mock API 已启动: http://localhost:${PORT}`);
});
