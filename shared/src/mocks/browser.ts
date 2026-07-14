// 浏览器端 MSW worker：三端开发期接口 mock 使用
// 注意：需配合 `msw` 生成的 public/mockServiceWorker.js 一起使用

import { setupWorker } from "msw/browser";
import { handlers } from "./handlers";

export const worker = setupWorker(...handlers);
