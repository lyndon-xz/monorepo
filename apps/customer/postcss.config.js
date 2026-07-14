// 移动端 vw 适配：以 375 设计稿为基准，将 px 转为 vw
export default {
  plugins: {
    "postcss-px-to-viewport-8-plugin": {
      unitToConvert: "px",
      viewportWidth: 375,
      unitPrecision: 5,
      propList: ["*"],
      viewportUnit: "vw",
      fontViewportUnit: "vw",
      selectorBlackList: [],
      minPixelValue: 1,
      mediaQuery: false,
      // antd-mobile 自带的样式已按需适配，避免重复转换可按需加入 exclude
      exclude: [/node_modules\/antd-mobile/],
    },
  },
};
