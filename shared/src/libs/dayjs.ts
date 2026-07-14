import dayjs from "dayjs";
import "dayjs/locale/zh-cn";
import relativeTime from "dayjs/plugin/relativeTime";
import customParseFormat from "dayjs/plugin/customParseFormat";

// 统一配置：中文语言 + 常用插件，全仓只配一次
dayjs.locale("zh-cn");
dayjs.extend(relativeTime);
dayjs.extend(customParseFormat);

export { dayjs };
