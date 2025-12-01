import { index, route, type RouteConfig } from "@react-router/dev/routes"

export default [
  index("routes/home.tsx"),
  route('/img_collage', "./routes/ImageCollage.jsx"),
  route('/about', "./routes/about.tsx"),
  // route('/lvideo', "./routes/lvideo.jsx"), // 暂时屏蔽
  // route('/crop-demo', "./routes/crop-demo.jsx"),
  // route('/puzzle_canvas', "./routes/PuzzleCanvas.jsx"),
] satisfies RouteConfig
