import { index, route, type RouteConfig } from "@react-router/dev/routes"
// import { flatRoutes } from "@react-router/fs-routes";

// export default flatRoutes() satisfies RouteConfig;

export default [
  index("routes/home.tsx"),
  route('/lvideo', "./routes/lvideo.jsx"),
  // route('/img_collage', "./routes/ImgCollage.jsx"),
] satisfies RouteConfig
